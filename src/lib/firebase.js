const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Object.values(config).every(Boolean);

let appPromise;

async function getFirebaseApp() {
  if (!firebaseConfigured) throw new Error("Firebase is not configured.");
  if (!appPromise) {
    appPromise = import("firebase/app").then(({ getApp, getApps, initializeApp }) =>
      getApps().length ? getApp() : initializeApp(config));
  }
  return appPromise;
}

export async function getAuthClient() {
  const [firebaseApp, authModule] = await Promise.all([getFirebaseApp(), import("firebase/auth")]);
  return authModule.getAuth(firebaseApp);
}

export async function getFirestoreClient() {
  const [firebaseApp, firestoreModule] = await Promise.all([getFirebaseApp(), import("firebase/firestore")]);
  return firestoreModule.getFirestore(firebaseApp);
}
