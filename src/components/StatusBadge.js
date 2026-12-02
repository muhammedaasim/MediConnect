import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function StatusBadge({ status }) {
  const normalized = String(status || 'pending').toLowerCase();
  const colors = {
    upcoming: { background: '#CCFBF1', text: '#008C95' },
    confirmed: { background: '#CCFBF1', text: '#008C95' },
    completed: { background: '#DCFCE7', text: '#16A34A' },
    cancelled: { background: '#FEE2E2', text: '#DC2626' },
    pending: { background: '#FFEDD5', text: '#EA580C' },
  };
  const style = colors[normalized] || colors.pending;

  return (
    <View style={[styles.badge, { backgroundColor: style.background }]}>
      <Text style={[styles.text, { color: style.text }]}>
        {normalized.charAt(0).toUpperCase() + normalized.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5 },
  text: { fontSize: 10, fontWeight: '800' },
});
