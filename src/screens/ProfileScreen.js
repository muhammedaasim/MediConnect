import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { theme } from '../components/UI';

export default function ProfileScreen({ navigation }) {
  const { user, profile, profileError, logout } = useAuth();

  const confirmLogout = () => Alert.alert('Log out', 'Are you sure you want to log out?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Log Out',
      style: 'destructive',
      onPress: async () => {
        try {
          await logout();
        } catch (error) {
          Alert.alert('Unable to log out', 'Please try again.');
        }
      },
    },
  ]);

  const menu = [
    { icon: 'person-outline', title: 'Edit Profile', onPress: () => navigation.navigate('EditProfile') },
    { icon: 'location-outline', title: 'Manage Address', onPress: () => Alert.alert('Manage Address', 'Address management is not part of the current patient data model.') },
    { icon: 'lock-closed-outline', title: 'Change Password', onPress: () => navigation.navigate('ChangePassword') },
    { icon: 'settings-outline', title: 'App Settings', onPress: () => navigation.navigate('AppSettings') },
    { icon: 'log-out-outline', title: 'Log Out', danger: true, onPress: confirmLogout },
  ];

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.profile}>
        <View style={styles.avatar}><Ionicons name="person" size={38} color="#FFFFFF" /></View>
        <TouchableOpacity style={styles.editAvatar} onPress={() => navigation.navigate('EditProfile')} accessibilityLabel="Edit profile">
          <Ionicons name="pencil" size={14} color={theme.navy} />
        </TouchableOpacity>
        <Text style={styles.name}>{profile?.name || 'Patient'}</Text>
        <Text style={styles.contact}>{user?.email || ''}</Text>
        {profile?.phone ? <Text style={styles.contact}>{profile.phone}</Text> : null}
      </View>
      {profileError ? <Text style={styles.error}>{profileError}</Text> : null}
      <View style={styles.menu}>
        {menu.map((item, index) => (
          <TouchableOpacity key={item.title} onPress={item.onPress} accessibilityRole="button" style={[styles.row, index < menu.length - 1 && styles.divider]}>
            <Ionicons name={item.icon} size={19} color={item.danger ? theme.danger : theme.primary} />
            <Text style={[styles.rowTitle, item.danger && styles.danger]}>{item.title}</Text>
            {item.danger ? null : <Ionicons name="chevron-forward" size={17} color={theme.muted} />}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: theme.bg, paddingBottom: 24 },
  profile: { alignItems: 'center', backgroundColor: '#FFFFFF', paddingTop: 24, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: theme.border },
  avatar: { width: 82, height: 82, borderRadius: 41, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' },
  editAvatar: { position: 'absolute', top: 76, left: '56%', width: 27, height: 27, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  name: { color: theme.navy, fontSize: 17, fontWeight: '900', marginTop: 10 },
  contact: { color: theme.muted, fontSize: 11, marginTop: 3 },
  error: { color: theme.danger, padding: 12, textAlign: 'center' },
  menu: { marginHorizontal: 16, marginTop: 18, paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderRadius: 15, borderWidth: 1, borderColor: theme.border },
  row: { minHeight: 50, flexDirection: 'row', alignItems: 'center' },
  divider: { borderBottomWidth: 1, borderBottomColor: theme.border },
  rowTitle: { flex: 1, color: theme.text, fontSize: 13, fontWeight: '700', marginLeft: 11 },
  danger: { color: theme.danger },
});
