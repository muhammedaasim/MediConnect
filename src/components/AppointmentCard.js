import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DoctorAvatar from './DoctorAvatar';
import StatusBadge from './StatusBadge';

export default function AppointmentCard({ appointment, status, onPress }) {
  const badgeStatus = status || appointment.status;
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.header}>
        <DoctorAvatar doctorId={appointment.doctorId} size={62} />
        <View style={styles.copy}>
          <Text style={styles.name}>{appointment.doctorName}</Text>
          {appointment.specialization ? <Text style={styles.specialty}>{appointment.specialization}</Text> : null}
        </View>
        <StatusBadge status={badgeStatus} />
      </View>
      <View style={styles.row}>
        <Ionicons name="calendar-outline" size={15} color="#008C95" />
        <Text style={styles.meta}>{appointment.date}</Text>
        <Ionicons name="time-outline" size={15} color="#64748B" style={styles.spacing} />
        <Text style={styles.meta}>{appointment.time}</Text>
      </View>
      {appointment.hospital ? (
        <View style={styles.row}>
          <Ionicons name="business-outline" size={15} color="#64748B" />
          <Text style={styles.meta}>{appointment.hospital}</Text>
        </View>
      ) : null}
      {appointment.mode ? (
        <View style={styles.row}>
          <Ionicons name={String(appointment.mode).toLowerCase().includes('online') ? 'videocam-outline' : 'person-outline'} size={15} color="#64748B" />
          <Text style={styles.meta}>{appointment.mode}</Text>
        </View>
      ) : null}
      <View style={styles.action}>
        <Text style={styles.actionText}>View Details</Text>
        <Ionicons name="chevron-forward" size={16} color="#008C95" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#E2E8F0', padding: 14, marginBottom: 12, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 7, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  header: { flexDirection: 'row', alignItems: 'center' },
  copy: { flex: 1, marginHorizontal: 10 },
  name: { color: '#0F172A', fontSize: 15, fontWeight: '800' },
  specialty: { color: '#008C95', fontSize: 12, fontWeight: '700', marginTop: 3 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  spacing: { marginLeft: 12 },
  meta: { color: '#64748B', fontSize: 12, marginLeft: 7 },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: '#E2E8F0', marginTop: 10, paddingTop: 9 },
  actionText: { color: '#008C95', fontSize: 11, fontWeight: '800', marginRight: 3 },
});
