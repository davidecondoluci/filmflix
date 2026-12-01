import PropTypes from "prop-types";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../utils/firebaseClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => auth.currentUser);
  const [loading, setLoading] = useState(true);
  // incrementato quando il profilo cambia "in place" (es. displayName)
  const [profileVersion, setProfileVersion] = useState(0);

  // Firebase è la fonte di verità della sessione (persistita in IndexedDB).
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo(() => {
    const login = (email, password) =>
      signInWithEmailAndPassword(auth, email.trim(), password);

    const register = async ({ name, email, password }) => {
      const { user: newUser } = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const displayName = name.trim();
      if (displayName) {
        await updateProfile(newUser, { displayName });
        setProfileVersion((v) => v + 1);
      }
      try {
        await setDoc(doc(db, "users", newUser.uid), {
          displayName,
          email: newUser.email,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn("Could not create user profile:", error);
      }
      return newUser;
    };

    const logout = () => signOut(auth);

    const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

    return {
      user,
      loading,
      profileVersion,
      login,
      register,
      logout,
      resetPassword,
    };
  }, [user, loading, profileVersion]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
};
