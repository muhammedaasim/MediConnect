import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, theme } from '../components/UI';

const FAQS = [
  ['How do I book an appointment?', 'Choose a doctor, select one of the listed dates and times, then confirm the booking.'],
  ['How can I reschedule?', 'Open Bookings, choose an upcoming appointment and select Reschedule.'],
  ['Can I cancel an appointment?', 'Open an upcoming appointment and choose Cancel. Provider cancellation terms may vary.'],
  ['Does the app provide online consultation links?', 'No video link service is connected. Contact the provider for online consultation instructions.'],
];

export default function HelpSupportScreen() {
  const [faqOpen, setFaqOpen] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(null);

  const emailSupport = async (subject) => {
    try {
      await Linking.openURL(`mailto:?subject=${encodeURIComponent(subject)}`);
    } catch (error) {
      Alert.alert('Contact unavailable', 'No email application is available on this device.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <MenuCard icon="help-circle-outline" title="FAQs" description="Find answers to common questions." onPress={() => setFaqOpen((current) => !current)} />
      {faqOpen ? FAQS.map(([question, answer]) => (
        <TouchableOpacity key={question} onPress={() => setOpenQuestion(openQuestion === question ? null : question)}>
          <Card style={styles.faq}>
            <View style={styles.faqTitle}><Text style={styles.question}>{question}</Text><Ionicons name={openQuestion === question ? 'chevron-up' : 'chevron-down'} size={16} color={theme.primary} /></View>
            {openQuestion === question ? <Text style={styles.answer}>{answer}</Text> : null}
          </Card>
        </TouchableOpacity>
      )) : null}
      <MenuCard icon="call-outline" title="Contact Us" description="Get in touch with our support team." onPress={() => emailSupport('MediConnect support')} />
      <MenuCard icon="notifications-outline" title="Report an Issue" description="Let us know about a problem." onPress={() => emailSupport('MediConnect app issue')} />
      <MenuCard icon="information-circle-outline" title="About MediConnect" description="App version 1.0.0" onPress={() => Alert.alert('About MediConnect', 'MediConnect helps patients manage doctor discovery and appointments. Provider directories and medical records depend on configured services.')} />
    </ScrollView>
  );
}

function MenuCard({ icon, title, description, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button">
      <Card style={styles.menu}>
        <View style={styles.icon}><Ionicons name={icon} size={20} color={theme.primary} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.menuTitle}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={theme.muted} />
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, backgroundColor: theme.bg, paddingBottom: 28 },
  menu: { flexDirection: 'row', alignItems: 'center', padding: 13, marginBottom: 8 },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  menuTitle: { color: theme.navy, fontSize: 14, fontWeight: '800' },
  description: { color: theme.muted, fontSize: 11, marginTop: 3 },
  faq: { padding: 12, marginBottom: 7 },
  faqTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  question: { flex: 1, color: theme.text, fontSize: 12, fontWeight: '700' },
  answer: { color: theme.muted, fontSize: 11, lineHeight: 17, marginTop: 8 },
});
