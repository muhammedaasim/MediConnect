import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const THEMES = [
  { color: '#008C95', background: '#CCFBF1' },
  { color: '#2563EB', background: '#DBEAFE' },
  { color: '#9333EA', background: '#F3E8FF' },
  { color: '#DB2777', background: '#FCE7F3' },
  { color: '#EA580C', background: '#FFEDD5' },
];

export function getDoctorTheme(id) {
  const source = String(id || '');
  let hash = 0;
  for (let i = 0; i < source.length; i += 1) hash = ((hash * 31) + source.charCodeAt(i)) >>> 0;
  return THEMES[hash % THEMES.length];
}

export default function DoctorAvatar({ doctor, doctorId, size = 82, circular = false, style }) {
  const id = doctorId || doctor?.id;
  const theme = getDoctorTheme(id);
  const containerSize = size;
  const radius = circular ? containerSize / 2 : Math.min(16, containerSize * 0.2);

  return (
    <View
      style={[
        styles.avatar,
        style,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: radius,
          backgroundColor: theme.background,
        },
      ]}
      accessibilityLabel="Doctor profile icon"
    >
      <MaterialCommunityIcons name="doctor" size={Math.round(size * (2 / 3))} color={theme.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
