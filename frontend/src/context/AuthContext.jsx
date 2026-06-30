import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Pre-packaged mock users for testing
const MOCK_PROFILES = [
  { uid: 'user_seed_2', displayName: 'Sarah Jenkins', email: 'sarah@hero.org', photoURL: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80', role: 'admin', points: 280, badges: ['clean_up_hero', 'eagle_eye', 'top_verifier'] },
  { uid: 'user_seed_1', displayName: 'Marcus Vance', email: 'marcus@hero.org', photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', role: 'user', points: 150, badges: ['clean_up_hero', 'eagle_eye'] },
  { uid: 'user_visitor', displayName: 'Civic Explorer', email: 'guest@communityhero.org', photoURL: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80', role: 'user', points: 0, badges: [] }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirebase, setIsFirebase] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('hero_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      // Auto login as Sarah Jenkins (Admin) so the user gets to see the fully loaded dashboard immediately
      const defaultUser = MOCK_PROFILES[0];
      setUser(defaultUser);
      localStorage.setItem('hero_user', JSON.stringify(defaultUser));
    }
    setLoading(false);
  }, []);

  // Update profile from backend to get fresh points/badges
  const refreshUserProfile = async (uid) => {
    try {
      const res = await fetch(`/api/users/profile/${uid}`);
      if (res.ok) {
        const freshData = await res.json();
        const updatedUser = { ...user, ...freshData };
        setUser(updatedUser);
        localStorage.setItem('hero_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.warn('Could not refresh profile from server, using local cache:', err);
    }
  };

  const loginWithEmail = async (email, password) => {
    setLoading(true);
    // Simulating call
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Match mock profile
        const matched = MOCK_PROFILES.find(p => p.email.toLowerCase() === email.toLowerCase()) 
          || { uid: `user_${Date.now()}`, displayName: email.split('@')[0], email, photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', role: 'user', points: 0, badges: [] };

        // Save to backend database
        fetch('/api/users/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(matched)
        }).catch(err => console.error('Failed to sync user with server:', err));

        setUser(matched);
        localStorage.setItem('hero_user', JSON.stringify(matched));
        setLoading(false);
        resolve(matched);
      }, 800);
    });
  };

  const registerWithEmail = async (email, password, displayName) => {
    setLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        const newUser = {
          uid: `user_${Date.now()}`,
          displayName: displayName || email.split('@')[0],
          email,
          photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          role: 'user',
          points: 0,
          badges: []
        };

        // Sync with backend
        fetch('/api/users/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        }).catch(err => console.error('Failed to sync registered user:', err));

        setUser(newUser);
        localStorage.setItem('hero_user', JSON.stringify(newUser));
        setLoading(false);
        resolve(newUser);
      }, 800);
    });
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        const googleUser = MOCK_PROFILES[0]; // Sarah Jenkins
        
        // Sync with backend
        fetch('/api/users/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(googleUser)
        }).catch(err => console.error('Failed to sync Google user:', err));

        setUser(googleUser);
        localStorage.setItem('hero_user', JSON.stringify(googleUser));
        setLoading(false);
        resolve(googleUser);
      }, 1000);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hero_user');
  };

  const value = {
    user,
    loading,
    isFirebase,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    refreshUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
