import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import DoctorAvatar from './DoctorAvatar';

export default function DoctorSummaryCard({ doctor, appointment }) {
  const name = doctor?.name || appointment?.doctorName;
  const specialization = doctor?.specialization || appointment?.specialization;
  const hospital = doctor?.hospital || appointment?.hospital;
  const location = doctor?.location;
  const fee = doctor?.fee != null ? doctor.fee : appointment?.fee;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <DoctorAvatar doctor={doctor} doctorId={doctor?.id || appointment?.doctorId} size={64} />
        <View style={styles.copy}>
          <Text style={styles.name}>{name}</Text>
          {specialization ? <Text style={styles.specialty}>{specialization}</Text> : null}
          {[hospital, location].filter(Boolean).length ? (
            <Text style={styles.hospital}>{[hospital, location].filter(Boolean).join(', ')}</Text>
          ) : null}
        </View>
      </View>
      {fee != null ? (
        <View style={styles.feeRow}>
          <Text style={styles.feeLabel}>Consultation fee</Text>
          <Text style={styles.fee}>LKR {Number(fee).toLocaleString('en-US')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#E2E8F0', padding: 14, marginBottom: 14, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  copy: { flex: 1, marginLeft: 12 },
  name: { color: '#0F172A', fontSize: 16, fontWeight: '800' },
  specialty: { color: '#008C95', fontSize: 12, fontWeight: '700', marginTop: 3 },
  hospital: { color: '#64748B', fontSize: 11, marginTop: 4 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E2E8F0', marginTop: 12, paddingTop: 10 },
  feeLabel: { color: '#64748B', fontSize: 12 },
  fee: { color: '#0F172A', fontSize: 14, fontWeight: '900' },
});
