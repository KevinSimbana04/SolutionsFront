import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Rol = 'ADMINISTRADOR' | 'ADMINISTRATIVO' | 'TECNICO' | 'CLIENTE';

export interface User {
  id: number;
  name: string;
  fullName?: string;
  displayName?: string;
  role: Rol;
  requiereCambioClave: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string | null) => void;
  updateProfile: (profile: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => {
        sessionStorage.removeItem('int-solutions-chatbot-session');
        set({ user, token, isAuthenticated: !!token });
      },
      updateProfile: (profile) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...profile } : null,
        })),
      logout: () => {
        sessionStorage.removeItem('int-solutions-chatbot-session');
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    { name: 'int-solutions-auth' }
  )
);