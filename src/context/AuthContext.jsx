import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, firebaseConfigured } from "../lib/firebase.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!firebaseConfigured);

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setReady(true);
    });
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    configured: firebaseConfigured,
    login: (email, password) => {
      if (!auth) throw new Error("Firebase is not configured. You can continue in guest mode.");
      return signInWithEmailAndPassword(auth, email, password);
    },
    register: (email, password) => {
      if (!auth) throw new Error("Firebase is not configured. You can continue in guest mode.");
      return createUserWithEmailAndPassword(auth, email, password);
    },
    logout: () => auth ? signOut(auth) : Promise.resolve(),
  }), [user, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
