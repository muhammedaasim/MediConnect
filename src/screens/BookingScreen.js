import React, { useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input, theme } from '../components/UI';
import { syncAppointmentReminders } from '../services/reminders';
import DoctorAvatar from '../components/DoctorAvatar';
import DateSelector from '../components/DateSelector';
import TimeSlotGrid from '../components/TimeSlotGrid';
import VisitTypeCard from '../components/VisitTypeCard';

// Local date as YYYY-MM-DD (toISOString would use UTC and shift the day in Sri Lanka)
const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const label = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

function timeTo24Hour(time) {
  const match = String(time || '').match(/^(\d{1,2}):([0-5]\d)(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return null;
    if (match[3].toUpperCase() === 'AM') hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  } else if (hour > 23) return null;
  return `${pad(hour)}:${match[2]}`;
}

function formatTime(time) {
  const converted = timeTo24Hour(time);
  if (!converted) return String(time);
  const [hours, minutes] = converted.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  return `${hours % 12 || 12}:${pad(minutes)} ${period}`;
}

// Next 14 days on which this doctor works
function upcomingDays(doctor) {
  const out = [];
  const availableDays = Array.isArray(doctor.availableDays) ? doctor.availableDays : [];
  for (let i = 0; i < 14 && out.length < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (availableDays.includes(d.getDay())) out.push(d);
  }
  return out;
}

export default function BookingScreen({ route, navigation }) {
  const { doctor, appointment } = route.params; // appointment is set when rescheduling
  const { user } = useAuth();
  const days = useMemo(() => upcomingDays(doctor), [doctor]);
  const canConfirm = days.length > 0 && Array.isArray(doctor.slots) && doctor.slots.length > 0
    && Array.isArray(doctor.modes) && doctor.modes.length > 0;
  const [date, setDate] = useState(appointment ? appointment.date : null);
  const [time, setTime] = useState(appointment ? appointment.time : null);
  const [mode, setMode] = useState(appointment ? appointment.mode : 'In-person');
  const [reason, setReason] = useState(appointment ? appointment.reason : '');
  const [reasonError, setReasonError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const onConfirm = async () => {
    if (!date || !time) return Alert.alert('Missing details', 'Please choose a date and a time slot.');
    if (reason.trim().length < 5 || reason.trim().length > 1000) {
      setReasonError(reason.trim().length < 5 ? 'Please enter at least 5 characters.' : 'Reason must be 1000 characters or fewer.');
      return;
    }
    setReasonError('');
    const selectedDay = days.find((day) => toKey(day) === date);
    if (!selectedDay || !Array.isArray(doctor.availableDays) || !doctor.availableDays.includes(selectedDay.getDay())) {
      return Alert.alert('Invalid date', 'Choose one of this doctor’s available dates.');
    }
    if (!doctor.slots?.includes(time) || !doctor.modes?.includes(mode)) {
      return Alert.alert('Invalid selection', 'Choose an available time and consultation mode.');
    }
    const timeKey = timeTo24Hour(time);
    if (!timeKey) return Alert.alert('Invalid time', 'Choose one of the listed appointment times.');
    const start = new Date(`${date}T${timeKey}:00`);
    if (Number.isNaN(start.getTime()) || start <= new Date()) {
      return Alert.alert('Invalid date or time', 'Choose a future appointment time.');
    }
    if (submitting.current) return;
    submitting.current = true;
    try {
      setBusy(true);
      // Firestore rules only allow patients to read their own appointments.
      const q = query(
        collection(db, 'appointments'),
        where('userId', '==', user.uid)
      );
      const taken = (await getDocs(q)).docs.some((d) => {
        const existing = d.data();
        return existing.doctorId === doctor.id && existing.date === date && existing.time === time
          && existing.status === 'confirmed' && d.id !== appointment?.id;
      });
      if (taken) return Alert.alert('Slot unavailable', 'You already have an appointment at that time. Choose another slot.');

      const data = {
        userId: user.uid, doctorId: doctor.id, doctorName: doctor.name, specialization: doctor.specialization,
        hospital: doctor.hospital, fee: doctor.fee, date, time, mode, reason: reason.trim(),
        status: 'confirmed', reminderId: null,
      };
      let appointmentId;
      if (appointment) {
        await updateDoc(doc(db, 'appointments', appointment.id), data);
        appointmentId = appointment.id;
      } else {
        const newAppointment = await addDoc(collection(db, 'appointments'), { ...data, createdAt: Date.now() });
        appointmentId = newAppointment.id;
      }
      try {
        const notificationIds = await syncAppointmentReminders(
          user.uid,
          { id: appointmentId, ...data },
          appointment?.reminderId
        );
        data.reminderId = notificationIds[0] || null;
        await updateDoc(doc(db, 'appointments', appointmentId), { reminderId: data.reminderId });
        if (!notificationIds.length) {
          Alert.alert('Appointment saved', 'Your appointment was saved, but device notifications are not enabled or no reminder time remains.');
        }
      } catch (notificationError) {
        Alert.alert('Reminder unavailable', 'Your appointment was saved, but its device reminders could not be scheduled.');
      }
      navigation.navigate('BookingConfirmation', {
        appointment: { id: appointmentId, ...data, createdAt: appointment?.createdAt || Date.now() },
        rescheduled: Boolean(appointment),
      });
    } catch (e) {
      Alert.alert('Booking failed', 'The appointment was not saved. Check your connection and try again.');
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Card>
        <View style={styles.doctorRow}>
          <DoctorAvatar doctor={doctor} size={64} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.name}>{doctor.name}</Text>
            <Text style={styles.specialty}>{doctor.specialization}</Text>
            <Text style={styles.location}>{doctor.hospital}, {doctor.location}</Text>
          </View>
        </View>
        <View style={styles.feeRow}><Text style={styles.feeLabel}>Consultation fee</Text><Text style={styles.fee}>LKR {Number(doctor.fee || 0).toLocaleString()}</Text></View>
      </Card>
      <Text style={styles.sectionTitle}>Select Visit Type</Text>
      <View style={styles.modeOptions}>
        {(doctor.modes || []).map((availableMode) => {
          const online = availableMode.toLowerCase().includes('online');
          return (
            <VisitTypeCard
              key={availableMode}
              label={online ? 'Online Visit' : 'In-person Visit'}
              caption={online ? 'Video consultation' : 'At the hospital or clinic'}
              icon={online ? 'videocam-outline' : 'business-outline'}
              selected={mode === availableMode}
              onPress={() => setMode(availableMode)}
            />
          );
        })}
      </View>
      <Text style={styles.sectionTitle}>Select Date</Text>
      <DateSelector availableDates={days} value={date} onChange={setDate} />
      {!days.length ? <Text style={styles.emptyNote}>No bookable dates are listed for this doctor.</Text> : null}
      <Text style={styles.sectionTitle}>Select Time</Text>
      <Text style={styles.availabilityNote}>Live availability across patients is not connected; confirm the slot with the clinic.</Text>
      <TimeSlotGrid
        slots={doctor.slots || []}
        value={time}
        unavailableSlots={(doctor.slots || []).filter((slot) => {
          if (!date) return false;
          const key = timeTo24Hour(slot);
          return !key || new Date(`${date}T${key}:00`) <= new Date();
        })}
        onChange={setTime}
        formatTime={formatTime}
      />
      <Input label="Reason for visit" value={reason} onChangeText={(value) => { setReason(value); setReasonError(''); }} multiline error={reasonError} style={{ height: 90 }} />
      <Button title={appointment ? 'Confirm Reschedule' : 'Confirm Appointment'} onPress={onConfirm} loading={busy} disabled={!canConfirm} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, backgroundColor: theme.bg, paddingBottom: 32 },
  doctorRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '800', color: theme.text },
  specialty: { color: theme.primary, fontWeight: '700', marginTop: 3 },
  location: { color: theme.muted, fontSize: 12, marginTop: 4 },
  feeRow: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.border, flexDirection: 'row', justifyContent: 'space-between' },
  feeLabel: { color: theme.muted },
  fee: { color: theme.navy, fontWeight: '900' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: theme.navy, marginTop: 12, marginBottom: 8 },
  availabilityNote: { color: theme.muted, fontSize: 12, lineHeight: 18, marginBottom: 8 },
  emptyNote: { color: theme.muted, fontSize: 12, marginBottom: 8 },
  modeOptions: { marginBottom: 2 },
  modeCard: { minHeight: 65, borderRadius: 13, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.border, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  modeCardSelected: { backgroundColor: theme.lightTeal, borderColor: theme.primary },
  modeIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  modeIconSelected: { backgroundColor: '#FFFFFF' },
  modeTitle: { color: theme.navy, fontSize: 12, fontWeight: '800' },
  modeCaption: { color: theme.muted, fontSize: 10, marginTop: 3 },
  dateField: { minHeight: 48, borderWidth: 1, borderColor: theme.border, borderRadius: 12, backgroundColor: '#FFFFFF', paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' },
  dateText: { flex: 1, color: theme.text, marginHorizontal: 9, fontSize: 13, fontWeight: '600' },
  datePlaceholder: { color: theme.muted, fontWeight: '400' },
  dateOptions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  dateOption: { width: '31%', minHeight: 36, borderWidth: 1, borderColor: theme.border, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', margin: '1%' },
  dateOptionSelected: { backgroundColor: theme.primary, borderColor: theme.primary },
  dateOptionText: { color: theme.text, fontSize: 10, fontWeight: '600' },
  dateOptionTextSelected: { color: '#FFFFFF' },
  slots: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 },
  slot: { width: '31%', minHeight: 38, borderRadius: 10, borderWidth: 1, borderColor: theme.border, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginHorizontal: '1%', marginBottom: 6 },
  slotSelected: { backgroundColor: theme.primary, borderColor: theme.primary },
  slotText: { color: theme.text, fontSize: 11, fontWeight: '700' },
  slotTextSelected: { color: '#FFFFFF' },
});
