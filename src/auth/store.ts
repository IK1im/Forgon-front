import { create } from 'zustand';
import { authApi, usersApi } from '../api';
import { setTokenGetter } from '../api/client';
import type { UserView } from '../types';

const TOKEN_KEY = 'forgon_token';
const USER_KEY = 'forgon_user';

function readStoredUser(): UserView | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserView) : null;
  } catch {
    return null;
  }
}

function persistSession(token: string | null, user: UserView | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

interface AuthState {
  token: string | null;
  user: UserView | null;
  loading: boolean;
  bootstrapped: boolean;
  login: (login: string, password: string) => Promise<void>;
  register: (data: {
    login: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
  setUser: (user: UserView) => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => {
  setTokenGetter(() => get().token ?? localStorage.getItem(TOKEN_KEY));

  return {
    token: localStorage.getItem(TOKEN_KEY),
    user: readStoredUser(),
    loading: false,
    bootstrapped: false,

    async login(login, password) {
      set({ loading: true });
      try {
        const res = await authApi.login({ login, password });
        persistSession(res.token, res.user);
        set({ token: res.token, user: res.user, loading: false });
      } catch (e) {
        set({ loading: false });
        throw e;
      }
    },

    async register(data) {
      set({ loading: true });
      try {
        const res = await authApi.register(data);
        persistSession(res.token, res.user);
        set({ token: res.token, user: res.user, loading: false });
      } catch (e) {
        set({ loading: false });
        throw e;
      }
    },

    async logout() {
      try {
        await authApi.logout();
      } catch {
        /* no-op */
      }
      persistSession(null, null);
      set({ token: null, user: null });
    },

    async bootstrap() {
      const token = localStorage.getItem(TOKEN_KEY);
      const cached = readStoredUser();
      if (!token) {
        persistSession(null, null);
        set({ bootstrapped: true, token: null, user: null });
        return;
      }

      if (cached) {
        set({ token, user: cached, bootstrapped: true });
        usersApi
          .me()
          .then((user) => {
            persistSession(token, user);
            set({ user });
          })
          .catch(() => undefined);
        return;
      }

      set({ token });
      try {
        const user = await usersApi.me();
        persistSession(token, user);
        set({ user, bootstrapped: true });
      } catch {
        persistSession(null, null);
        set({ token: null, user: null, bootstrapped: true });
      }
    },

    setUser(user) {
      const token = get().token;
      if (token) persistSession(token, user);
      set({ user });
    },

    isAdmin() {
      const roles = get().user?.roles as string[] | string | undefined;
      if (Array.isArray(roles)) return roles.includes('ADMIN');
      if (typeof roles === 'string') return roles.includes('ADMIN');
      return false;
    },
  };
});
