import { create } from 'zustand';

const STORAGE_KEY = 'unify-auth';

const readStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const stored = readStored();

const useAuthStore = create((set) => ({
  user: stored?.user ?? null,
  token: stored?.token ?? null,
  setAuth: (user, token) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    localStorage.setItem('token', token);
    set({ user, token });
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },
}));

export default useAuthStore;
