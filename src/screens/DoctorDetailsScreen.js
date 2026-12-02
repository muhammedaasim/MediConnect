import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, theme } from '../components/UI';
import DoctorAvatar from '../components/DoctorAvatar';
import DoctorInfoCard from '../components/DoctorInfoCard';

export default function DoctorDetailsScreen({ route, navigation }) {
  const { doctor } = route.params;
  const availability = Array.isArray(doctor.availableDays) ? doctor.availableDays : [];
  const rating = doctor.rating != null && doctor.rating !== '' && Number.isFinite(Number(doctor.rating))
    ? Number(doctor.rating)
    : null;
  const reviewValue = doctor.reviewCount ?? doctor.reviews;
  const reviews = reviewValue != null && reviewValue !== '' && Number.isFinite(Number(reviewValue))
    ? Number(doctor.reviewCount ?? doctor.reviews)
    : null;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={theme.navy} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Details</Text>
        <View style={{ width: 22 }} />
      </View>
      <View style={styles.profileHeader}>
        <DoctorAvatar doctor={doctor} size={112} circular />
      </View>
      <View style={styles.doctorHeader}>
        <View style={styles.doctorCopy}>
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.specialty}>{doctor.specialization}</Text>
          {doctor.qualifications ? <Text style={styles.qualification}>{doctor.qualifications}</Text> : null}
          {rating !== null ? (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color={theme.warning} />
              <Text style={styles.rating}>{rating}{reviews !== null ? ` · ${reviews} reviews` : ''}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.metrics}>
        <DoctorInfoCard title="Experience" value={doctor.experience != null ? `${doctor.experience}${typeof doctor.experience === 'number' ? ' years' : ''}` : null} icon="briefcase-outline" />
        <DoctorInfoCard title="Patients Treated" value={doctor.patientsTreated != null ? String(doctor.patientsTreated) : null} icon="people-outline" />
        <DoctorInfoCard title="Rating" value={rating !== null ? rating.toFixed(1) : null} icon="star-outline" />
      </View>

      {[doctor.hospital, doctor.location].filter(Boolean).length > 0 ? (
        <Card style={styles.hospitalCard}>
          <View style={styles.hospitalIcon}><Ionicons name="business-outline" size={20} color={theme.primary} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Hospital</Text>
            <Text style={styles.hospitalText}>{[doctor.hospital, doctor.location].filter(Boolean).join(', ')}</Text>
          </View>
        </Card>
      ) : null}

      <View style={styles.feeRow}>
        <Text style={styles.label}>Consultation Fee</Text>
        <Text style={styles.fee}>{doctor.fee != null ? `LKR ${Number(doctor.fee).toLocaleString()}` : 'Not listed'}</Text>
      </View>

      <Text style={styles.heading}>About</Text>
      <Card style={styles.aboutCard}><Text style={styles.body}>{doctor.bio || 'No doctor description has been provided.'}</Text></Card>

      <Button
        title="Book Appointment"
        disabled={!availability.length || !Array.isArray(doctor.slots) || !doctor.slots.length || !Array.isArray(doctor.modes) || !doctor.modes.length}
        onPress={() => navigation.navigate('Booking', { doctor })}
        style={{ marginHorizontal: 16 }}
      />
    </ScrollView>
  );
}

function MetricCard({ title, value, icon }) {
  return (
    <Card style={styles.metric}>
      <Ionicons name={icon} size={18} color={theme.primary} />
      <Text style={styles.metricValue} numberOfLines={2}>{value}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  page: { paddingBottom: 32, backgroundColor: theme.bg },
  topHeader: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#FFFFFF' },
  headerTitle: { color: theme.navy, fontSize: 17, fontWeight: '800' },
  profileHeader: { height: 158, backgroundColor: '#E7F4F4', alignItems: 'center', justifyContent: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  doctorHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16 },
  doctorCopy: { flex: 1, alignItems: 'center' },
  name: { color: theme.navy, fontSize: 18, fontWeight: '900' },
  specialty: { color: theme.primary, fontSize: 13, fontWeight: '700', marginTop: 3 },
  qualification: { color: theme.muted, fontSize: 11, marginTop: 3 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  rating: { color: theme.muted, fontSize: 11, fontWeight: '700', marginLeft: 4 },
  metrics: { flexDirection: 'row', marginHorizontal: 12 },
  metric: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 5, marginHorizontal: 4 },
  metricValue: { color: theme.navy, fontSize: 12, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  metricTitle: { color: theme.muted, fontSize: 9, textAlign: 'center', marginTop: 4 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, marginHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.border },
  label: { color: theme.text, fontSize: 13, fontWeight: '700' },
  fee: { color: theme.primary, fontSize: 18, fontWeight: '900', marginTop: 3 },
  hospitalCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 10 },
  hospitalIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#CCFBF1', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  hospitalText: { color: theme.text, fontSize: 12, marginTop: 3 },
  heading: { color: theme.navy, fontSize: 17, fontWeight: '800', marginBottom: 8, marginTop: 14, marginHorizontal: 16 },
  aboutCard: { marginHorizontal: 16 },
  body: { color: theme.text, lineHeight: 21 },
});
