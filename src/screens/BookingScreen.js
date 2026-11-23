import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { addDoc, collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Chip, Input, theme } from '../components/UI';
import { cancelReminder, notifyBookingConfirmed, scheduleReminder } from '../services/notifications';

// Local date as YYYY-MM-DD (toISOString would use UTC and shift the day in Sri Lanka)
const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const label = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

// Next 14 days on which this doctor works
function upcomingDays(doctor) {
  const out = [];
  for (let i = 0; i < 14 && out.length < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (doctor.availableDays.includes(d.getDay())) out.push(d);
  }
  return out;
}

export default function BookingScreen({ route, navigation }) {
  const { doctor, appointment } = route.params; // appointment is set when rescheduling
  const { user } = useAuth();
  const days = useMemo(() => upcomingDays(doctor), [doctor]);
  const [date, setDate] = useState(appointment ? appointment.date : null);
  const [time, setTime] = useState(appointment ? appointment.time : null);
  const [mode, setMode] = useState(appointment ? appointment.mode : 'In-person');
  const [reason, setReason] = useState(appointment ? appointment.reason : '');
  const [busy, setBusy] = useState(false);

  const onConfirm = async () => {
    if (!date || !time) return Alert.alert('Missing details', 'Please choose a date and a time slot.');
    if (reason.trim().length < 5) return Alert.alert('Missing details', 'Please describe the reason for your visit (at least 5 characters).');
    try {
      setBusy(true);
      // Prevent double booking of the same doctor/date/time
      const q = query(collection(db, 'appointments'), where('doctorId', '==', doctor.id), where('date', '==', date));
      const taken = (await getDocs(q)).docs.some((d) => d.data().time === time && d.data().status === 'confirmed' && d.id !== (appointment && appointment.id));
      if (taken) return Alert.alert('Slot unavailable', 'That time was just booked. Please choose another.');

      const start = new Date(`${date}T${time}:00`);
      if (appointment) await cancelReminder(appointment.reminderId);
      const reminderId = await scheduleReminder(doctor.name, start);
      const data = {
        userId: user.uid, doctorId: doctor.id, doctorName: doctor.name, specialization: doctor.specialization,
        hospital: doctor.hospital, fee: doctor.fee, date, time, mode, reason: reason.trim(),
        status: 'confirmed', reminderId: reminderId || null,
      };
      if (appointment) await updateDoc(doc(db, 'appointments', appointment.id), data);
      else await addDoc(collection(db, 'appointments'), { ...data, createdAt: Date.now() });

      await notifyBookingConfirmed(doctor.name, `${date} at ${time}`);
      Alert.alert('Done', appointment ? 'Appointment rescheduled.' : 'Appointment confirmed.');
      navigation.navigate('Tabs', { screen: 'Appointments' });
    } catch (e) {
      Alert.alert('Error', 'Could not save the appointment. Check your connection.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, backgroundColor: theme.bg }}>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: '700' }}>{doctor.name}</Text>
        <Text style={{ color: theme.primary }}>{doctor.specialization}</Text>
        <Text style={{ color: theme.muted }}>{doctor.hospital}, {doctor.location}</Text>
        <Text style={{ marginTop: 6, fontWeight: '600' }}>Fee: LKR {doctor.fee.toLocaleString()}</Text>
      </Card>
      <Text style={{ fontWeight: '700', marginBottom: 8 }}>Date</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {days.map((d) => <Chip key={toKey(d)} label={label(d)} selected={date === toKey(d)} onPress={() => setDate(toKey(d))} />)}
      </View>
      <Text style={{ fontWeight: '700', marginVertical: 8 }}>Time</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {doctor.slots.map((s) => <Chip key={s} label={s} selected={time === s} onPress={() => setTime(s)} />)}
      </View>
      <Text style={{ fontWeight: '700', marginVertical: 8 }}>Consultation type</Text>
      <View style={{ flexDirection: 'row' }}>
        {doctor.modes.map((m) => <Chip key={m} label={m} selected={mode === m} onPress={() => setMode(m)} />)}
      </View>
      <Input label="Reason for visit" value={reason} onChangeText={setReason} multiline style={{ height: 80 }} />
      <Button title={appointment ? 'Confirm new time' : 'Confirm booking'} onPress={onConfirm} loading={busy} />
    </ScrollView>
  );
}
