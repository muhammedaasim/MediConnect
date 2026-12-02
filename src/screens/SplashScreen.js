import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { MedicalLogo, theme } from '../components/UI';

export default function SplashScreen() {
  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.page} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <StatusBar style="light" />
      <View style={styles.shapeOne} />
      <View style={styles.shapeTwo} />
      <MedicalLogo size={78} heartColor="#FFFFFF" crossColor={theme.primary} />
      <Text style={styles.brand}>MediConnect</Text>
      <Text style={styles.tagline}>Your Health, Closer to You</Text>
      <ActivityIndicator color="#FFFFFF" style={styles.loading} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shapeOne: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: 'rgba(0,195,190,0.18)', top: -190, right: -120 },
  shapeTwo: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(0,50,62,0.14)', bottom: -180, left: -100 },
  brand: { marginTop: 16, color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
  tagline: { marginTop: 5, color: '#DDF7F7', fontSize: 14 },
  loading: { marginTop: 36 },
});
