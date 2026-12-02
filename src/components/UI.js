import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export const theme = {
  primary: '#008C95',
  primaryDark: '#00636D',
  gradientStart: '#009B9D',
  gradientEnd: '#005D66',
  secondary: '#00A6A6',
  navy: '#0F172A',
  bg: '#F4F8FA',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  danger: '#DC2626',
  success: '#16A34A',
  warning: '#F59E0B',
  border: '#D5E1E7',
  lightTeal: '#E0F5F4',
  radius: 16,
};

export function MedicalLogo({ size = 56, heartColor = theme.primary, crossColor = '#FFFFFF' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="MediConnect medical logo">
      <Ionicons name="heart" size={size} color={heartColor} />
      <Ionicons name="add" size={size * 0.54} color={crossColor} style={{ position: 'absolute' }} />
    </View>
  );
}

export function Button({ title, onPress, loading, variant = 'primary', disabled, style, icon }) {
  const danger = variant === 'danger' || variant === 'dangerOutline';
  const outline = variant === 'outline' || variant === 'dangerOutline';
  const color = outline ? (danger ? theme.danger : theme.primary) : '#FFFFFF';
  const content = loading ? <ActivityIndicator color={color} /> : (
    <View style={styles.btnContent}>
      {icon ? <Ionicons name={icon} size={18} color={color} style={{ marginRight: 8 }} /> : null}
      <Text style={[styles.btnText, { color }]}>{title}</Text>
    </View>
  );
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[styles.buttonOuter, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      {outline
        ? <View style={[styles.btn, styles.btnOutline, danger && styles.btnDangerOutline]}>{content}</View>
        : <LinearGradient colors={danger ? ['#EF4444', theme.danger] : [theme.gradientStart, theme.gradientEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btn}>{content}</LinearGradient>}
    </TouchableOpacity>
  );
}

export const GradientButton = Button;

export function Input({ label, error, style, leftIcon, secureTextEntry, ...props }) {
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  return (
    <View style={styles.inputWrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputBox, error && styles.inputError, style]}>
        {leftIcon ? <Ionicons name={leftIcon} size={20} color={theme.muted} style={{ marginRight: 10 }} /> : null}
        <TextInput
          placeholderTextColor="#94A3B8"
          secureTextEntry={secureTextEntry ? hidden : false}
          style={styles.input}
          {...props}
        />
        {secureTextEntry ? (
          <TouchableOpacity onPress={() => setHidden((v) => !v)} hitSlop={8} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.muted} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function SearchBar({ value, onChangeText, placeholder = 'Search', onSubmitEditing, containerStyle, inputStyle }) {
  return (
    <View style={[styles.search, containerStyle]}>
      <Ionicons name="search-outline" size={20} color={theme.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="search"
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        style={[styles.searchInput, inputStyle]}
      />
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && { color: '#FFFFFF' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SegmentedControl({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((option) => (
        <TouchableOpacity key={option.value} onPress={() => onChange(option.value)} style={[styles.segment, value === option.value && styles.segmentActive]} accessibilityRole="button" accessibilityState={{ selected: value === option.value }}>
          <Text style={[styles.segmentText, value === option.value && styles.segmentTextActive]}>{option.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function FilterDropdown({ label, value, options, onChange, buttonStyle, textStyle, activeButtonStyle, activeTextStyle, iconColor, activeIconColor }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <TouchableOpacity style={[styles.filter, buttonStyle, value != null && activeButtonStyle]} onPress={() => setVisible(true)} accessibilityRole="button">
        <Text numberOfLines={1} style={[styles.filterText, textStyle, value != null && activeTextStyle]}>{value || label}</Text>
        <Ionicons name="chevron-down" size={14} color={value != null && activeIconColor ? activeIconColor : iconColor || theme.text} />
      </TouchableOpacity>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setVisible(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{label}</Text>
            {options.map((option) => (
              <TouchableOpacity key={option} style={styles.modalOption} onPress={() => { onChange(option); setVisible(false); }}>
                <Text style={[styles.modalOptionText, value === option && { color: theme.primary, fontWeight: '800' }]}>{option}</Text>
                {value === option ? <Ionicons name="checkmark" size={18} color={theme.primary} /> : null}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export function ServiceCard({ label, icon, color = theme.primary, onPress, iconFamily = 'ionicons', iconSize = 23 }) {
  const Icon = iconFamily === 'material-community' ? MaterialCommunityIcons : Ionicons;
  return (
    <TouchableOpacity style={styles.serviceCard} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <View style={[styles.serviceIcon, iconSize > 30 && styles.serviceIconLarge, { backgroundColor: `${color}14` }]}><Icon name={icon} size={iconSize} color={color} /></View>
      <Text style={styles.serviceLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function StatusBadge({ status }) {
  const positive = status === 'confirmed' || status === 'completed';
  return (
    <View style={[styles.badge, { backgroundColor: positive ? '#DCFCE7' : '#FEE2E2' }]}>
      <Text style={[styles.badgeText, { color: positive ? theme.success : theme.danger }]}>{status}</Text>
    </View>
  );
}

export function EmptyState({ icon = 'file-tray-outline', title, message }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Ionicons name={icon} size={30} color={theme.primary} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonOuter: { marginVertical: 6 },
  btn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, overflow: 'hidden' },
  btnOutline: { borderWidth: 1.2, borderColor: theme.primary, backgroundColor: '#FFFFFF' },
  btnDangerOutline: { borderColor: theme.danger },
  btnContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 15, fontWeight: '700' },
  inputWrap: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '700', color: theme.text, marginBottom: 7 },
  inputBox: { minHeight: 50, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.border, borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  inputError: { borderColor: theme.danger },
  input: { flex: 1, minHeight: 48, fontSize: 15, color: theme.text, paddingVertical: 10 },
  error: { color: theme.danger, fontSize: 12, marginTop: 5 },
  search: { height: 50, borderRadius: 25, borderWidth: 1, borderColor: theme.border, backgroundColor: '#FFFFFF', alignItems: 'center', flexDirection: 'row', paddingHorizontal: 14 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: theme.text },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: theme.primary, marginRight: 8, marginBottom: 8, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: theme.primary },
  chipText: { color: theme.primary, fontWeight: '700', fontSize: 13 },
  segmented: { minHeight: 38, flexDirection: 'row', borderRadius: 22, padding: 3, backgroundColor: '#E8F0F2' },
  segment: { flex: 1, borderRadius: 19, minHeight: 34, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 },
  segmentActive: { backgroundColor: theme.primary },
  segmentText: { color: theme.muted, fontSize: 12, fontWeight: '700' },
  segmentTextActive: { color: '#FFFFFF' },
  filter: { height: 38, minHeight: 38, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexGrow: 0, flexShrink: 0, alignSelf: 'flex-start', marginRight: 0 },
  filterText: { color: '#0F172A', fontSize: 13, marginRight: 5, fontWeight: '500' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.28)', justifyContent: 'center', padding: 30 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, maxHeight: '80%' },
  modalTitle: { color: theme.navy, fontWeight: '800', fontSize: 17, marginBottom: 8 },
  modalOption: { minHeight: 46, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalOptionText: { color: theme.text, fontSize: 14 },
  serviceCard: { flex: 1, minHeight: 78, backgroundColor: '#FFFFFF', borderRadius: 13, borderWidth: 1, borderColor: '#E6EEF1', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, margin: 4, shadowColor: '#0F172A', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  serviceIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  serviceIconLarge: { width: 44, height: 44, borderRadius: 22 },
  serviceLabel: { textAlign: 'center', color: theme.text, fontSize: 9, fontWeight: '700', marginTop: 4 },
  card: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.border, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontSize: 11, fontWeight: '800', textTransform: 'capitalize' },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 28 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.lightTeal, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: theme.text, textAlign: 'center' },
  emptyMessage: { marginTop: 6, color: theme.muted, textAlign: 'center', lineHeight: 20 },
});
