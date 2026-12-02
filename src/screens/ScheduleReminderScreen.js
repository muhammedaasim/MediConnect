import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Button, FilterDropdown, Input, theme } from '../components/UI';
import DateSelector, { dateKey } from '../components/DateSelector';
import { getReminderRecord } from '../services/localDb';
import { savePatientReminder } from '../services/reminders';

const CATEGORIES = [
  'Doctor Appointment',
  'Medication',
  'Lab Test',
  'Health Check-up',
  'Vaccination',
  'Custom Reminder',
];
const FREQUENCIES = ['Once', 'Daily', 'Weekly', 'Monthly'];
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);
const pad = (value) => String(value).padStart(2, '0');
const timeValue = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

function getDefaultSchedule() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 5, 0, 0);
  return { date: dateKey(date), time: timeValue(date) };
}

function parseDateKey(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null;
  return parsed;
}

function parseTime(value) {
  const match = String(value || '').trim().match(/^(\d{1,2}):([0-5]\d)(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = match[3].toUpperCase() === 'AM'
      ? (hour === 12 ? 0 : hour)
      : (hour === 12 ? 12 : hour + 12);
  } else if (hour > 23) {
    return null;
  }
  return { hour, minute };
}

function combineLocalDateTime(dateValue, timeValueInput) {
  const date = parseDateKey(dateValue);
  const time = parseTime(timeValueInput);
  if (!date || !time) return null;
  const combined = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.hour,
    time.minute,
    0,
    0
  );
  if (
    combined.getFullYear() !== date.getFullYear()
    || combined.getMonth() !== date.getMonth()
    || combined.getDate() !== date.getDate()
    || combined.getHours() !== time.hour
    || combined.getMinutes() !== time.minute
  ) return null;
  return combined;
}

function nextMonthlyDate(date, dayOfMonth = date.getDate()) {
  const next = new Date(date.getFullYear(), date.getMonth() + 1, 1, date.getHours(), date.getMinutes());
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(dayOfMonth, lastDay));
  return next;
}

function nextFutureOccurrence(date, frequency, now = new Date()) {
  if (!date || Number.isNaN(date.getTime())) return null;
  let next = new Date(date);
  const monthlyDay = next.getDate();
  for (let attempts = 0; next <= now && attempts < 5000; attempts += 1) {
    if (frequency === 'Daily') next.setDate(next.getDate() + 1);
    else if (frequency === 'Weekly') next.setDate(next.getDate() + 7);
    else if (frequency === 'Monthly') next = nextMonthlyDate(next, monthlyDay);
    else return null;
  }
  return next > now ? next : null;
}

function timeLabel(value) {
  const time = parseTime(value);
  if (!time) return 'Choose a time';
  const period = time.hour >= 12 ? 'PM' : 'AM';
  return `${time.hour % 12 || 12}:${pad(time.minute)} ${period}`;
}

function hourLabel(hour) {
  return `${hour % 12 || 12} ${hour >= 12 ? 'PM' : 'AM'}`;
}

function TimePicker({ value, onChange, error, futureError, onClearError }) {
  const [visible, setVisible] = useState(false);
  const initialTime = parseTime(value) || { hour: 0, minute: 0 };
  const [draftHour, setDraftHour] = useState(initialTime.hour);
  const [draftMinute, setDraftMinute] = useState(initialTime.minute);

  const open = () => {
    const current = parseTime(value) || { hour: 0, minute: 0 };
    setDraftHour(current.hour);
    setDraftMinute(current.minute);
    setVisible(true);
  };

  const selectTime = () => {
    onChange(`${pad(draftHour)}:${pad(draftMinute)}`);
    onClearError();
    setVisible(false);
  };

  return (
    <>
      <Text style={styles.label}>Reminder time</Text>
      <TouchableOpacity
        style={[styles.selector, error && styles.selectorError]}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Reminder time, ${timeLabel(value)}`}
      >
        <Ionicons name="time-outline" size={19} color={theme.primary} />
        <Text style={styles.selectorText}>{timeLabel(value)}</Text>
        <Ionicons name="chevron-down" size={18} color={theme.muted} />
      </TouchableOpacity>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
      {futureError ? <Text style={styles.fieldError}>{futureError}</Text> : null}
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.timeModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose reminder time</Text>
              <TouchableOpacity onPress={() => setVisible(false)} accessibilityLabel="Close time picker">
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>
            <View style={styles.pickerColumns}>
              <View style={styles.pickerColumn}>
                <Text style={styles.columnTitle}>Hour</Text>
                <ScrollView nestedScrollEnabled>
                  {HOURS.map((hour) => (
                    <TouchableOpacity
                      key={hour}
                      style={[styles.timeOption, draftHour === hour && styles.timeOptionSelected]}
                      onPress={() => setDraftHour(hour)}
                    >
                      <Text style={[styles.timeOptionText, draftHour === hour && styles.timeOptionTextSelected]}>
                        {hourLabel(hour)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.pickerColumn}>
                <Text style={styles.columnTitle}>Minute</Text>
                <ScrollView nestedScrollEnabled>
                  {MINUTES.map((minute) => (
                    <TouchableOpacity
                      key={minute}
                      style={[styles.timeOption, draftMinute === minute && styles.timeOptionSelected]}
                      onPress={() => setDraftMinute(minute)}
                    >
                      <Text style={[styles.timeOptionText, draftMinute === minute && styles.timeOptionTextSelected]}>
                        {pad(minute)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <Button title={`Set ${timeLabel(`${pad(draftHour)}:${pad(draftMinute)}`)}`} onPress={selectTime} />
          </View>
        </View>
      </Modal>
    </>
  );
}

export default function ScheduleReminderScreen({ route, navigation }) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const reminderId = route.params?.reminderId;
  const defaultSchedule = useMemo(getDefaultSchedule, []);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Custom Reminder');
  const [frequency, setFrequency] = useState('Once');
  const [selectedDate, setSelectedDate] = useState(defaultSchedule.date);
  const [selectedTime, setSelectedTime] = useState(defaultSchedule.time);
  const [endDate, setEndDate] = useState('');
  const [hasEndDate, setHasEndDate] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [loading, setLoading] = useState(Boolean(reminderId));
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const availableDates = useMemo(() => {
    const first = new Date();
    first.setHours(12, 0, 0, 0);
    return Array.from({ length: 370 }, (_, index) => {
      const value = new Date(first);
      value.setDate(value.getDate() + index);
      return value;
    });
  }, []);

  useEffect(() => {
    let active = true;
    if (!reminderId) return undefined;
    getReminderRecord(user.uid, reminderId)
      .then((reminder) => {
        if (!active) return;
        if (!reminder || reminder.status === 'cancelled') {
          setLoadError('This reminder is no longer available.');
          return;
        }
        const scheduled = new Date(reminder.scheduledAt);
        setTitle(reminder.title);
        setDescription(reminder.description || '');
        setSelectedCategory(reminder.category);
        setFrequency(reminder.frequency);
        setSelectedDate(dateKey(scheduled));
        setSelectedTime(timeValue(scheduled));
        setEnabled(reminder.enabled);
        if (reminder.endAt) {
          setHasEndDate(true);
          setEndDate(dateKey(new Date(reminder.endAt)));
        }
      })
      .catch(() => {
        if (active) setLoadError('Reminder details could not be loaded. Please return and try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [reminderId, user.uid]);

  const clearFieldError = (name) => {
    setFieldErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = async () => {
    if (submitting.current || busy) return;
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const selectedDateValue = parseDateKey(selectedDate);
    const selectedTimeValue = parseTime(selectedTime);
    const selectedDateTime = combineLocalDateTime(selectedDate, selectedTime);
    const validationTime = new Date();
    const nextErrors = {
      title: cleanTitle ? '' : 'Please enter a reminder title.',
      category: CATEGORIES.includes(selectedCategory) ? '' : 'Please select a reminder category.',
      date: selectedDateValue ? '' : 'Please select a valid date.',
      time: selectedTimeValue ? '' : 'Please select a valid time.',
      future: '',
      endDate: '',
      details: '',
    };
    if (selectedDateValue && selectedTimeValue && !selectedDateTime) {
      nextErrors.time = 'Please select a valid time.';
    }

    if (cleanTitle.length > 100) nextErrors.title = 'Reminder title must be 100 characters or fewer.';
    if (cleanDescription.length > 500) nextErrors.details = 'Description must be 500 characters or fewer.';
    if (!FREQUENCIES.includes(frequency)) nextErrors.details = 'Please select a valid repeat frequency.';

    let scheduledDate = selectedDateTime;
    if (selectedDateTime && selectedDateTime <= validationTime) {
      if (frequency === 'Once') {
        nextErrors.future = 'Please select a future reminder time.';
      } else {
        scheduledDate = nextFutureOccurrence(selectedDateTime, frequency, validationTime);
        if (!scheduledDate) nextErrors.future = 'Please select a future reminder time.';
      }
    }

    let endAt = null;
    if (hasEndDate) {
      const validEndDate = parseDateKey(endDate);
      if (!validEndDate) {
        nextErrors.endDate = 'Please select a valid end date.';
      } else {
        validEndDate.setHours(23, 59, 59, 999);
        endAt = validEndDate.getTime();
        if (scheduledDate && endAt < scheduledDate.getTime()) {
          nextErrors.endDate = 'The end date must be on or after the next reminder.';
        }
      }
    }

    setFieldErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    if (!scheduledDate || Number.isNaN(scheduledDate.getTime())) {
      setFieldErrors((current) => ({ ...current, time: 'Please select a valid time.' }));
      return;
    }

    submitting.current = true;
    setBusy(true);
    try {
      const scheduledDateKey = dateKey(scheduledDate);
      const scheduledTimeValue = timeValue(scheduledDate);
      setSelectedDate(scheduledDateKey);
      setSelectedTime(scheduledTimeValue);
      const saved = await savePatientReminder(user.uid, {
        title: cleanTitle,
        description: cleanDescription,
        category: selectedCategory,
        scheduledAt: scheduledDate.getTime(),
        frequency,
        enabled,
        endAt,
        medicationName: selectedCategory === 'Medication' ? cleanTitle : null,
      }, reminderId);

      if (saved.enabled && saved.status === 'permission-denied') {
        Alert.alert(
          'Notifications unavailable',
          'Your reminder was saved, but notification permission is not enabled. Allow notifications in device settings to receive it.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else if (saved.enabled && saved.notificationIds.length > 0) {
        Alert.alert(
          'Reminder Scheduled Successfully',
          'Your reminder was saved and scheduled.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert(
          'Reminder Saved',
          'Your reminder was saved with notifications disabled.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (saveError) {
      Alert.alert('Scheduling failed', saveError.message || 'The reminder could not be saved or scheduled. Please try again.');
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  };

  if (loading) {
    return <View style={styles.center}><Text style={styles.help}>Loading reminder…</Text></View>;
  }

  const bottomPadding = Math.max(insets.bottom, 12) + 24;
  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
        keyboardShouldPersistTaps="handled"
      >
        {loadError ? <Text style={styles.loadError}>{loadError}</Text> : null}
        <Input
          label={selectedCategory === 'Medication' ? 'Medication name' : 'Reminder title'}
          value={title}
          onChangeText={(value) => { setTitle(value); clearFieldError('title'); }}
          placeholder={selectedCategory === 'Medication' ? 'Medication name' : 'e.g. Annual health check-up'}
          maxLength={100}
          error={fieldErrors.title}
          editable={!busy}
        />
        <Input
          label="Description (optional)"
          value={description}
          onChangeText={(value) => { setDescription(value); clearFieldError('details'); }}
          placeholder="Add a note for this reminder"
          multiline
          maxLength={500}
          style={styles.descriptionInput}
          editable={!busy}
        />
        {fieldErrors.details ? <Text style={styles.fieldError}>{fieldErrors.details}</Text> : null}
        <View style={styles.field}>
          <Text style={styles.label}>Reminder category</Text>
          <FilterDropdown
            label="Choose category"
            value={selectedCategory || null}
            options={CATEGORIES}
            onChange={(value) => { setSelectedCategory(value); clearFieldError('category'); }}
            buttonStyle={[styles.dropdown, fieldErrors.category && styles.dropdownError]}
          />
          {fieldErrors.category ? <Text style={styles.fieldError}>{fieldErrors.category}</Text> : null}
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>{selectedCategory === 'Medication' ? 'Start date' : 'Scheduled date'}</Text>
          <DateSelector
            availableDates={availableDates}
            value={selectedDate}
            onChange={(value) => { setSelectedDate(value); clearFieldError('date'); clearFieldError('future'); }}
          />
          {fieldErrors.date ? <Text style={styles.fieldError}>{fieldErrors.date}</Text> : null}
        </View>
        <View style={styles.field}>
          <TimePicker
            value={selectedTime}
            error={fieldErrors.time}
            futureError={fieldErrors.future}
            onChange={(value) => { setSelectedTime(value); clearFieldError('time'); clearFieldError('future'); }}
            onClearError={() => { clearFieldError('time'); clearFieldError('future'); }}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Repeat frequency</Text>
          <FilterDropdown
            label="Choose frequency"
            value={frequency}
            options={FREQUENCIES}
            onChange={(value) => { setFrequency(value); clearFieldError('future'); clearFieldError('details'); }}
            buttonStyle={styles.dropdown}
          />
        </View>
        {selectedCategory === 'Medication' ? (
          <View style={styles.endDateToggle}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Optional end date</Text>
              <Text style={styles.help}>Stop repeating this reminder after the selected date.</Text>
            </View>
            <Switch
              value={hasEndDate}
              onValueChange={(value) => {
                setHasEndDate(value);
                if (value && !endDate) setEndDate(selectedDate);
                clearFieldError('endDate');
              }}
              trackColor={{ true: theme.primary }}
              disabled={busy}
            />
          </View>
        ) : null}
        {selectedCategory === 'Medication' && hasEndDate ? (
          <View style={styles.field}>
            <Text style={styles.label}>End date</Text>
            <DateSelector
              availableDates={availableDates}
              value={endDate || selectedDate}
              onChange={(value) => { setEndDate(value); clearFieldError('endDate'); }}
            />
            {fieldErrors.endDate ? <Text style={styles.fieldError}>{fieldErrors.endDate}</Text> : null}
          </View>
        ) : null}
        <View style={styles.endDateToggle}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Enable reminder</Text>
            <Text style={styles.help}>You can pause or resume this reminder later.</Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            trackColor={{ true: theme.primary }}
            disabled={busy}
          />
        </View>
        <Button
          title={reminderId ? 'Save Changes' : 'Schedule Notification'}
          icon="notifications-outline"
          onPress={submit}
          loading={busy}
          disabled={busy || Boolean(loadError)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 16 },
  field: { marginBottom: 14 },
  label: { color: theme.text, fontSize: 14, fontWeight: '700', marginBottom: 7 },
  dropdown: { width: '100%', alignSelf: 'stretch', justifyContent: 'space-between', marginBottom: 0 },
  dropdownError: { borderColor: theme.danger },
  selector: { minHeight: 50, borderWidth: 1, borderColor: theme.border, borderRadius: 12, backgroundColor: '#FFFFFF', paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center' },
  selectorError: { borderColor: theme.danger },
  selectorText: { flex: 1, color: theme.text, marginHorizontal: 10, fontSize: 14, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.35)', justifyContent: 'center', padding: 26 },
  timeModal: { maxHeight: '80%', borderRadius: 16, padding: 16, backgroundColor: '#FFFFFF' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10 },
  modalTitle: { color: theme.text, fontSize: 16, fontWeight: '800' },
  pickerColumns: { flexDirection: 'row', height: 300, marginBottom: 8 },
  pickerColumn: { flex: 1, marginHorizontal: 4 },
  columnTitle: { textAlign: 'center', color: theme.muted, fontSize: 12, fontWeight: '700', paddingVertical: 6 },
  timeOption: { height: 42, borderBottomWidth: 1, borderBottomColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  timeOptionSelected: { backgroundColor: '#E8F7F6' },
  timeOptionText: { color: theme.text, fontSize: 14 },
  timeOptionTextSelected: { color: theme.primary, fontWeight: '800' },
  descriptionInput: { minHeight: 84, alignItems: 'flex-start' },
  endDateToggle: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingVertical: 4 },
  help: { color: theme.muted, fontSize: 12, lineHeight: 18 },
  fieldError: { color: theme.danger, fontSize: 12, marginTop: 5 },
  loadError: { color: theme.danger, padding: 12, marginBottom: 10, borderRadius: 10, backgroundColor: '#FEE2E2' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg },
});
