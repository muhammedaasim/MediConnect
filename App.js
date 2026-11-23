import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation';
import { initLocalDb } from './src/services/localDb';
import { requestNotificationPermission } from './src/services/notifications';

export default function App() {
  useEffect(() => {
    initLocalDb();
    requestNotificationPermission();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}
