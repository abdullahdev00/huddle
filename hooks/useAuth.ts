import { useAuth as useAuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const { user, fullProfile, loading, isAuthenticated, logout, refreshProfile } = useAuthContext();

  const displayName = fullProfile?.name || user?.displayName || (user?.email ? user.email.split('@')[0] : '');
  const email = user?.email || '';
  const avatarUrl =
    user?.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || 'User')}&background=FF5A36&color=fff`;

  return {
    user,
    fullProfile,
    loading,
    isAuthenticated,
    logout,
    refreshProfile,
    profile: {
      name: displayName,
      email: email,
      avatarUrl: avatarUrl,
      uid: user?.uid,
    },
  };
};

