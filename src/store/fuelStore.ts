import { create } from 'zustand';
import { api } from '../lib/api';

interface FuelLog {
  id: string;
  vehicle_id: string;
  driver_id: string;
  fill_date: string;
  liters: number;
  amount: number;
  station: string;
  odometer_reading: number;
  vehicles?: { plate_no: string };
  drivers?: { name: string };
}

interface FuelStore {
  fuelLogs: FuelLog[];
  isLoading: boolean;
  error: string | null;
  fetchFuelLogs: () => Promise<void>;
  addFuelLog: (log: Partial<FuelLog>) => Promise<void>;
  deleteFuelLog: (id: string) => Promise<void>;
}

export const useFuelStore = create<FuelStore>((set, get) => ({
  fuelLogs: [],
  isLoading: false,
  error: null,
  fetchFuelLogs: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getFuelLogs();
      set({ fuelLogs: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  addFuelLog: async (log) => {
    set({ isLoading: true, error: null });
    try {
      await api.addFuelLog(log);
      await get().fetchFuelLogs();
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  deleteFuelLog: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteFuelLog(id);
      set((state) => ({
        fuelLogs: state.fuelLogs.filter((log) => log.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
