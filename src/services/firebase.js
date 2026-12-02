import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDxcqGd1gD9VncyR6JoDIERwGRPotwb6eA",
  authDomain: "icbt-demo-bc10f.firebaseapp.com",
  projectId: "icbt-demo-bc10f",
  storageBucket: "icbt-demo-bc10f.firebasestorage.app",
  messagingSenderId: "740498938961",
  appId: "1:740498938961:web:fb70aa198d6cc27afa2c70",
  measurementId: "G-67LXRW6N0B"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const db = getFirestore(app);
