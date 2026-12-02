import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { Button, Input, MedicalLogo, theme } from '../components/UI';
import { useAuth, friendlyAuthError } from '../context/AuthContext';
import { validateAll, validateEmail, validateRequired } from '../utils/validation';

export default function LoginScreen({ navigation }) {
  const { login, resetPassword, profileError } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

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

  const onResetPassword = async () => {
    const emailError = validateEmail(form.email);
    if (emailError) {
      setErrors((current) => ({ ...current, email: emailError }));
      return;
    }
    try {
      setResetBusy(true);
      await resetPassword(form.email);
      Alert.alert('Check your email', 'If an account exists for this address, Firebase will send a password reset link.');
    } catch (error) {
      Alert.alert('Password reset failed', friendlyAuthError(error));
    } finally {
      setResetBusy(false);
    }
  };

  const onPhoneLogin = () => Alert.alert('Phone sign-in unavailable', 'Firebase phone authentication is not configured for this application.');
  const onSocialLogin = (provider) => Alert.alert(`${provider} sign-in unavailable`, `${provider} authentication is not configured for this application.`);

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.brand}>
        <MedicalLogo size={48} />
        <Text style={styles.brandText}>MediConnect</Text>
      </View>
      <Text style={styles.heading}>Welcome Back</Text>
      <Text style={styles.subheading}>Login to your account</Text>
      {profileError ? <Text accessibilityRole="alert" style={styles.authError}>{profileError}</Text> : null}
      <View style={styles.selector}>
        <TouchableOpacity style={[styles.selectorItem, styles.selectorActive]}><Text style={styles.selectorActiveText}>Email</Text></TouchableOpacity>
        <TouchableOpacity style={styles.selectorItem} onPress={onPhoneLogin}><Text style={styles.selectorText}>Phone</Text></TouchableOpacity>
      </View>
      <Input label="Email address" leftIcon="mail-outline" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" error={errors.email} style={styles.pillInput} />
      <Input label="Password" leftIcon="lock-closed-outline" value={form.password} onChangeText={set('password')} secureTextEntry error={errors.password} style={styles.pillInput} />
      <TouchableOpacity style={styles.forgot} disabled={resetBusy} onPress={onResetPassword}>
        <Text style={styles.forgotText}>{resetBusy ? 'Sending reset link...' : 'Forgot password?'}</Text>
      </TouchableOpacity>
      <Button title="Login" onPress={onLogin} loading={busy} />
      <View style={styles.dividerRow}><View style={styles.divider} /><Text style={styles.dividerText}>or continue with</Text><View style={styles.divider} /></View>
      <View style={styles.socialRow}>
        <TouchableOpacity style={styles.socialButton} onPress={onPhoneLogin} accessibilityRole="button">
          <Ionicons name="call-outline" size={18} color={theme.primary} /><Text style={styles.socialText}>Phone</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialButton} onPress={() => onSocialLogin('Google')} accessibilityRole="button">
          <FontAwesome name="google" size={16} color="#4285F4" /><Text style={styles.socialText}>Google</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.registerRow}>
        <Text style={{ color: theme.muted }}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}><Text style={styles.registerLink}>Register</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: theme.bg },
  brand: { alignItems: 'center', marginBottom: 24 },
  brandText: { marginTop: 8, fontSize: 24, fontWeight: '900', color: theme.navy },
  heading: { textAlign: 'center', fontSize: 22, fontWeight: '800', color: theme.navy },
  subheading: { textAlign: 'center', color: theme.muted, marginTop: 6, marginBottom: 20 },
  selector: { height: 48, borderRadius: 12, backgroundColor: '#EAF1F3', flexDirection: 'row', padding: 4, marginBottom: 18 },
  selectorItem: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  selectorActive: { backgroundColor: '#fff' },
  selectorActiveText: { color: theme.primary, fontWeight: '800' },
  selectorText: { color: theme.muted, fontWeight: '700' },
  forgot: { alignSelf: 'flex-end', marginBottom: 12 },
  forgotText: { color: theme.primary, fontWeight: '700' },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  registerLink: { color: theme.primary, fontWeight: '800' },
  authError: { color: theme.danger, textAlign: 'center', marginBottom: 12, lineHeight: 20 },
  pillInput: { borderRadius: 25 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  divider: { height: 1, flex: 1, backgroundColor: theme.border },
  dividerText: { marginHorizontal: 10, color: theme.muted, fontSize: 11 },
  socialRow: { flexDirection: 'row', marginTop: 10 },
  socialButton: { height: 46, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.border, borderRadius: 24, marginHorizontal: 4 },
  socialText: { color: theme.text, marginLeft: 8, fontWeight: '700' },
});
