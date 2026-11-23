import React from 'react';
import { Text, TextInput, TouchableOpacity, View, StyleSheet, ActivityIndicator } from 'react-native';

export const theme = {
  primary: '#0E7C86',
  primaryDark: '#095A62',
  bg: '#F4F8F9',
  card: '#FFFFFF',
  text: '#1B2A30',
  muted: '#6B7C85',
  danger: '#C0392B',
  success: '#2E8B57',
  border: '#D9E3E6',
  radius: 12,
};

export function Button({ title, onPress, loading, variant = 'primary', disabled, style }) {
  const bg = variant === 'danger' ? theme.danger : variant === 'outline' ? 'transparent' : theme.primary;
  const color = variant === 'outline' ? theme.primary : '#fff';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, variant === 'outline' && styles.btnOutline, style]}
    >
      {loading ? <ActivityIndicator color={color} /> : <Text style={[styles.btnText, { color }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

export function Input({ label, error, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={theme.muted}
        style={[styles.input, error && { borderColor: theme.danger }, style]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, borderRadius: theme.radius, alignItems: 'center', marginVertical: 6 },
  btnOutline: { borderWidth: 1.5, borderColor: theme.primary },
  btnText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: theme.text, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: theme.border, borderRadius: theme.radius, padding: 12, fontSize: 16, color: theme.text },
  error: { color: theme.danger, fontSize: 12, marginTop: 4 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: theme.primary, marginRight: 8, marginBottom: 8, backgroundColor: '#fff' },
  chipOn: { backgroundColor: theme.primary },
  chipText: { color: theme.primary, fontWeight: '600' },
  card: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
});
