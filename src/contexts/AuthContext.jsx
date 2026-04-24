import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, provider, db } from '../firebase';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserProfile({ uid: user.uid, ...userDoc.data() });
            setIsNewUser(false);
          } else {
            setIsNewUser(true);
            setUserProfile(null);
          }
        } catch (err) {
          console.warn('Firestore fetch failed, using demo mode:', err.message);
          setIsNewUser(true);
          setUserProfile(null);
        }
      } else {
        const demoProfile = localStorage.getItem('demoProfile');
        if (demoProfile) {
          setUserProfile(JSON.parse(demoProfile));
          setIsNewUser(false);
        } else {
          setUserProfile(null);
          setIsNewUser(false);
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      console.error('Sign-in error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
    setIsNewUser(false);
  };

  const saveUserProfile = async (uid, profileData) => {
    if (!currentUser) {
      // Demo mode: save locally immediately, avoid hanging setDoc
      const fullProfile = { uid, ...profileData };
      setUserProfile(fullProfile);
      localStorage.setItem('demoProfile', JSON.stringify(fullProfile));
      setIsNewUser(false);
      return;
    }

    try {
      await setDoc(doc(db, 'users', uid), {
        ...profileData,
        uid,
        createdAt: new Date(),
      });
      setUserProfile({ uid, ...profileData });
      setIsNewUser(false);
    } catch (err) {
      console.warn('Profile save failed:', err.message);
      // Demo mode fallback
      const fullProfile = { uid, ...profileData };
      setUserProfile(fullProfile);
      localStorage.setItem('demoProfile', JSON.stringify(fullProfile));
      setIsNewUser(false);
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    isNewUser,
    signInWithGoogle,
    signOut,
    saveUserProfile,
    setUserProfile,
    setIsNewUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
