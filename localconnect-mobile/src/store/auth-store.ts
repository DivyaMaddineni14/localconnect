import { create } from 'zustand';
import { fetchCurrentUser } from '@/features/auth/api';
import type { AuthSession, AuthUser } from '@/features/auth/types';
import { isUnauthorizedError } from '@/services/api';
import { clearToken, getToken, saveToken } from '@/services/storage';

export type { AuthSession, AuthUser, UserRole } from '@/features/auth/types';

interface AuthState {
  user: AuthUser | null;
  /** False until the stored session has been restored on app start. */
  isHydrated: boolean;
  setSession: (session: AuthSession) => Promise<void>;
  updateUserLocally: (changes: Partial<Pick<AuthUser, 'name' | 'email' | 'phoneNumber' | 'gender' | 'profileImageUrl'>>) => void;
  hydrate: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isHydrated: false,

  setSession: async ({ user, token }) => {
    await saveToken(token);
    set({ user, isHydrated: true });
  },

  updateUserLocally: (changes) => set((state) => ({
    user: state.user ? { ...state.user, ...changes } : null,
  })),

  hydrate: async () => {
    if (get().isHydrated) return;

    try {
      const token = await getToken();
      if (!token) {
        set({ user: null, isHydrated: true });
        return;
      }

      const user = await fetchCurrentUser();
      set({ user, isHydrated: true });
    } catch (error) {
      // Only drop the stored token when the API actually rejects it; a network
      // hiccup at launch should not sign the user out permanently.
      if (isUnauthorizedError(error)) {
        await clearToken().catch(() => undefined);
      }
      set({ user: null, isHydrated: true });
    }
  },

  logout: async () => {
    await clearToken().catch(() => undefined);
    set({ user: null, isHydrated: true });
  },
}));
