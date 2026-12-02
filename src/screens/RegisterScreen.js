import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Button, Input, MedicalLogo, theme } from '../components/UI';
import { useAuth, friendlyAuthError } from '../context/AuthContext';
import { validateAll, validateEmail, validateName, validatePassword, validatePhone } from '../utils/validation';

export default function RegisterScreen({ navigation }) {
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
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.brand}>
        <MedicalLogo size={56} />
        <Text style={styles.brandText}>MediConnect</Text>
      </View>
      <Text style={styles.heading}>Create Account</Text>
      <Text style={styles.subheading}>Join MediConnect to manage your healthcare easily</Text>
      <Input label="Full name" leftIcon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} style={styles.pillInput} />
      <Input label="Email address" leftIcon="mail-outline" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} style={styles.pillInput} />
      <Input label="Phone number" leftIcon="call-outline" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="07X XXX XXXX" error={errors.phone} style={styles.pillInput} />
      <Input label="Password" leftIcon="lock-closed-outline" value={form.password} onChangeText={set('password')} secureTextEntry error={errors.password} style={styles.pillInput} />
      <Input label="Confirm password" leftIcon="lock-closed-outline" value={form.confirm} onChangeText={set('confirm')} secureTextEntry error={errors.confirm} style={styles.pillInput} />
      <Button title="Register" onPress={onRegister} loading={busy} />
      <View style={styles.loginRow}>
        <Text style={{ color: theme.muted }}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation?.goBack()}><Text style={styles.loginLink}>Login</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 24, backgroundColor: theme.bg },
  brand: { alignItems: 'center', marginBottom: 10 },
  brandText: { color: theme.navy, fontSize: 22, fontWeight: '900', marginTop: 6 },
  heading: { textAlign: 'center', color: theme.navy, fontSize: 21, fontWeight: '900', marginBottom: 4 },
  subheading: { textAlign: 'center', color: theme.muted, marginTop: 4, marginBottom: 18, lineHeight: 20 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  loginLink: { color: theme.primary, fontWeight: '800' },
  pillInput: { borderRadius: 25 },
});
