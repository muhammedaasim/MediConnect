import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { pausePatientReminders, reconcilePatientReminders } from '../services/reminders';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const profileRequest = useRef(0);
  const registrationInProgress = useRef(false);
  const previousPatientId = useRef(null);
  const accountNotificationTask = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, (u) => {
      const requestId = ++profileRequest.current;
      const previousUid = previousPatientId.current;
      const currentUid = u?.uid || null;
      previousPatientId.current = currentUid;
      if (previousUid !== currentUid) {
        accountNotificationTask.current = accountNotificationTask.current
          .then(async () => {
            if (previousUid) await pausePatientReminders(previousUid);
            if (currentUid) await reconcilePatientReminders(currentUid);
          })
          .catch((error) => console.warn('Notification account reconciliation failed.', error));
      }
      setUser(u);
      setProfile(null);
      setProfileError(null);
      if (registrationInProgress.current) return;

      setLoading(false);
      if (!u) return;

      getDoc(doc(db, 'users', u.uid))
        .then((snap) => {
          if (!active || requestId !== profileRequest.current) return;
          if (snap.exists()) {
            setProfile(snap.data());
          } else {
            setProfileError('Your account profile is not available. Contact support for help.');
          }
        })
        .catch(() => {
          if (!active || requestId !== profileRequest.current) return;
          setProfileError('Could not load your profile. Check your connection and try again.');
        });
    });
    return () => {
      active = false;
      profileRequest.current += 1;
      unsub();
    };
  }, []);

  const register = async ({ name, email, phone, password }) => {
    registrationInProgress.current = true;
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const data = { name: name.trim(), email: email.trim(), phone: phone.trim(), medicalHistory: '', createdAt: serverTimestamp() };
      try {
        await setDoc(doc(db, 'users', cred.user.uid), data);
      } catch {
        try {
          await signOut(auth);
        } catch {
          const error = new Error('The account was created, but its profile could not be saved or signed out. Please restart the app and contact support.');
          error.code = 'auth/profile-save-and-signout-failed';
          setProfileError('Your account profile could not be saved. Sign out and contact support before continuing.');
          throw error;
        }
        const error = new Error('Your account was created, but its patient profile could not be saved. Please try again or contact support.');
        error.code = 'auth/profile-save-failed';
        throw error;
      }
      setUser(cred.user);
      setProfile(data);
      setProfileError(null);
      return cred;
    } finally {
      registrationInProgress.current = false;
      setLoading(false);
    }
  };

  const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
  const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());
  const logout = async () => {
    const patientId = auth.currentUser?.uid;
    if (patientId) {
      await accountNotificationTask.current;
      await pausePatientReminders(patientId);
    }
    previousPatientId.current = null;
    await signOut(auth);
  };

  const updateProfile = async (changes) => {
    await setDoc(doc(db, 'users', user.uid), changes, { merge: true });
    setProfile((p) => ({ ...(p || {}), ...changes }));
    setProfileError(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, profileError, loading, register, login, resetPassword, logout, updateProfile }}>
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
    case 'auth/invalid-email': return 'Enter a valid email address.';
    case 'auth/user-disabled': return 'This account has been disabled. Contact support.';
    case 'auth/requires-recent-login': return 'For your security, sign out and sign in again before changing your password.';
    case 'auth/weak-password': return 'Choose a stronger password with at least 8 characters.';
    case 'auth/profile-save-failed': return 'Your account was created, but its profile could not be saved. Please try again or contact support.';
    case 'auth/profile-save-and-signout-failed': return 'Your account was created, but its profile could not be saved. Please restart the app and contact support.';
    case 'permission-denied': return 'Your patient profile could not be saved. Check Firebase authorization and try again.';
    default: return 'Something went wrong. Please try again.';
  }
}
