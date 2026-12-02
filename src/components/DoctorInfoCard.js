import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function DoctorInfoCard({ title, value, icon, hidden = false }) {
  if (hidden || value == null || value === '') return null;
  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={18} color="#008C95" />
      </View>
      <Text style={styles.value} numberOfLines={2}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 112, marginHorizontal: 4, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, paddingVertical: 12 },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#CCFBF1', alignItems: 'center', justifyContent: 'center' },
  value: { color: '#0F172A', fontSize: 12, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  title: { color: '#64748B', fontSize: 9, textAlign: 'center', marginTop: 4 },
});
