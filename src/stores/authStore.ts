import { create } from 'zustand';
import { api, setOnUnauthorized } from '../lib/api';
import type { User } from '../types/database';

interface TokenResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  is_new_user: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;

  /** Called once on app boot to restore persisted token */
  initialize: () => Promise<void>;

  /** Send SMS OTP to phone */
  sendOTP: (phone: string) => Promise<void>;

  /** Verify SMS OTP and get JWT */
  verifyOTP: (code: string, phone: string) => Promise<TokenResponse>;

  /** Sign in with Google — pass the id_token from Google OAuth */
  loginWithGoogle: (idToken: string) => Promise<TokenResponse>;

  /** Fetch user profile from API */
  fetchProfile: () => Promise<void>;

  /** Update display name (first-time setup) */
  setDisplayName: (name: string) => Promise<void>;

  /** Clear all auth state on sign-out */
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isLoading: true,
  isInitialized: false,

  initialize: async () => {
    try {
      const token = await api.getToken();
      if (token) {
        set({ token });
        try {
          await get().fetchProfile();
        } catch {
          await api.removeToken();
          set({ token: null, user: null });
        }
      }

      setOnUnauthorized(() => {
        set({ token: null, user: null });
      });
    } finally {
      set({ isLoading: false, isInitialized: true });
    }
  },

  sendOTP: async (phone: string) => {
    await api.post('/auth/otp/send', { phone });
  },

  verifyOTP: async (code: string, phone: string) => {
    const data = await api.post<TokenResponse>('/auth/otp/verify', {
      phone,
      code,
    });

    await api.setToken(data.access_token);
    set({ token: data.access_token });
    await get().fetchProfile();
    return data;
  },

  loginWithGoogle: async (idToken: string) => {
    const data = await api.post<TokenResponse>('/auth/google', {
      id_token: idToken,
    });

    await api.setToken(data.access_token);
    set({ token: data.access_token });
    await get().fetchProfile();
    return data;
  },

  fetchProfile: async () => {
    const user = await api.get<User>('/auth/me');
    set({ user });
  },

  setDisplayName: async (name: string) => {
    const user = await api.post<User>('/auth/setup-name', {
      display_name: name,
    });
    set({ user });
  },

  signOut: async () => {
    await api.removeToken();
    set({ token: null, user: null });
  },
}));
