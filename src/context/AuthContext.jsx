import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { firebaseConfigured, getAuthClient } from "../lib/firebase.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!firebaseConfigured);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!firebaseConfigured) return undefined;
    let active = true;
    let unsubscribe;
    Promise.all([getAuthClient(), import("firebase/auth")])
      .then(([auth, authModule]) => {
        if (!active) return;
        unsubscribe = authModule.onAuthStateChanged(auth, (nextUser) => {
          setUser(nextUser);
          setReady(true);
        });
      })
      .catch((error) => {
        if (active) {
          setAuthError(`Firebase could not initialize: ${error.message}`);
          setReady(true);
        }
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    authError,
    configured: firebaseConfigured,
    login: async (email, password) => {
      if (!firebaseConfigured) throw new Error("Firebase is not configured. You can continue in guest mode.");
      const [auth, module] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      return module.signInWithEmailAndPassword(auth, email, password);
    },
    register: async (email, password) => {
      if (!firebaseConfigured) throw new Error("Firebase is not configured. You can continue in guest mode.");
      const [auth, module] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      return module.createUserWithEmailAndPassword(auth, email, password);
    },
    logout: async () => {
      if (!firebaseConfigured) return;
      const [auth, module] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      return module.signOut(auth);
    },
  }), [user, ready, authError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
