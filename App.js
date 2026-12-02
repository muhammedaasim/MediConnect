import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation';
import { initLocalDb } from './src/services/localDb';
import { Button, EmptyState, theme } from './src/components/UI';

export default function App() {
  const [databaseError, setDatabaseError] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const initializeDatabase = useCallback(async () => {
    try {
      setRetrying(true);
      setDatabaseError(false);
      await initLocalDb();
    } catch (error) {
      setDatabaseError(true);
    } finally {
      setRetrying(false);
    }
  }, []);

  useEffect(() => {
    initializeDatabase();
  }, [initializeDatabase]);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        {databaseError ? (
          <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.bg }}>
            <EmptyState title="Local data could not be initialized" message="Check device storage and retry to continue." />
            <Button title="Retry" onPress={initializeDatabase} loading={retrying} style={{ marginHorizontal: 24 }} />
          </View>
        ) : <RootNavigator />}
      </AuthProvider>
    </SafeAreaProvider>
  );
}
