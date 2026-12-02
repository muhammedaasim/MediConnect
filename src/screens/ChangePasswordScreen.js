import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { Button, Input, theme } from '../components/UI';
import { friendlyAuthError, useAuth } from '../context/AuthContext';
import { validatePassword, validateRequired } from '../utils/validation';

export default function ChangePasswordScreen({ navigation }) {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!user?.email) {
      Alert.alert('Unable to change password', 'This account does not support email-password sign-in.');
      return;
    }
    const nextErrors = {};
    const currentError = validateRequired('Current password')(current);
    const passwordError = validatePassword(password);
    const confirmError = confirm === password ? '' : 'Passwords do not match';
    if (currentError) nextErrors.current = currentError;
    if (passwordError) nextErrors.password = passwordError;
    if (confirmError) nextErrors.confirm = confirmError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    try {
      setBusy(true);
      const credential = EmailAuthProvider.credential(user.email, current);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, password);
      Alert.alert('Password updated', 'Your account password has been changed.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert('Unable to change password', friendlyAuthError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.info}>For your security, confirm your current password before choosing a new one.</Text>
      <Input label="Current password" leftIcon="lock-closed-outline" value={current} onChangeText={setCurrent} secureTextEntry error={errors.current} />
      <Input label="New password" leftIcon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
      <Input label="Confirm new password" leftIcon="lock-closed-outline" value={confirm} onChangeText={setConfirm} secureTextEntry error={errors.confirm} />
      <Button title="Update password" onPress={save} loading={busy} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, padding: 20, backgroundColor: theme.bg },
  info: { color: theme.muted, lineHeight: 21, marginBottom: 20 },
});
