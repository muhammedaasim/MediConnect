import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { cacheDoctors, getCachedDoctors } from '../services/localDb';
import { Card, Chip, Input, theme } from '../components/UI';

const ALL = 'All';

export default function DoctorsScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [query, setQuery] = useState('');
  const [spec, setSpec] = useState(ALL);
  const [location, setLocation] = useState(ALL);
  const [todayOnly, setTodayOnly] = useState(false);

  const load = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, 'doctors'));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setDoctors(list);
      setOffline(false);
      await cacheDoctors(list);
    } catch (e) {
      // No internet: fall back to the SQLite copy
      setDoctors(await getCachedDoctors());
      setOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const specs = useMemo(() => [ALL, ...new Set(doctors.map((d) => d.specialization))], [doctors]);
  const locations = useMemo(() => [ALL, ...new Set(doctors.map((d) => d.location))], [doctors]);

  const filtered = doctors.filter((d) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q) || d.hospital.toLowerCase().includes(q);
    const matchS = spec === ALL || d.specialization === spec;
    const matchL = location === ALL || d.location === location;
    const matchT = !todayOnly || d.availableDays.includes(new Date().getDay());
    return matchQ && matchS && matchL && matchT;
  });

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, padding: 16 }}>
      {offline && <Text style={{ color: theme.danger, marginBottom: 8 }}>Offline - showing saved doctors</Text>}
      <Input placeholder="Search doctor, specialty or hospital" value={query} onChangeText={setQuery} style={{ marginBottom: 0 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
        {specs.map((s) => <Chip key={s} label={s} selected={spec === s} onPress={() => setSpec(s)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
        {locations.map((l) => <Chip key={l} label={l} selected={location === l} onPress={() => setLocation(l)} />)}
        <Chip label="Available today" selected={todayOnly} onPress={() => setTodayOnly((v) => !v)} />
      </ScrollView>
      <FlatList
        data={filtered}
        keyExtractor={(d) => d.id}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.muted, marginTop: 40 }}>{loading ? 'Loading...' : 'No doctors match your filters'}</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('Booking', { doctor: item })}>
            <Card>
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.text }}>{item.name}</Text>
              <Text style={{ color: theme.primary, fontWeight: '600' }}>{item.specialization}</Text>
              <Text style={{ color: theme.muted }}>{item.hospital} - {item.location}</Text>
              <Text style={{ marginTop: 6, fontWeight: '600' }}>LKR {item.fee.toLocaleString()}</Text>
            </Card>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
