import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Text, View } from 'react-native';
import { collection, doc, onSnapshot, query, updateDoc, where, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Button, Card, theme } from '../components/UI';
import { cancelReminder } from '../services/notifications';

export default function AppointmentsScreen({ navigation }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'appointments'), where('userId', '==', user.uid));
    // Real-time listener: the list updates by itself after every change
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
      setItems(list);
    });
  }, [user.uid]);

  const onCancel = (a) =>
    Alert.alert('Cancel appointment', `Cancel your visit with ${a.doctorName}?`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel appointment', style: 'destructive',
        onPress: async () => {
          await cancelReminder(a.reminderId);
          await updateDoc(doc(db, 'appointments', a.id), { status: 'cancelled', reminderId: null });
        },
      },
    ]);

  const onReschedule = async (a) => {
    const snap = await getDoc(doc(db, 'doctors', a.doctorId));
    navigation.navigate('Booking', { doctor: { id: snap.id, ...snap.data() }, appointment: a });
  };

  const color = (s) => (s === 'confirmed' ? theme.success : theme.danger);

  return (
    <FlatList
      style={{ backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={items}
      keyExtractor={(a) => a.id}
      ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.muted, marginTop: 40 }}>No appointments yet</Text>}
      renderItem={({ item: a }) => (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700', fontSize: 16 }}>{a.doctorName}</Text>
            <Text style={{ color: color(a.status), fontWeight: '700', textTransform: 'capitalize' }}>{a.status}</Text>
          </View>
          <Text style={{ color: theme.muted }}>{a.specialization} - {a.hospital}</Text>
          <Text style={{ marginTop: 4 }}>{a.date} at {a.time} ({a.mode})</Text>
          <Text style={{ color: theme.muted }}>Reason: {a.reason}</Text>
          {a.status === 'confirmed' && (
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <Button title="Reschedule" variant="outline" onPress={() => onReschedule(a)} style={{ flex: 1, marginRight: 8 }} />
              <Button title="Cancel" variant="danger" onPress={() => onCancel(a)} style={{ flex: 1 }} />
            </View>
          )}
        </Card>
      )}
    />
  );
}
