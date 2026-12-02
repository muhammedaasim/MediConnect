import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function VisitTypeCard({ label, caption, icon, selected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={[styles.icon, selected && styles.iconSelected]}>
        <Ionicons name={icon} size={21} color={selected ? '#008C95' : '#64748B'} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, selected && styles.titleSelected]}>{label}</Text>
        <Text style={styles.caption}>{caption}</Text>
      </View>
      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={19} color={selected ? '#008C95' : '#CBD5E1'} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 66,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  selected: { borderColor: '#008C95', backgroundColor: '#F1FBFA' },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F4F8FA', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  iconSelected: { backgroundColor: '#CCFBF1' },
  copy: { flex: 1 },
  title: { color: '#0F172A', fontSize: 13, fontWeight: '800' },
  titleSelected: { color: '#008C95' },
  caption: { color: '#64748B', fontSize: 10, marginTop: 3 },
});
