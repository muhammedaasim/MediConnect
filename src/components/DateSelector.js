import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const pad = (number) => String(number).padStart(2, '0');
export const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export default function DateSelector({ availableDates = [], value, onChange }) {
  const availableKeys = new Set(availableDates.map((date) => dateKey(date)));
  const initial = value ? new Date(`${value}T12:00:00`) : (availableDates[0] || new Date());
  const [month, setMonth] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));

  useEffect(() => {
    if (value) {
      const selected = new Date(`${value}T12:00:00`);
      if (!Number.isNaN(selected.getTime())) setMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    }
  }, [value]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const days = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, monthIndex, day, 12);
    if (date >= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0)) days.push(date);
  }

  const moveMonth = (offset) => {
    const next = new Date(year, monthIndex + offset, 1, 12);
    if (next < currentMonth) return;
    setMonth(next);
  };

  return (
    <View>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.control, month <= currentMonth && styles.controlDisabled]}
          disabled={month <= currentMonth}
          onPress={() => moveMonth(-1)}
        >
          <Ionicons name="chevron-back" size={18} color={month <= currentMonth ? '#94A3B8' : '#008C95'} />
        </TouchableOpacity>
        <Text style={styles.month}>
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity style={styles.control} onPress={() => moveMonth(1)}>
          <Ionicons name="chevron-forward" size={18} color="#008C95" />
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {days.map((date) => {
          const key = dateKey(date);
          const enabled = availableKeys.has(key);
          const selected = value === key;
          return (
            <TouchableOpacity
              key={key}
              disabled={!enabled}
              onPress={() => onChange(key)}
              style={[styles.day, selected && styles.selected, !enabled && styles.disabled]}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !enabled }}
            >
              <Text style={[styles.dayName, selected && styles.selectedText, !enabled && styles.disabledText]}>
                {date.toLocaleDateString('en-GB', { weekday: 'short' })}
              </Text>
              <Text style={[styles.dayNumber, selected && styles.selectedText, !enabled && styles.disabledText]}>
                {date.getDate()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  control: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' },
  controlDisabled: { opacity: 0.55 },
  month: { color: '#0F172A', fontSize: 14, fontWeight: '800' },
  row: { paddingRight: 8, paddingBottom: 4 },
  day: { width: 58, height: 72, borderRadius: 13, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  selected: { backgroundColor: '#008C95', borderColor: '#008C95' },
  disabled: { backgroundColor: '#F1F5F9', opacity: 0.58 },
  dayName: { color: '#64748B', fontSize: 10, fontWeight: '700' },
  dayNumber: { color: '#0F172A', fontSize: 19, fontWeight: '900', marginTop: 4 },
  selectedText: { color: '#FFFFFF' },
  disabledText: { color: '#94A3B8' },
});
