import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card, SearchBar, theme } from '../components/UI';

const DEMO_HOSPITALS = [
  { id: 'demo-1', name: 'Colombo City Hospital', location: 'Colombo', services: 'Outpatient care · Diagnostics' },
  { id: 'demo-2', name: 'Kandy General Hospital', location: 'Kandy', services: 'Primary care · Wellness' },
  { id: 'demo-3', name: 'Galle Medical Centre', location: 'Galle', services: 'General practice · Laboratory' },
];

export default function HospitalsScreen() {
  const [search, setSearch] = useState('');
  const hospitals = useMemo(() => DEMO_HOSPITALS.filter((hospital) => `${hospital.name} ${hospital.location}`.toLowerCase().includes(search.trim().toLowerCase())), [search]);

  return (
    <View style={styles.page}>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search hospitals or clinics" />
      <View style={styles.disclaimer}><Text style={styles.disclaimerText}>DEMO DIRECTORY · Listings are illustrative and cannot be booked.</Text></View>
      <FlatList
        data={hospitals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No demo listings match your search.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => Alert.alert('Demo listing', 'This sample directory entry is not a real provider and cannot be booked.')}>
            <Card style={styles.card}>
              <LinearGradient colors={['#DDF4F2', '#B6E4E2']} style={styles.thumbnail}>
                <Ionicons name="business-outline" size={30} color={theme.primary} />
              </LinearGradient>
              <View style={styles.details}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.location}><Ionicons name="location-outline" size={13} color={theme.muted} /><Text style={styles.muted}>{item.location}</Text></View>
                <Text style={styles.services}>{item.services}</Text>
                <Text style={styles.demo}>Sample listing</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.muted} />
            </Card>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg, padding: 16 },
  disclaimer: { paddingVertical: 9 },
  disclaimerText: { color: theme.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  list: { paddingBottom: 20 },
  card: { padding: 10, flexDirection: 'row', alignItems: 'center' },
  thumbnail: { width: 82, height: 74, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1, marginHorizontal: 10 },
  name: { color: theme.navy, fontSize: 14, fontWeight: '800' },
  location: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  muted: { color: theme.muted, fontSize: 11, marginLeft: 3 },
  services: { color: theme.text, fontSize: 10, marginTop: 5 },
  demo: { color: theme.warning, fontSize: 9, fontWeight: '800', marginTop: 4, textTransform: 'uppercase' },
  empty: { color: theme.muted, textAlign: 'center', marginTop: 40 },
});
