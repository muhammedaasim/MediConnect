import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Button, EmptyState, SegmentedControl, theme } from '../components/UI';
import AppointmentCard from '../components/AppointmentCard';

export default function AppointmentsScreen({ navigation }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'appointments'), where('userId', '==', user.uid));
    // Real-time listener: the list updates by itself after every change
    return onSnapshot(q, (snap) => {
      setError('');
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
      setItems(list);
    }, () => {
      setError('Appointments could not be loaded. Check your connection and retry.');
    });
  }, [user.uid, retryCount]);

  const now = new Date();
  const isUpcoming = (a) => {
    const start = new Date(`${a.date}T${a.time}:00`);
    return a.status === 'confirmed' && !Number.isNaN(start.getTime()) && start >= now;
  };
  const upcomingCount = items.filter(isUpcoming).length;
  const filtered = items.filter((a) => tab === 'upcoming' ? isUpcoming(a) : !isUpcoming(a));

  return (
    <View style={styles.page}>
      <View style={styles.tabs}>
        <SegmentedControl
          options={[
            { label: `Upcoming (${upcomingCount})`, value: 'upcoming' },
            { label: 'History', value: 'history' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24 }}
        data={filtered}
        keyExtractor={(a) => a.id}
        ListHeaderComponent={error ? (
          <View>
            <Text style={styles.error}>{error}</Text>
            <Button title="Retry" variant="outline" onPress={() => setRetryCount((count) => count + 1)} />
          </View>
        ) : null}
        ListEmptyComponent={<EmptyState icon="calendar-outline" title={tab === 'upcoming' ? 'No upcoming appointments' : 'No appointment history'} message={tab === 'upcoming' ? 'Book a consultation with a specialist.' : 'Completed and cancelled appointments will appear here.'} />}
        renderItem={({ item: a }) => (
          <AppointmentCard
            appointment={a}
            status={a.status === 'confirmed' && isUpcoming(a) ? 'upcoming' : a.status}
            onPress={() => navigation.navigate('AppointmentDetails', { appointment: a })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg },
  tabs: { margin: 16, marginBottom: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: theme.text },
  specialty: { color: theme.primary, fontWeight: '700', marginTop: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  metaText: { marginLeft: 8, color: theme.muted, fontSize: 13 },
  error: { color: theme.danger, paddingHorizontal: 4, paddingBottom: 8 },
});
