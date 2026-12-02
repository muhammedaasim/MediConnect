import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Chip, theme } from '../components/UI';

const DEMO_PACKAGES = [
  { id: 'demo-general', category: 'General', title: 'General Health Package', description: 'Basic health screening for adults.', price: 7500, icon: 'pulse-outline', color: '#A855F7' },
  { id: 'demo-cardiac', category: 'Cardiac', title: 'Cardiac Check-up Package', description: 'Heart health assessment with essential tests.', price: 14500, icon: 'pulse-outline', color: theme.danger },
  { id: 'demo-diabetes', category: 'Diabetes', title: 'Diabetes Screening Package', description: 'Illustrative sample package; not a medical recommendation.', price: 6400, icon: 'pulse-outline', color: theme.primary },
];
const CATEGORIES = ['All', 'General', 'Cardiac', 'Diabetes'];

export default function HealthPackagesScreen() {
  const [category, setCategory] = useState('All');
  const packages = useMemo(() => DEMO_PACKAGES.filter((item) => category === 'All' || item.category === category), [category]);

  return (
    <View style={styles.page}>
      <Text style={styles.disclaimer}>DEMO PACKAGES · Sample descriptions and prices only; not available for purchase.</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={(item) => item}
        style={styles.chips}
        renderItem={({ item }) => <Chip label={item} selected={category === item} onPress={() => setCategory(item)} />}
      />
      <FlatList
        data={packages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => Alert.alert('Demonstration package', 'This sample package and price are illustrative only. Booking is not enabled.')}>
            <Card style={styles.card}>
              <View style={[styles.icon, { backgroundColor: `${item.color}16` }]}><Ionicons name={item.icon} size={22} color={item.color} /></View>
              <View style={styles.details}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
                <Text style={styles.price}>LKR {item.price.toLocaleString()}</Text>
                <Text style={styles.tag}>Sample package</Text>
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
  disclaimer: { color: theme.muted, fontSize: 10, fontWeight: '700', marginBottom: 8 },
  chips: { flexGrow: 0, maxHeight: 44 },
  list: { paddingTop: 8, paddingBottom: 20 },
  card: { flexDirection: 'row', alignItems: 'flex-start', padding: 13 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  details: { flex: 1, marginHorizontal: 10 },
  title: { color: theme.navy, fontSize: 14, fontWeight: '800' },
  description: { color: theme.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  price: { color: theme.primary, fontWeight: '900', fontSize: 13, marginTop: 6 },
  tag: { color: theme.warning, fontSize: 9, fontWeight: '800', textTransform: 'uppercase', marginTop: 4 },
});
