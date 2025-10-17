import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

interface UserData {
  uid: string;
  name: string;
  email: string;
  username: string;
}

interface AuthContextType {
  currentUser: any;
  userData: UserData | null;
  signup: (name: string, email: string, password: string, username: string) => Promise<void>;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  async function signup(name: string, email: string, password: string, username: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update local user data
      setUserData({
        uid: user.uid,
        name,
        email,
        username
      });

      // Force navigation to dashboard
      window.location.href = '/dashboard';

    } catch (error) {
      throw error;
    }
  }

  async function login(emailOrUsername: string, password: string) {
    try {
      // For now, treat everything as email for simplicity
      // In production, you'd want to implement username lookup
      let email = emailOrUsername;

      // If it doesn't contain @, assume it's a username and try to find email
      if (!emailOrUsername.includes('@')) {
        // For demo purposes, we'll just use the username as email prefix
        // In production, you'd query Firestore for username -> email mapping
        email = emailOrUsername + '@example.com'; // This is just for demo
      }

      await signInWithEmailAndPassword(auth, email, password);
      
      // Force navigation to dashboard
      window.location.href = '/dashboard';
      
    } catch (error) {
      throw error;
    }
  }

  async function loginWithGoogle() {
    try {
      // Configure Google provider settings
      googleProvider.setCustomParameters({
        prompt: 'select_account'
      });
      
      // Try popup first, if it fails, use redirect
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        
        // Update local user data
        setUserData({
          uid: user.uid,
          name: user.displayName || 'Google User',
          email: user.email || '',
          username: user.email?.split('@')[0] || user.uid.substring(0, 8)
        });
        
        // Force navigation to dashboard
        window.location.href = '/dashboard';
        
      } catch (popupError: any) {
        // If popup fails, use redirect
        if (popupError.code === 'auth/popup-blocked' || popupError.code === 'auth/popup-closed-by-user') {
          await signInWithRedirect(auth, googleProvider);
          return; // Redirect will handle the rest
        }
        throw popupError;
      }
      
    } catch (error: any) {
      // Handle specific Google auth errors
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Google sign-in was cancelled');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup was blocked by browser. Please allow popups for this site.');
      } else {
        throw error;
      }
    }
  }

  async function logout() {
    await signOut(auth);
    setUserData(null);
  }

  useEffect(() => {
    // Handle Google redirect result
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          const user = result.user;
          setUserData({
            uid: user.uid,
            name: user.displayName || 'Google User',
            email: user.email || '',
            username: user.email?.split('@')[0] || user.uid.substring(0, 8)
          });
        }
      } catch (error) {
        console.warn('Redirect result error:', error);
      }
    };

    handleRedirectResult();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Set basic user data from Firebase Auth
        setUserData({
          uid: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          username: user.email?.split('@')[0] || user.uid.substring(0, 8)
        });
      } else {
        setUserData(null);
      }
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userData,
    signup,
    login,
    loginWithGoogle,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
