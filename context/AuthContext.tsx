import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../data/firebase';
import { authService } from '../services/authService';
import { userService, FullUserProfile } from '../services/userService';

interface AuthContextType {
  user: User | null;
  fullProfile: FullUserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  fullProfile: null,
  loading: true,
  isAuthenticated: false,
  logout: async () => {},
  refreshProfile: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [fullProfile, setFullProfile] = useState<FullUserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchFullProfile = async (uid: string) => {
    try {
      const p = await userService.getUserProfile(uid);
      setFullProfile(p);
    } catch (err) {
      console.error('Error fetching user profile in AuthContext:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser: User | null) => {
      setUser(currentUser);
      if (currentUser?.uid) {
        await fetchFullProfile(currentUser.uid);
      } else {
        setFullProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user?.uid) {
      await fetchFullProfile(user.uid);
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setFullProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        fullProfile,
        loading,
        isAuthenticated: !!user,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
