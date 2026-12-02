import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../context/AuthContext';
import { Button, EmptyState, SegmentedControl, theme } from '../components/UI';
import { getNotificationPermission } from '../services/notifications';
import { getPatientAppointment } from '../services/appointments';
import {
  cancelPatientReminder,
  deleteNotificationHistory,
  getNotificationHistory,
  listPatientReminders,
  markNotificationRead,
  reconcilePatientReminders,
  setPatientReminderEnabled,
  saveNotificationHistory,
} from '../services/reminders';

const iconByCategory = {
  'Doctor Appointment': 'medkit-outline',
  Medication: 'medical-outline',
  'Lab Test': 'flask-outline',
  'Health Check-up': 'heart-outline',
  Vaccination: 'shield-checkmark-outline',
  'Custom Reminder': 'notifications-outline',
};
const formatDate = (timestamp) => new Date(timestamp).toLocaleDateString(undefined, {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
});
const formatTime = (timestamp) => new Date(timestamp).toLocaleTimeString(undefined, {
  hour: 'numeric', minute: '2-digit',
});

export default function NotificationsScreen({ navigation }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const [reminders, setReminders] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (showSpinner = true) => {
    if (!user?.uid) return;
    if (showSpinner) setLoading(true);
    try {
      setError('');
      const granted = await getNotificationPermission();
      setPermissionGranted(granted);
      const current = await listPatientReminders(user.uid);
      const currentNotificationIds = new Set(current.flatMap((reminder) => reminder.notificationIds || []));
      const presented = await Notifications.getPresentedNotificationsAsync();
      for (const notification of presented) {
        const content = notification.request.content;
        if (!currentNotificationIds.has(notification.request.identifier)) continue;
        await saveNotificationHistory({
          id: notification.request.identifier,
          patientId: user.uid,
          title: content.title,
          body: content.body,
          category: content.data?.category,
          data: content.data || {},
          receivedAt: Date.now(),
        });
      }
      await reconcilePatientReminders(user.uid);
      const [nextReminders, nextHistory] = await Promise.all([
        listPatientReminders(user.uid),
        getNotificationHistory(user.uid),
      ]);
      setReminders(nextReminders);
      setHistory(nextHistory);
    } catch (loadError) {
      setError('Notifications could not be loaded. Check device permissions and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.uid]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmCancel = (reminder) => Alert.alert(
    'Cancel reminder',
    `Cancel "${reminder.title}"?`,
    [
      { text: 'Keep reminder', style: 'cancel' },
      {
        text: 'Cancel reminder',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelPatientReminder(user.uid, reminder.id);
            await load(false);
            Alert.alert('Reminder cancelled', 'The scheduled reminder was cancelled.');
          } catch (cancelError) {
            Alert.alert('Cancellation failed', cancelError.message || 'The reminder could not be cancelled.');
          }
        },
      },
    ]
  );

  const toggleReminder = async (reminder, enabled) => {
    try {
      await setPatientReminderEnabled(user.uid, reminder.id, enabled);
      await load(false);
    } catch (toggleError) {
      Alert.alert('Reminder update failed', toggleError.message || 'The reminder could not be updated.');
    }
  };

  const editReminder = async (reminder) => {
    if (!reminder.appointmentId) {
      navigation.navigate('ScheduleReminder', { reminderId: reminder.id });
      return;
    }
    try {
      const appointment = await getPatientAppointment(user.uid, reminder.appointmentId);
      navigation.getParent()?.navigate('Bookings', {
        screen: 'AppointmentDetails',
        params: { appointment },
      });
    } catch (editError) {
      Alert.alert('Unable to open appointment', editError.message || 'This appointment could not be loaded.');
    }
  };

  const clearHistory = () => Alert.alert(
    'Delete notification history',
    'Delete all delivered notification history for this account? Scheduled reminders will not be affected.',
    [
      { text: 'Keep history', style: 'cancel' },
      {
        text: 'Delete history',
        style: 'destructive',
        onPress: async () => {
          try {
            await Notifications.dismissAllNotificationsAsync();
            await deleteNotificationHistory(user.uid);
            await load(false);
          } catch (deleteError) {
            Alert.alert('Delete failed', 'Notification history could not be deleted.');
          }
        },
      },
    ]
  );

  const activeReminders = reminders.filter((reminder) => !['cancelled', 'completed'].includes(reminder.status));
  const unreadHistory = history.filter((notification) => !notification.read);
  const rows = tab === 'scheduled'
    ? activeReminders.map((item) => ({ ...item, rowType: 'reminder' }))
    : tab === 'unread'
      ? unreadHistory.map((item) => ({ ...item, rowType: 'history' }))
      : [
        ...activeReminders.map((item) => ({ ...item, rowType: 'reminder' })),
        ...history.map((item) => ({ ...item, rowType: 'history' })),
      ].sort((a, b) => (b.rowType === 'history' ? b.receivedAt : b.scheduledAt) - (a.rowType === 'history' ? a.receivedAt : a.scheduledAt));

  const emptyTitle = tab === 'scheduled' ? 'No scheduled reminders' : tab === 'unread' ? 'No unread notifications' : 'No notifications yet';
  const emptyMessage = tab === 'scheduled'
    ? 'Create a reminder for appointments, medication, or other health events.'
    : 'Delivered notification history will appear here.';

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <SegmentedControl
          options={[
            { label: 'All', value: 'all' },
            { label: `Unread${unreadHistory.length ? ` (${unreadHistory.length})` : ''}`, value: 'unread' },
            { label: 'Scheduled', value: 'scheduled' },
          ]}
          value={tab}
          onChange={setTab}
        />
        <Button
          title="Schedule Reminder"
          icon="add-circle-outline"
          onPress={() => navigation.navigate('ScheduleReminder')}
          style={styles.addButton}
        />
        {!permissionGranted ? (
          <View style={styles.permissionNotice}>
            <Ionicons name="alert-circle-outline" size={18} color={theme.danger} />
            <Text style={styles.noticeText}>Notifications are not enabled. You can still save reminders and enable access in device settings.</Text>
          </View>
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <FlatList
        data={rows}
        keyExtractor={(item) => `${item.rowType}-${item.id}`}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} tintColor={theme.primary} />}
        ListEmptyComponent={loading
          ? <Text style={styles.loading}>Loading notifications…</Text>
          : <EmptyState icon={tab === 'scheduled' ? 'calendar-outline' : 'notifications-outline'} title={error ? 'Notifications unavailable' : emptyTitle} message={error || emptyMessage} />}
        ListFooterComponent={history.length && tab !== 'scheduled' ? (
          <Button title="Delete Notification History" variant="outline" icon="trash-outline" onPress={clearHistory} />
        ) : null}
        renderItem={({ item }) => item.rowType === 'reminder' ? (
          <ReminderCard
            reminder={item}
            onEdit={() => editReminder(item)}
            onCancel={() => confirmCancel(item)}
            onToggle={(value) => toggleReminder(item, value)}
          />
        ) : (
          <HistoryCard
            item={item}
            onPress={async () => {
              await markNotificationRead(user.uid, item.id);
              await load(false);
            }}
          />
        )}
      />
    </View>
  );
}

function ReminderCard({ reminder, onEdit, onCancel, onToggle }) {
  const status = reminder.status === 'permission-denied' ? 'Permission needed' : reminder.enabled ? 'Scheduled' : 'Disabled';
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.iconBox}>
          <Ionicons name={iconByCategory[reminder.category] || 'notifications-outline'} size={21} color={theme.primary} />
        </View>
        <View style={styles.cardCopy}>
          <Text style={styles.title}>{reminder.title}</Text>
          <Text style={styles.description}>{reminder.description || reminder.category}</Text>
        </View>
        <Text style={[styles.status, reminder.status === 'permission-denied' && styles.statusError]}>{status}</Text>
      </View>
      <View style={styles.metaRow}>
        <Meta icon="calendar-outline" value={formatDate(reminder.scheduledAt)} />
        <Meta icon="time-outline" value={formatTime(reminder.scheduledAt)} />
      </View>
      <View style={styles.metaRow}>
        <Meta icon="repeat-outline" value={reminder.frequency} />
        {reminder.category === 'Medication' && reminder.endAt ? <Meta icon="stop-circle-outline" value={`Until ${formatDate(reminder.endAt)}`} /> : null}
      </View>
      <View style={styles.controls}>
        <View style={styles.enableControl}>
          <Text style={styles.enableLabel}>Enabled</Text>
          <Switch value={reminder.enabled} onValueChange={onToggle} trackColor={{ true: theme.primary }} />
        </View>
        <TouchableOpacity style={styles.action} onPress={onEdit} accessibilityRole="button">
          <Ionicons name="create-outline" size={16} color={theme.primary} /><Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.action} onPress={onCancel} accessibilityRole="button">
          <Ionicons name="close-circle-outline" size={16} color={theme.danger} /><Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Meta({ icon, value }) {
  return <View style={styles.meta}><Ionicons name={icon} size={14} color={theme.muted} /><Text style={styles.metaText}>{value}</Text></View>;
}

function HistoryCard({ item, onPress }) {
  return (
    <TouchableOpacity style={[styles.card, !item.read && styles.unreadCard]} onPress={onPress} accessibilityRole="button">
      <View style={styles.cardTop}>
        <View style={styles.iconBox}><Ionicons name={iconByCategory[item.category] || 'notifications-outline'} size={21} color={theme.primary} /></View>
        <View style={styles.cardCopy}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.body}</Text>
          <Text style={styles.historyDate}>{formatDate(item.receivedAt)} · {formatTime(item.receivedAt)}</Text>
        </View>
        {!item.read ? <View style={styles.unreadDot} /> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F4F8FA' },
  header: { padding: 16, paddingBottom: 8 },
  addButton: { marginTop: 10, marginBottom: 3 },
  permissionNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 10, padding: 10, marginTop: 8 },
  noticeText: { flex: 1, color: theme.danger, fontSize: 11, lineHeight: 16, marginLeft: 8 },
  error: { color: theme.danger, fontSize: 12, marginTop: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 22, flexGrow: 1 },
  loading: { color: theme.muted, textAlign: 'center', marginTop: 44 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 15, padding: 13, marginBottom: 10, shadowColor: '#0F172A', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  unreadCard: { borderLeftWidth: 3, borderLeftColor: theme.primary },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  iconBox: { width: 39, height: 39, borderRadius: 12, backgroundColor: '#E8F7F6', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  cardCopy: { flex: 1 },
  title: { color: '#0F172A', fontSize: 13, fontWeight: '800' },
  description: { color: '#64748B', fontSize: 11, lineHeight: 16, marginTop: 3 },
  status: { color: theme.primary, fontSize: 9, fontWeight: '800', marginLeft: 6 },
  statusError: { color: theme.danger },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginTop: 2 },
  metaText: { color: '#64748B', fontSize: 10, marginLeft: 5 },
  controls: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E2E8F0', marginTop: 9, paddingTop: 7 },
  enableControl: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  enableLabel: { color: '#64748B', fontSize: 10, fontWeight: '700', marginRight: 6 },
  action: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6 },
  editText: { color: theme.primary, fontSize: 11, fontWeight: '700', marginLeft: 3 },
  cancelText: { color: theme.danger, fontSize: 11, fontWeight: '700', marginLeft: 3 },
  historyDate: { color: '#64748B', fontSize: 9, marginTop: 5 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.primary, marginLeft: 8, marginTop: 5 },
});
