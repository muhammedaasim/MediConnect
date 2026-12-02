import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, theme } from '../components/UI';
import DoctorSummaryCard from '../components/DoctorSummaryCard';

export default function BookingConfirmationScreen({ route, navigation }) {
  const { appointment, rescheduled } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.successCircle}><Ionicons name="checkmark" size={42} color="#FFFFFF" /></View>
      <Text style={styles.heading}>{rescheduled ? 'Appointment Rescheduled' : 'Appointment Booked!'}</Text>
      <Text style={styles.subtitle}>{rescheduled ? 'Your appointment has been updated successfully.' : 'Your appointment has been confirmed successfully.'}</Text>
      <DoctorSummaryCard appointment={appointment} />
      <Card>
        <View style={styles.line}><Ionicons name="calendar-outline" size={18} color={theme.primary} /><Text style={styles.value}>{appointment.date} at {appointment.time}</Text></View>
        <View style={styles.line}><Ionicons name="business-outline" size={18} color={theme.primary} /><Text style={styles.value}>{appointment.hospital}</Text></View>
        <View style={styles.line}><Ionicons name="videocam-outline" size={18} color={theme.primary} /><Text style={styles.value}>{appointment.mode}</Text></View>
      </Card>
      <Button title="View Appointment" onPress={() => navigation.navigate('Tabs', {
        screen: 'Bookings',
        params: { screen: 'AppointmentDetails', params: { appointment } },
      })} />
      <TouchableOpacity style={styles.backHome} onPress={() => navigation.navigate('Tabs', { screen: 'Home' })} accessibilityRole="button">
        <Text style={styles.backHomeText}>Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 20, backgroundColor: theme.bg, justifyContent: 'center' },
  successCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: theme.primary, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  heading: { fontSize: 24, fontWeight: '900', color: theme.navy, textAlign: 'center' },
  subtitle: { color: theme.muted, textAlign: 'center', marginTop: 7, marginBottom: 20 },
  doctor: { fontSize: 17, fontWeight: '800', color: theme.text },
  specialty: { color: theme.primary, fontWeight: '700', marginTop: 3, marginBottom: 12 },
  doctorRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  value: { color: theme.text, marginLeft: 9, flex: 1 },
  backHome: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 20 },
  backHomeText: { color: theme.primary, fontWeight: '700' },
});
