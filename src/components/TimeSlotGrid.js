import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TimeSlotGrid({ slots, value, unavailableSlots = [], onChange, formatTime }) {
  return (
    <View style={styles.grid}>
      {(slots || []).map((slot) => {
        const unavailable = unavailableSlots.includes(slot);
        const selected = value === slot;
        return (
          <TouchableOpacity
            key={slot}
            disabled={unavailable}
            onPress={() => onChange(slot)}
            style={[styles.slot, selected && styles.selected, unavailable && styles.unavailable]}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled: unavailable }}
          >
            <Text style={[styles.text, selected && styles.selectedText, unavailable && styles.unavailableText]}>
              {formatTime ? formatTime(slot) : slot}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  slot: {
    width: '31%',
    minHeight: 42,
    marginHorizontal: '1%',
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: '#008C95', borderColor: '#008C95' },
  unavailable: { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0', opacity: 0.65 },
  text: { color: '#0F172A', fontSize: 11, fontWeight: '700' },
  selectedText: { color: '#FFFFFF' },
  unavailableText: { color: '#94A3B8', textDecorationLine: 'line-through' },
});
