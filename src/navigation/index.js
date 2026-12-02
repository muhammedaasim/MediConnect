import React, { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { createNavigationContainerRef, getFocusedRouteNameFromRoute, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { doc, getDoc } from 'firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { theme } from '../components/UI';
import { db } from '../services/firebase';
import { getReminderRecord } from '../services/localDb';
import { markNotificationRead, saveNotificationHistory } from '../services/reminders';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DoctorsScreen from '../screens/DoctorsScreen';
import BookingScreen from '../screens/BookingScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import TipsScreen from '../screens/TipsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HomeScreen from '../screens/HomeScreen';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import DoctorDetailsScreen from '../screens/DoctorDetailsScreen';
import BookingConfirmationScreen from '../screens/BookingConfirmationScreen';
import AppointmentDetailsScreen from '../screens/AppointmentDetailsScreen';
import HospitalsScreen from '../screens/HospitalsScreen';
import LabTestsScreen from '../screens/LabTestsScreen';
import HealthPackagesScreen from '../screens/HealthPackagesScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import MedicalHistoryScreen from '../screens/MedicalHistoryScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import HelpSupportScreen from '../screens/HelpSupportScreen';
import AppSettingsScreen from '../screens/AppSettingsScreen';
import ScheduleReminderScreen from '../screens/ScheduleReminderScreen';

const RootStack = createNativeStackNavigator();
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const navigationRef = createNavigationContainerRef();
const tabHiddenRoutes = {
  Home: [],
  Explore: ['DoctorDetails', 'Booking', 'ScheduleReminder'],
  Bookings: ['AppointmentDetails', 'Booking'],
  Profile: ['EditProfile', 'ChangePassword', 'AppSettings'],
};

const headerStyle = {
  headerStyle: { backgroundColor: theme.primary },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  headerTitleAlign: 'center',
  headerShadowVisible: false,
  contentStyle: { backgroundColor: theme.bg },
};

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function ExploreStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="ExploreScreen" component={DoctorsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="DoctorDetails" component={DoctorDetailsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Booking" component={BookingScreen} options={({ route }) => ({ title: route.params?.appointment ? 'Reschedule Appointment' : 'Book Appointment' })} />
      <Stack.Screen name="Hospitals" component={HospitalsScreen} options={{ title: 'Hospitals & Clinics' }} />
      <Stack.Screen name="LabTests" component={LabTestsScreen} options={{ title: 'Lab Tests' }} />
      <Stack.Screen name="HealthPackages" component={HealthPackagesScreen} options={{ title: 'Health Check-up Packages' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <Stack.Screen name="ScheduleReminder" component={ScheduleReminderScreen} options={({ route }) => ({ title: route.params?.reminderId ? 'Edit Reminder' : 'Schedule Reminder' })} />
      <Stack.Screen name="Tips" component={TipsScreen} options={{ title: 'Health Tips & Promotions' }} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} options={{ title: 'Help & Support' }} />
      <Stack.Screen name="MedicalHistory" component={MedicalHistoryScreen} options={{ title: 'Medical History' }} />
    </Stack.Navigator>
  );
}

function BookingsStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="Appointments" component={AppointmentsScreen} options={{ title: 'My Appointments' }} />
      <Stack.Screen name="AppointmentDetails" component={AppointmentDetailsScreen} options={{ title: 'Appointment Details' }} />
      <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Reschedule Appointment' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={headerStyle}>
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} options={{ title: 'My Profile' }} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Change Password' }} />
      <Stack.Screen name="AppSettings" component={AppSettingsScreen} options={{ title: 'App Settings' }} />
    </Stack.Navigator>
  );
}

function Tabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const icons = { Home: 'home-outline', Explore: 'search-outline', Bookings: 'calendar-outline', Profile: 'person-outline' };
        const focusedRoute = getFocusedRouteNameFromRoute(route) || {
          Home: 'HomeScreen',
          Explore: 'ExploreScreen',
          Bookings: 'Appointments',
          Profile: 'ProfileScreen',
        }[route.name];
        const hideTabBar = tabHiddenRoutes[route.name].includes(focusedRoute);
        return {
          ...headerStyle,
          headerShown: false,
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: theme.muted,
          tabBarStyle: {
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, 4),
            height: 58 + insets.bottom,
            borderTopColor: theme.border,
            borderTopWidth: 1,
            backgroundColor: '#FFFFFF',
            display: hideTabBar ? 'none' : 'flex',
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
          tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
          tabBarHideOnKeyboard: true,
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="Explore" component={ExploreStack} options={{ title: 'Explore' }} />
      <Tab.Screen name="Bookings" component={BookingsStack} options={{ title: 'Bookings' }} />
      <Tab.Screen name="Profile" component={ProfileStack} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const [onboardingLoading, setOnboardingLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [navigationReady, setNavigationReady] = useState(false);
  const handledResponse = useRef(null);

  const openNotificationDestination = useCallback(async (response) => {
    if (!user?.uid || !navigationReady || !response) return;
    const request = response.notification.request;
    const data = request.content.data || {};
    const responseKey = `${request.identifier}:${response.actionIdentifier}`;
    if (handledResponse.current === responseKey) return;
    handledResponse.current = responseKey;
    try {
      if (data.patientId && data.patientId !== user.uid) {
        await Notifications.clearLastNotificationResponseAsync();
        return;
      }
      await saveNotificationHistory({
        id: request.identifier,
        patientId: user.uid,
        title: request.content.title,
        body: request.content.body,
        category: data.category,
        data,
        receivedAt: Date.now(),
        read: true,
      });
      await markNotificationRead(user.uid, request.identifier);
      if (data.category === 'Doctor Appointment' && data.appointmentId) {
        const appointment = await getDoc(doc(db, 'appointments', data.appointmentId));
        if (!appointment.exists() || appointment.data().userId !== user.uid) {
          await Notifications.clearLastNotificationResponseAsync();
          return;
        }
        navigationRef.navigate('Tabs', {
          screen: 'Bookings',
          params: {
            screen: 'AppointmentDetails',
            params: { appointment: { id: appointment.id, ...appointment.data() } },
          },
        });
      } else if (data.category === 'Lab Test') {
        navigationRef.navigate('Tabs', { screen: 'Explore', params: { screen: 'LabTests' } });
      } else if (data.category === 'Health Check-up') {
        navigationRef.navigate('Tabs', { screen: 'Explore', params: { screen: 'HealthPackages' } });
      } else if (data.category === 'Medication' && data.reminderId) {
        const reminder = await getReminderRecord(user.uid, data.reminderId);
        if (!reminder || reminder.status === 'cancelled') {
          await Notifications.clearLastNotificationResponseAsync();
          return;
        }
        navigationRef.navigate('Tabs', {
          screen: 'Explore',
          params: { screen: 'ScheduleReminder', params: { reminderId: reminder.id } },
        });
      } else {
        navigationRef.navigate('Tabs', { screen: 'Explore', params: { screen: 'Notifications' } });
      }
      await Notifications.clearLastNotificationResponseAsync();
    } catch (error) {
      handledResponse.current = null;
      console.warn('Could not open notification destination.', error);
    }
  }, [navigationReady, user?.uid]);

  useEffect(() => {
    AsyncStorage.getItem('mediconnect.onboardingComplete')
      .then((value) => setOnboardingComplete(value === 'true'))
      .catch(() => setOnboardingComplete(true))
      .finally(() => setOnboardingLoading(false));
  }, []);

  useEffect(() => {
    if (!user?.uid || !navigationReady) return undefined;
    const received = Notifications.addNotificationReceivedListener(async (notification) => {
      const content = notification.request.content;
      const data = content.data || {};
      if (data.patientId && data.patientId !== user.uid) return;
      try {
        await saveNotificationHistory({
          id: notification.request.identifier,
          patientId: user.uid,
          title: content.title,
          body: content.body,
          category: data.category,
          data,
          receivedAt: Date.now(),
        });
      } catch (error) {
        console.warn('Could not save delivered notification history.', error);
      }
    });
    const response = Notifications.addNotificationResponseReceivedListener(openNotificationDestination);
    Notifications.getLastNotificationResponseAsync()
      .then(openNotificationDestination)
      .catch((error) => console.warn('Could not read the last notification response.', error));
    return () => {
      received.remove();
      response.remove();
    };
  }, [navigationReady, openNotificationDestination, user?.uid]);

  if (loading || onboardingLoading) return <SplashScreen />;

  return (
    <NavigationContainer ref={navigationRef} onReady={() => setNavigationReady(true)}>
      <RootStack.Navigator screenOptions={headerStyle}>
        {user ? (
          <>
            <RootStack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <RootStack.Screen name="BookingConfirmation" component={BookingConfirmationScreen} options={{ title: 'Booking Confirmation' }} />
          </>
        ) : (
          <>
            {!onboardingComplete && <RootStack.Screen name="Onboarding" options={{ headerShown: false }}>{(props) => <OnboardingScreen {...props} onComplete={() => setOnboardingComplete(true)} />}</RootStack.Screen>}
            <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <RootStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
