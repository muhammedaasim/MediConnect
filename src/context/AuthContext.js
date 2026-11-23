import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const snap = await getDoc(doc(db, 'users', u.uid));
        setProfile(snap.exists() ? snap.data() : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const register = async ({ name, email, phone, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const data = { name: name.trim(), email: email.trim(), phone: phone.trim(), medicalHistory: '', createdAt: serverTimestamp() };
    await setDoc(doc(db, 'users', cred.user.uid), data);
    setProfile(data);
  };

  const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
  const logout = () => signOut(auth);

  const updateProfile = async (changes) => {
    await setDoc(doc(db, 'users', user.uid), changes, { merge: true });
    setProfile((p) => ({ ...p, ...changes }));
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

// Turn Firebase error codes into messages a patient can understand
export function friendlyAuthError(e) {
  switch (e.code) {
    case 'auth/email-already-in-use': return 'That email is already registered.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Incorrect email or password.';
    case 'auth/network-request-failed': return 'No internet connection. Please try again.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait and try again.';
    default: return 'Something went wrong. Please try again.';
  }
}
