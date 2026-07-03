import { create } from 'zustand';
import { clearToken, hasToken, setToken } from '@/shared/api/client';

interface AuthStore {
  authed: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export const useAuth = create<AuthStore>((set) => ({
  authed: hasToken(),
  login: (token) => {
    setToken(token);
    set({ authed: true });
  },
  logout: () => {
    clearToken();
    set({ authed: false });
  },
}));
