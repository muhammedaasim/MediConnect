import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, Input, theme } from '../components/UI';
import { validateAll, validateName, validatePhone } from '../utils/validation';

export default function ProfileScreen() {
  const { user, profile, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: profile ? profile.name : '',
    phone: profile ? profile.phone : '',
    medicalHistory: profile ? profile.medicalHistory : '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const onSave = async () => {
    const errs = validateAll(form, { name: validateName, phone: validatePhone });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setBusy(true);
      await updateProfile({ name: form.name.trim(), phone: form.phone.trim(), medicalHistory: form.medicalHistory.trim() });
      Alert.alert('Saved', 'Your profile was updated.');
    } catch (e) {
      Alert.alert('Error', 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, backgroundColor: theme.bg }} keyboardShouldPersistTaps="handled">
      <Input label="Email" value={user.email} editable={false} />
      <Input label="Full name" value={form.name} onChangeText={set('name')} error={errors.name} />
      <Input label="Mobile number" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={errors.phone} />
      <Input label="Medical history (allergies, conditions)" value={form.medicalHistory} onChangeText={set('medicalHistory')} multiline style={{ height: 100 }} />
      <Button title="Save profile" onPress={onSave} loading={busy} />
      <Button title="Log out" variant="outline" onPress={logout} />
    </ScrollView>
  );
}
