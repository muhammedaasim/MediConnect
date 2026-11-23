import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, Input, theme } from '../components/UI';
import { useAuth, friendlyAuthError } from '../context/AuthContext';
import { validateAll, validateEmail, validateName, validatePassword, validatePhone } from '../utils/validation';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const onRegister = async () => {
    const errs = validateAll(form, {
      name: validateName,
      email: validateEmail,
      phone: validatePhone,
      password: validatePassword,
      confirm: (v) => (v === form.password ? '' : 'Passwords do not match'),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setBusy(true);
      await register(form);
    } catch (e) {
      Alert.alert('Registration failed', friendlyAuthError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 24, backgroundColor: theme.bg }} keyboardShouldPersistTaps="handled">
      <Input label="Full name" value={form.name} onChangeText={set('name')} error={errors.name} />
      <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
      <Input label="Mobile number" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="07X XXX XXXX" error={errors.phone} />
      <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
      <Input label="Confirm password" value={form.confirm} onChangeText={set('confirm')} secureTextEntry error={errors.confirm} />
      <Button title="Register" onPress={onRegister} loading={busy} />
    </ScrollView>
  );
}
