import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, theme } from '../components/UI';
import { cancelPatientAppointment, getAppointmentDoctor } from '../services/appointments';
import DoctorSummaryCard from '../components/DoctorSummaryCard';
import StatusBadge from '../components/StatusBadge';

export default function AppointmentDetailsScreen({ route, navigation }) {
  const [appointment, setAppointment] = useState(route.params.appointment);
  const [busy, setBusy] = useState(false);
  const start = new Date(`${appointment.date}T${appointment.time}:00`);
  const canManage = appointment.status === 'confirmed' && !Number.isNaN(start.getTime()) && start >= new Date();

  const onReschedule = async () => {
    try {
      setBusy(true);
      const doctor = await getAppointmentDoctor(appointment);
      navigation.navigate('Booking', { doctor, appointment });
    } catch (error) {
      Alert.alert('Unable to reschedule', error.message || 'Could not load doctor details.');
    } finally {
      setBusy(false);
    }
  };

  const onCancel = () => Alert.alert('Cancel appointment', `Cancel your visit with ${appointment.doctorName}?`, [
    { text: 'Keep appointment', style: 'cancel' },
    {
      text: 'Cancel appointment',
      style: 'destructive',
      onPress: async () => {
        try {
          setBusy(true);
          await cancelPatientAppointment(appointment);
          setAppointment((current) => ({ ...current, status: 'cancelled', reminderId: null }));
        } catch (error) {
          if (error.code === 'appointment-cancelled-reminder-failed') {
            setAppointment((current) => ({ ...current, status: 'cancelled', reminderId: null }));
            Alert.alert('Appointment cancelled', 'The appointment is cancelled, but its reminder could not be removed.');
          } else {
            Alert.alert('Unable to cancel', 'The appointment could not be cancelled. Check your connection and try again.');
          }
        } finally {
          setBusy(false);
        }
      },
    },
  ]);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <DoctorSummaryCard appointment={appointment} />
      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Status</Text>
        <StatusBadge
          status={appointment.status === 'confirmed' && canManage ? 'upcoming' : appointment.status}
        />
      </View>
      <Card>
        <Detail icon="calendar-outline" label="Date" value={appointment.date} />
        <Detail icon="time-outline" label="Time" value={appointment.time} />
        <Detail icon="videocam-outline" label="Consultation" value={appointment.mode} />
        <Detail icon="business-outline" label="Hospital" value={appointment.hospital} />
        <View style={styles.feeRow}>
          <Text style={styles.feeLabel}>Consultation Fee</Text>
          <Text style={styles.fee}>LKR {Number(appointment.fee || 0).toLocaleString()}</Text>
        </View>
      </Card>
      {canManage ? (
        <View style={styles.actions}>
          <Button title="Reschedule" icon="calendar-outline" variant="outline" loading={busy} onPress={onReschedule} style={{ flex: 1, marginRight: 6 }} />
          <Button title="Cancel Appointment" icon="close-circle-outline" variant="dangerOutline" disabled={busy} onPress={onCancel} style={{ flex: 1, marginLeft: 6 }} />
        </View>
      ) : null}
    </ScrollView>
  );
}

function Detail({ icon, label, value }) {
  return (
    <View style={styles.detail}>
      <Ionicons name={icon} size={19} color={theme.primary} />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || 'Not provided'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 28, backgroundColor: theme.bg },
  top: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center' },
  doctor: { fontSize: 16, fontWeight: '800', color: theme.text },
  specialty: { color: theme.primary, marginTop: 4 },
  detail: { minHeight: 44, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.border },
  label: { color: theme.muted, marginLeft: 10, width: 92 },
  value: { flex: 1, color: theme.text, fontWeight: '600' },
  feeRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  feeLabel: { color: theme.text, fontWeight: '700' },
  fee: { color: theme.primary, fontWeight: '900' },
  actions: { flexDirection: 'row', marginTop: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 2 },
  statusLabel: { color: theme.text, fontSize: 13, fontWeight: '700' },
});
