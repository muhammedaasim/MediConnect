import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { Button, Card, theme } from '../components/UI';
import { getNotificationPermission, requestNotificationPermission } from '../services/notifications';

export default function AppSettingsScreen({ navigation }) {
  const [permission, setPermission] = useState('Checking...');
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    if (Platform.OS === 'web') {
      setPermission('Unavailable on web');
      return;
    }
    try {
      const current = await getNotificationPermission();
      setPermission(current ? 'Enabled' : 'Not enabled');
    } catch (error) {
      setPermission('Unavailable on this device');
    }
  };

  useEffect(() => { refresh(); }, []);

  const enable = async () => {
    try {
      setBusy(true);
      const granted = await requestNotificationPermission();
      setPermission(granted ? 'Enabled' : 'Not enabled');
      if (!granted) Alert.alert('Permission not enabled', 'You can manage notification access in device settings.');
    } catch (error) {
      Alert.alert('Notifications unavailable', 'This device could not update notification permissions.');
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const openSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      Alert.alert('Settings unavailable', 'Open your device settings to manage MediConnect permissions.');
    }
  };

  return (
    <View style={styles.page}>
      <Card>
        <Text style={styles.title}>Appointment notifications</Text>
        <Text style={styles.description}>Permission status: {permission}</Text>
        <Button title="Enable Notifications" onPress={enable} loading={busy} disabled={permission === 'Unavailable on web'} />
        <Button title="Open Device Settings" variant="outline" onPress={openSettings} />
        <Button title="Help & Support" variant="outline" onPress={() => navigation.navigate('Explore', { screen: 'HelpSupport' })} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 16, backgroundColor: theme.bg },
  title: { color: theme.navy, fontSize: 16, fontWeight: '800' },
  description: { color: theme.muted, marginTop: 8, lineHeight: 20 },
  settingRow: { flexDirection: 'row', alignItems: 'center' },
});
