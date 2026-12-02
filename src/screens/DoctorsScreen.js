import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { cacheDoctors, getCachedDoctors } from '../services/localDb';
import { Button, EmptyState, FilterDropdown, SearchBar, theme } from '../components/UI';
import DoctorCard from '../components/DoctorCard';

const ALL = 'All';

function withTimeout(promise, timeoutMs, message) {
  let timeoutId;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
    }),
  ]).finally(() => clearTimeout(timeoutId));
}

export default function DoctorsScreen({ navigation, route }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState(route.params?.query || '');
  const [specialization, setSpecialization] = useState(ALL);
  const [location, setLocation] = useState(ALL);
  const [availability, setAvailability] = useState(ALL);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const snap = await withTimeout(
        getDocs(collection(db, 'doctors')),
        15000,
        'Doctor request timed out. Check your connection and retry.'
      );
      const list = snap.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...docSnapshot.data() }));
      setDoctors(list);
      setOffline(false);
      withTimeout(cacheDoctors(list), 10000, 'Offline doctor cache refresh timed out.')
        .catch((cacheError) => {
          console.error('Doctor cache refresh failed:', cacheError);
          setNotice('Doctors loaded, but the offline cache could not be refreshed.');
        });
    } catch (networkError) {
      console.error('Doctor loading failed:', networkError);
      try {
        const cached = await withTimeout(
          getCachedDoctors(),
          10000,
          'Saved doctor cache request timed out.'
        );
        setDoctors(cached);
        setOffline(Boolean(cached.length));
        if (!cached.length) setError(networkError?.message || 'Could not load doctors. Check your connection and retry.');
      } catch (cacheError) {
        console.error('Cached doctor loading failed:', cacheError);
        setError(`${networkError?.message || 'Could not load doctors.'} Saved doctors are unavailable. Retry.`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (typeof route.params?.query === 'string') setQuery(route.params.query);
  }, [route.params?.query]);

  const specializations = useMemo(() => [
    ALL,
    ...new Set(doctors.map((doctor) => doctor.specialization || doctor.speciality).filter(Boolean)),
  ], [doctors]);
  const locations = useMemo(() => [
    ALL,
    ...new Set(doctors.map((doctor) => doctor.location || doctor.city).filter(Boolean)),
  ], [doctors]);

  const today = new Date().getDay();
  const weekDays = new Set(Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    return date.getDay();
  }));
  const filtered = doctors.filter((doctor) => {
    const search = query.trim().toLowerCase();
    const doctorSpecialization = doctor.specialization || doctor.speciality || '';
    const doctorLocation = doctor.location || doctor.city || '';
    const matchesSearch = !search || [
      doctor.name,
      doctorSpecialization,
      doctor.hospital,
      doctorLocation,
    ].some((value) => String(value || '').toLowerCase().includes(search));
    const matchesSpecialization = specialization === ALL || doctorSpecialization === specialization;
    const matchesLocation = location === ALL || doctorLocation === location;
    const availableDays = Array.isArray(doctor.availableDays)
      ? doctor.availableDays.map(Number).filter(Number.isInteger)
      : [];
    const explicitAvailability = typeof doctor.available === 'boolean'
      ? doctor.available
      : typeof doctor.isAvailable === 'boolean'
        ? doctor.isAvailable
        : null;
    const matchesAvailability = availability === ALL
      || (availability === 'Today' && (explicitAvailability ?? availableDays.includes(today)))
      || (availability === 'This week' && (explicitAvailability ?? availableDays.some((day) => weekDays.has(day))));
    return matchesSearch && matchesSpecialization && matchesLocation && matchesAvailability;
  });

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={theme.navy} />
        </TouchableOpacity>
        <Text style={styles.title}>Explore Doctors</Text>
        <TouchableOpacity hitSlop={8} onPress={() => setAvailability(availability === ALL ? 'Today' : ALL)}>
          <Ionicons name="options-outline" size={21} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search doctors or specialization"
          containerStyle={styles.search}
          inputStyle={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.specializations}>
        {specializations.filter((option) => option !== ALL).map((option) => {
          const active = specialization === option;
          return (
            <TouchableOpacity
              key={option}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSpecialization(option)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.allFilterButton, specialization === ALL && location === ALL && availability === ALL && styles.allFilterButtonActive]}
          onPress={() => {
            setSpecialization(ALL);
            setLocation(ALL);
            setAvailability(ALL);
          }}
          accessibilityRole="button"
          accessibilityLabel="Show all doctors"
        >
          <Text style={[styles.chipText, specialization === ALL && location === ALL && availability === ALL && styles.chipTextActive]}>All</Text>
        </TouchableOpacity>
        <FilterDropdown
          label="Location"
          value={location === ALL ? null : location}
          options={locations}
          onChange={setLocation}
          buttonStyle={styles.filterButton}
          textStyle={styles.filterText}
          activeButtonStyle={styles.filterButtonActive}
          activeTextStyle={styles.filterTextActive}
          activeIconColor="#FFFFFF"
        />
        <FilterDropdown
          label="Availability"
          value={availability === ALL ? null : availability}
          options={[ALL, 'Today', 'This week']}
          onChange={setAvailability}
          buttonStyle={styles.filterButton}
          textStyle={styles.filterText}
          activeButtonStyle={styles.filterButtonActive}
          activeTextStyle={styles.filterTextActive}
          activeIconColor="#FFFFFF"
        />
      </View>

      {(offline || notice) ? (
        <Text style={[styles.status, offline && { color: theme.muted }]}>{offline ? 'Offline - showing saved doctors' : notice}</Text>
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Retry" variant="outline" onPress={load} loading={loading} />
        </View>
      ) : !loading ? (
        <View style={styles.countRow}>
          <Text style={styles.count}>{filtered.length} doctors found</Text>
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(doctor) => String(doctor.id)}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={loading
          ? <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
          : error
            ? <EmptyState icon="cloud-offline-outline" title="Doctors unavailable" message="Retry when your connection is available." />
            : <EmptyState icon="medical-outline" title="No doctors found" message="Try a different specialty or location." />}
        renderItem={({ item }) => (
          <DoctorCard
            doctor={item}
            onPress={(doctor) => navigation.navigate('DoctorDetails', { doctor, doctorId: doctor.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: theme.border },
  title: { color: theme.navy, fontSize: 17, fontWeight: '800' },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12 },
  search: { height: 50, borderRadius: 25, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF', paddingHorizontal: 16 },
  searchInput: { fontSize: 14, minHeight: 0 },
  specializations: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  chip: { height: 38, flexGrow: 0, flexShrink: 0, alignSelf: 'flex-start', borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF', paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { color: theme.text, fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  filterRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginHorizontal: 16, marginTop: 4, marginBottom: 8 },
  allFilterButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 38, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', flexGrow: 0, flexShrink: 0, alignSelf: 'flex-start' },
  allFilterButtonActive: { backgroundColor: '#008C95', borderColor: '#008C95' },
  filterButton: { height: 38, minHeight: 0, paddingHorizontal: 14, borderRadius: 20, borderColor: '#E2E8F0', flexGrow: 0, flexShrink: 0, alignSelf: 'flex-start', marginRight: 0 },
  filterButtonActive: { backgroundColor: '#008C95', borderColor: '#008C95' },
  filterText: { fontSize: 13, fontWeight: '500', color: '#0F172A' },
  filterTextActive: { color: '#FFFFFF' },
  status: { color: theme.muted, fontSize: 12, marginHorizontal: 16, marginBottom: 4 },
  errorBox: { marginHorizontal: 16, marginBottom: 8 },
  errorText: { color: theme.danger, fontSize: 12 },
  countRow: { alignItems: 'flex-end', paddingHorizontal: 16, marginTop: 0, marginBottom: 8 },
  count: { color: theme.muted, fontSize: 11 },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
});
