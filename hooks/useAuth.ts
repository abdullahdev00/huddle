import { useState, useEffect } from 'react';
import { UserProfile } from '../types/user';
import { usersRepository } from '../data/usersRepository';

export const useAuth = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    usersRepository.getCurrentUser('usr-1').then((res) => {
      if (isMounted) {
        setUser(res);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    isOrganizer: user?.role === 'organizer',
    isAdmin: user?.role === 'admin',
  };
};
