import React, { useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { Button, theme } from '../components/UI';

const slides = [
  { icon: 'medkit-outline', title: 'Book Doctors, Tests &\nCheck-ups Easily', text: 'Find doctors, book appointments, get lab tests and manage your health — all in one app.' },
];

export default function OnboardingScreen({ navigation, onComplete }) {
  const { width } = useWindowDimensions();
  const scroll = useRef(null);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const complete = async () => {
    try {
      setBusy(true);
      await AsyncStorage.setItem('mediconnect.onboardingComplete', 'true');
      onComplete();
      navigation.replace('Login');
    } catch (error) {
      Alert.alert('Could not continue', 'Please try again. Your onboarding preference could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        ref={scroll}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
      >
        {slides.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={styles.illustration}>
              <View style={styles.artCircle} />
              <View style={styles.medicalPlus}><Ionicons name="add" size={18} color={theme.primary} /></View>
              <View style={styles.person}>
                <View style={styles.hair} />
                <View style={styles.face} />
                <View style={styles.coat}><Ionicons name="medical" size={20} color={theme.primary} /></View>
              </View>
              <View style={styles.clipboard}><Ionicons name="clipboard-outline" size={29} color={theme.primaryDark} /></View>
              <FontAwesome name="stethoscope" size={24} color={theme.primary} style={styles.stethoscope} />
              <Ionicons name={slide.icon} size={18} color={theme.primary} style={styles.extraMark} />
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((slide, i) => <View key={slide.title} style={[styles.dot, index === i && styles.dotActive]} />)}
        </View>
        <Button title="Get Started" onPress={complete} loading={busy} />
        <TouchableOpacity style={styles.skip} onPress={complete} disabled={busy} accessibilityRole="button">
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 48 },
  illustration: { width: 230, height: 220, borderRadius: 115, backgroundColor: '#E8F6F5', alignItems: 'center', justifyContent: 'center', marginBottom: 24, overflow: 'hidden' },
  artCircle: { position: 'absolute', width: 176, height: 176, borderRadius: 88, backgroundColor: '#D5EEEC', bottom: -34, left: 25 },
  person: { width: 112, height: 174, alignItems: 'center', justifyContent: 'flex-start', marginTop: 26 },
  hair: { zIndex: 2, position: 'absolute', top: 0, width: 52, height: 48, borderRadius: 26, backgroundColor: '#34495E' },
  face: { zIndex: 3, width: 39, height: 48, borderRadius: 20, backgroundColor: '#DDAA85', marginTop: 12 },
  coat: { position: 'absolute', top: 56, width: 100, height: 110, borderTopLeftRadius: 36, borderTopRightRadius: 36, backgroundColor: '#FFFFFF', alignItems: 'center', paddingTop: 28 },
  clipboard: { position: 'absolute', right: 33, bottom: 36, width: 49, height: 65, borderRadius: 8, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#8FCFCB', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  stethoscope: { position: 'absolute', left: 25, bottom: 40 },
  medicalPlus: { position: 'absolute', top: 35, right: 29, zIndex: 4, width: 27, height: 27, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  extraMark: { position: 'absolute', left: 31, top: 62 },
  skip: { alignSelf: 'center', paddingHorizontal: 24, paddingTop: 7, minHeight: 34, justifyContent: 'center' },
  skipText: { color: theme.muted, fontWeight: '700' },
  title: { color: theme.navy, fontSize: 25, lineHeight: 32, fontWeight: '900', textAlign: 'center' },
  description: { color: theme.muted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 12, maxWidth: 300 },
  footer: { paddingHorizontal: 24, paddingBottom: 28 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CBD5E1', marginHorizontal: 4 },
  dotActive: { width: 22, backgroundColor: theme.primary },
});
