import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, EmptyState, theme } from '../components/UI';

const directoryInfo = {
  hospitals: { title: 'Hospitals & Clinics', icon: 'business-outline', message: 'A hospital directory is not connected to this app’s current Firebase data model.' },
  labTests: { title: 'Lab Tests', icon: 'flask-outline', message: 'Lab test availability and prices are not connected to this app’s current Firebase data model.' },
  packages: { title: 'Health Check-up Packages', icon: 'heart-outline', message: 'Check-up packages are not connected to this app’s current Firebase data model.' },
};

export default function DirectoryScreen({ route, navigation }) {
  const info = directoryInfo[route.params?.kind] || directoryInfo.hospitals;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.notice}>
        <Ionicons name="information-circle-outline" size={20} color={theme.primary} />
        <Text style={styles.noticeText}>No sample providers or prices are shown.</Text>
      </View>
      <EmptyState icon={info.icon} title={`${info.title} unavailable`} message={`${info.message} Ask the app administrator to configure verified records before booking this service.`} />
      <Button title="Explore doctors" onPress={() => navigation.navigate('Tabs', { screen: 'Explore' })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 16, backgroundColor: theme.bg },
  notice: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.lightTeal, padding: 12, borderRadius: 12, marginTop: 16 },
  noticeText: { marginLeft: 8, color: theme.primaryDark, fontWeight: '700', flex: 1 },
});
