import React, { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Input, theme } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { validateAll, validateName, validatePhone } from '../utils/validation';

export default function EditProfileScreen({ navigation }) {
  const { profile, user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: profile?.name || '',
    phone: profile?.phone || '',
    medicalHistory: profile?.medicalHistory || '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm({ name: profile?.name || '', phone: profile?.phone || '', medicalHistory: profile?.medicalHistory || '' });
  }, [profile]);

  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const nextErrors = validateAll(form, { name: validateName, phone: validatePhone });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      setBusy(true);
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        medicalHistory: form.medicalHistory.trim(),
      });
      Alert.alert('Profile updated', 'Your changes have been saved.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert('Unable to save profile', 'Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: theme.bg }} keyboardShouldPersistTaps="handled">
      <Input label="Email address" leftIcon="mail-outline" value={user?.email || ''} editable={false} />
      <Input label="Full name" leftIcon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} autoCapitalize="words" />
      <Input label="Phone number" leftIcon="call-outline" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={errors.phone} />
      <Input label="Patient-provided medical history" leftIcon="document-text-outline" value={form.medicalHistory} onChangeText={set('medicalHistory')} multiline style={{ height: 100 }} />
      <Button title="Save Changes" onPress={save} loading={busy} />
      <Button title="View Medical History" variant="outline" onPress={() => navigation.navigate('Explore', { screen: 'MedicalHistory' })} />
    </ScrollView>
  );
}
