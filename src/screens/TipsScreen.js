import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity } from 'react-native';
import { getTips } from '../services/localDb';
import { sendPromoDemo } from '../services/notifications';
import { Button, Card, theme } from '../components/UI';

const FAQS = [
  ['How do I reschedule?', 'Open Appointments, tap Reschedule on the booking and choose a new date and time.'],
  ['Can I cancel for free?', 'Yes. Cancel any time from the Appointments tab before the consultation starts.'],
  ['How do online consultations work?', 'Choose Online when booking. The hospital will send a video link before your slot.'],
];

export default function TipsScreen() {
  const [tips, setTips] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => { getTips().then(setTips); }, []);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, backgroundColor: theme.bg }}>
      <Text style={{ fontSize: 18, fontWeight: '800', marginBottom: 8 }}>Health tips</Text>
      {tips.map((t) => (
        <Card key={t.id}>
          <Text style={{ fontWeight: '700' }}>{t.title}</Text>
          <Text style={{ color: theme.primary, fontSize: 12 }}>{t.category}</Text>
          <Text style={{ marginTop: 4 }}>{t.body}</Text>
        </Card>
      ))}
      <Text style={{ fontSize: 18, fontWeight: '800', marginVertical: 8 }}>FAQs</Text>
      {FAQS.map(([q, a], i) => (
        <TouchableOpacity key={q} onPress={() => setOpen(open === i ? null : i)}>
          <Card>
            <Text style={{ fontWeight: '700' }}>{q}</Text>
            {open === i && <Text style={{ marginTop: 6 }}>{a}</Text>}
          </Card>
        </TouchableOpacity>
      ))}
      <Button title="Contact support" onPress={() => Linking.openURL('mailto:support@mediconnect.lk?subject=Booking%20help')} />
      <Button title="Test promotion alert (5 s)" variant="outline" onPress={sendPromoDemo} />
    </ScrollView>
  );
}
