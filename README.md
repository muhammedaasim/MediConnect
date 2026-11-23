# MediConnect (CSE5201 WRIT1) - instructor reference build

React Native (Expo) + Firebase Auth + Cloud Firestore + SQLite (expo-sqlite) + local notifications.
Matches the "MediConnect 4-Hour Live Build Guide".

## Run it
1. `npm install`
2. Open `src/services/firebase.js` and paste your Firebase web config
   (Firebase Console > Project settings > Your apps > Web app).
3. In Firebase: enable Authentication > Email/Password and create a Firestore database.
4. Seed the doctors ONCE (see Block 4 of the guide): temporarily allow writes, press a button that calls
   `seedDoctors()` from `src/services/seed.js`, then apply the final Firestore rules from the guide.
5. `npx expo start`, then scan the QR code with Expo Go.

## Notes
- Bundles for Android with `npx expo export --platform android` (checked). Not yet run on a device:
  rehearse before teaching.
- Phone-number login is not included (needs a native build); email login is used.
- Hospital pages, check-up packages and lab-test booking are left as student extensions.
- Package versions are pinned to Expo SDK 58. If you upgrade the SDK, run `npx expo install --fix`.
