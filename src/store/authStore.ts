import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = 'Admin' | 'Dispatcher' | 'Accountant' | 'Driver' | null;

interface AuthState {
  user: any; // Supabase user mock
  role: Role;
  isLoading: boolean;
  setAuth: (user: any, role: Role) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      isLoading: false,
      setAuth: (user, role) => set({ user, role }),
      logout: () => set({ user: null, role: null }),
    }),
    {
      name: 'lmas-auth-storage', // unique name
    }
  )
);
