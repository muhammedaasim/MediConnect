import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, SearchBar, theme } from '../components/UI';

const DEMO_TESTS = [
  { id: 'demo-cbc', name: 'Full Blood Count (FBC)', price: 1800, description: 'Sample listing for visual demonstration.' },
  { id: 'demo-lipid', name: 'Lipid Profile', price: 3500, description: 'Sample listing for visual demonstration.' },
  { id: 'demo-glucose', name: 'Blood Sugar (FBS)', price: 1200, description: 'Sample listing for visual demonstration.' },
  { id: 'demo-liver', name: 'Liver Function Test (LFT)', price: 4000, description: 'Sample listing for visual demonstration.' },
];

export default function LabTestsScreen() {
  const [search, setSearch] = useState('');
  const tests = useMemo(() => DEMO_TESTS.filter((test) => test.name.toLowerCase().includes(search.trim().toLowerCase())), [search]);

  return (
    <View style={styles.page}>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search lab tests" />
      <Text style={styles.notice}>DEMO PRICES · Confirm availability and pricing with a provider. No test can be booked in this app.</Text>
      <FlatList
        data={tests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No demo tests match your search.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => Alert.alert(item.name, `${item.description}\nDemo price: LKR ${item.price.toLocaleString()}.`)}>
            <Card style={styles.card}>
              <View style={styles.icon}><Ionicons name="flask-outline" size={22} color={theme.primary} /></View>
              <View style={{ flex: 1, marginLeft: 11 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.tag}>Illustrative sample</Text>
                <Text style={styles.price}>LKR {item.price.toLocaleString()}</Text>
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
  notice: { color: theme.muted, fontSize: 10, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  list: { paddingTop: 8, paddingBottom: 20 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 8 },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center' },
  name: { color: theme.navy, fontSize: 13, fontWeight: '800' },
  tag: { color: theme.muted, fontSize: 9, marginTop: 3 },
  price: { color: theme.primary, fontSize: 12, fontWeight: '800', marginTop: 4 },
  empty: { color: theme.muted, textAlign: 'center', marginTop: 40 },
});
