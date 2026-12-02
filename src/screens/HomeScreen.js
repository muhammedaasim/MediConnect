import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { SearchBar, ServiceCard, theme } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const services = [
  { title: 'Book Doctor', icon: 'doctor', iconFamily: 'material-community', iconSize: 38, color: '#008C95', route: 'Explore' },
  { title: 'Lab Tests', icon: 'flask-outline', color: theme.primary, route: 'LabTests' },
  { title: 'Health Check-ups', icon: 'heart', color: '#E5485D', route: 'HealthPackages' },
  { title: 'Hospitals & Clinics', icon: 'business-outline', color: theme.primary, route: 'Hospitals' },
  { title: 'Health Tips', icon: 'book-outline', color: '#16A34A', route: 'Tips' },
  { title: 'Offers', icon: 'pricetag-outline', color: '#F59E0B', route: 'Tips' },
];

export default function HomeScreen({ navigation }) {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const openService = (route) => navigation.navigate('Explore', {
    screen: route === 'Explore' ? 'ExploreScreen' : route,
  });
  const submitSearch = () => navigation.navigate('Explore', {
    screen: 'ExploreScreen',
    params: { query: search },
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>Hello, {profile?.name?.split(' ')[0] || 'Patient'}! 👋</Text>
              <Text style={styles.prompt}>How are you feeling today?</Text>
            </View>
            <TouchableOpacity style={styles.bell} onPress={() => openService('Notifications')} accessibilityRole="button" accessibilityLabel="Notifications">
              <Ionicons name="notifications-outline" size={21} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <View style={styles.search}>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search doctors, tests, hospitals..." onSubmitEditing={submitSearch} />
          </View>
        </LinearGradient>

        <View style={styles.services}>
          <View style={styles.row}>
            {services.slice(0, 3).map((service) => <ServiceCard key={service.title} {...service} label={service.title} onPress={() => openService(service.route)} />)}
          </View>
          <View style={styles.row}>
            {services.slice(3).map((service) => <ServiceCard key={service.title} {...service} label={service.title} onPress={() => openService(service.route)} />)}
          </View>
        </View>

        <TouchableOpacity onPress={() => openService('HealthPackages')} accessibilityRole="button">
          <LinearGradient colors={['#E6F7F5', '#CFEDEA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
            <View style={styles.bannerCopy}>
              <Text style={styles.bannerTitle}>Health Check-up Packages</Text>
              <Text style={styles.bannerText}>Stay healthy with our special offers.</Text>
              <View style={styles.bannerLink}><Text style={styles.bannerLinkText}>Explore packages</Text><Ionicons name="arrow-forward" size={14} color={theme.primaryDark} /></View>
            </View>
            <View style={styles.bannerArt}><FontAwesome name="stethoscope" size={34} color={theme.primary} /><Ionicons name="medical-outline" size={18} color={theme.primaryDark} style={styles.bannerPlus} /></View>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.primaryDark },
  page: { flex: 1, backgroundColor: theme.bg },
  content: { paddingBottom: 14 },
  header: { minHeight: 140, paddingHorizontal: 19, paddingTop: 16, paddingBottom: 30, borderBottomLeftRadius: 19, borderBottomRightRadius: 19 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  prompt: { color: '#E1F7F6', fontSize: 11, marginTop: 4 },
  bell: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  search: { position: 'absolute', left: 18, right: 18, bottom: -23 },
  services: { paddingHorizontal: 12, marginTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  banner: { minHeight: 94, borderRadius: 14, marginHorizontal: 17, marginTop: 7, padding: 13, flexDirection: 'row', alignItems: 'center' },
  bannerCopy: { flex: 1 },
  bannerTitle: { color: theme.navy, fontSize: 13, fontWeight: '900' },
  bannerText: { color: theme.muted, fontSize: 10, lineHeight: 14, marginTop: 3 },
  bannerLink: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  bannerLinkText: { color: theme.primaryDark, fontSize: 10, fontWeight: '800', marginRight: 4 },
  bannerArt: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  bannerPlus: { position: 'absolute', top: 8, right: 8 },
});
