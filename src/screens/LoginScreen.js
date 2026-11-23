import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Button, Input, theme } from '../components/UI';
import { useAuth, friendlyAuthError } from '../context/AuthContext';
import { validateAll, validateEmail, validateRequired } from '../utils/validation';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const onLogin = async () => {
    const errs = validateAll(form, { email: validateEmail, password: validateRequired('Password') });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setBusy(true);
      await login(form.email, form.password);
    } catch (e) {
      Alert.alert('Login failed', friendlyAuthError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center', backgroundColor: theme.bg }}>
      <Text style={{ fontSize: 30, fontWeight: '800', color: theme.primary }}>MediConnect</Text>
      <Text style={{ color: theme.muted, marginBottom: 28 }}>Book doctors across Sri Lanka</Text>
      <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
      <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry error={errors.password} />
      <Button title="Log in" onPress={onLogin} loading={busy} />
      <View style={{ height: 8 }} />
      <Button title="Create an account" variant="outline" onPress={() => navigation.navigate('Register')} />
    </ScrollView>
  );
}
