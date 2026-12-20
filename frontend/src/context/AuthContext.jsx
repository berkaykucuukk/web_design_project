import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase";
import api from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingNameRef = useRef(null);

  // Sync Firebase user with PostgreSQL database
  const syncWithBackend = async (user, customFullName = null) => {
    try {
      const token = await user.getIdToken();
      const fullName =
        customFullName ||
        pendingNameRef.current ||
        user.displayName ||
        user.email.split("@")[0];

      const response = await api.post(
        "/users/sync",
        {
          email: user.email,
          fullName: fullName,
          firebaseUid: user.uid,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setDbUser(response.data);
      pendingNameRef.current = null;
    } catch (error) {
      console.error("User sync failed:", error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncWithBackend(user);
      } else {
        setDbUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    await syncWithBackend(result.user);
  };

  const register = async (email, password, fullName) => {
    pendingNameRef.current = fullName;
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: fullName });
    await syncWithBackend(result.user, fullName);
  };

  const logout = async () => {
    await signOut(auth);
    setDbUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        isAdmin: dbUser?.role?.toUpperCase() === "ADMIN",
        loading,
        login,
        register,
        logout,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}