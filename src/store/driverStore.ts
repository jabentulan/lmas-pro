import { create } from 'zustand';
import { api } from '../lib/api';

export interface Personnel {
  id: string;
  name: string;
  license_no: string;
  role: 'Driver' | 'Helper';
  status: string;
  default_pay_rate: number;
}

interface PersonnelStore {
  personnel: Personnel[];
  isLoading: boolean;
  error: string | null;
  fetchPersonnel: () => Promise<void>;
  addPersonnel: (person: Partial<Personnel>) => Promise<void>;
  updatePersonnel: (id: string, updates: Partial<Personnel>) => Promise<void>;
  deletePersonnel: (id: string) => Promise<void>;
}

export const usePersonnelStore = create<PersonnelStore>((set, get) => ({
  personnel: [],
  isLoading: false,
  error: null,
  fetchPersonnel: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getDrivers();
      set({ personnel: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  addPersonnel: async (person) => {
    set({ isLoading: true, error: null });
    try {
      await api.addDriver(person);
      await get().fetchPersonnel();
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  updatePersonnel: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateDriver(id, updates);
      await get().fetchPersonnel();
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  deletePersonnel: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteDriver(id);
      set((state) => ({
        personnel: state.personnel.filter((p) => p.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
