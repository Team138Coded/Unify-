import useAuthStore from '../store/authStore';

const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);

  return { user, token, isAuthenticated: Boolean(token), setAuth, logout };
};

export default useAuth;