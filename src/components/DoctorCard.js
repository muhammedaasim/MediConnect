import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DoctorAvatar from './DoctorAvatar';
import { theme } from './UI';

export default function DoctorCard({ doctor, onPress }) {
  const reviewValue = doctor.reviews != null ? doctor.reviews : doctor.reviewCount;
  const reviews = reviewValue != null && reviewValue !== '' && Number.isFinite(Number(reviewValue))
    ? Number(reviewValue)
    : null;
  const rating = doctor.rating != null && doctor.rating !== '' && Number.isFinite(Number(doctor.rating))
    ? Number(doctor.rating)
    : null;
  const fee = doctor.fee != null && doctor.fee !== '' && Number.isFinite(Number(doctor.fee))
    ? Number(doctor.fee)
    : null;
  const availableDays = Array.isArray(doctor.availableDays)
    ? doctor.availableDays.map(Number).filter(Number.isInteger)
    : [];
  const hasAvailability = typeof doctor.available === 'boolean' || availableDays.length > 0;
  const available = typeof doctor.available === 'boolean'
    ? doctor.available
    : availableDays.includes(new Date().getDay());

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.doctorPress}
        onPress={() => onPress?.(doctor)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${doctor.name}`}
      >
        <DoctorAvatar doctor={doctor} size={72} style={styles.avatar} />
        <View style={styles.details}>
          <Text numberOfLines={1} style={styles.name}>{doctor.name}</Text>
          <Text numberOfLines={1} style={styles.specialization}>{doctor.specialization}</Text>

          {(doctor.location || doctor.hospital) ? (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={14} color="#008C95" />
              <Text numberOfLines={1} style={styles.location}>{doctor.location || doctor.hospital}</Text>
            </View>
          ) : null}

          {rating !== null ? (
            <View style={styles.infoRow}>
              <Ionicons name="star" size={15} color="#F59E0B" />
              <Text style={styles.rating}>
                {rating.toFixed(1)}
                {reviews !== null ? ` (${reviews} reviews)` : ''}
              </Text>
            </View>
          ) : null}

          {hasAvailability ? (
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={14} color={available ? '#16A34A' : '#64748B'} />
              <Text numberOfLines={1} style={[styles.location, available ? styles.available : null]}>
                {available ? 'Available Today' : 'Not available today'}
              </Text>
            </View>
          ) : null}

          {fee !== null ? <Text style={styles.fee}>LKR {fee.toLocaleString('en-US')}</Text> : null}
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.action}
        onPress={() => onPress?.(doctor)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`View profile for ${doctor.name}`}
      >
        <View style={styles.profileButton}>
          <Text style={styles.profileButtonText}>View Profile</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.muted} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },

  details: {
    flex: 1,
  },
  doctorPress: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    marginRight: 12,
  },
  action: {
    alignItems: 'flex-end',
    marginLeft: 8,
  },
  profileButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  profileButtonText: {
    color: '#008C95',
    fontSize: 10,
    fontWeight: '800',
    marginRight: 3,
  },

  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },

  specialization: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 5,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },

  location: {
    fontSize: 12,
    color: '#64748B',
  },

  rating: {
    fontSize: 12,
    color: '#475569',
  },
  available: {
    color: '#16A34A',
  },
  fee: {
    color: '#008C95',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 5,
  },
});
