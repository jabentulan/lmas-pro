import { create } from 'zustand';
import { api } from '../lib/api';

interface Vehicle {
  id: string;
  plate_no: string;
  type: string;
  status: string;
  current_driver_id?: string | null;
  drivers?: { name: string };
}

interface VehicleStore {
  vehicles: Vehicle[];
  isLoading: boolean;
  error: string | null;
  fetchVehicles: () => Promise<void>;
  addVehicle: (vehicle: Partial<Vehicle>) => Promise<void>;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
}

export const useVehicleStore = create<VehicleStore>((set, get) => ({
  vehicles: [],
  isLoading: false,
  error: null,
  fetchVehicles: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getVehicles();
      set({ vehicles: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  addVehicle: async (vehicle) => {
    set({ isLoading: true, error: null });
    try {
      // Clean up empty driver ID for Supabase UUID compatibility
      const payload = { 
        ...vehicle, 
        current_driver_id: vehicle.current_driver_id || null 
      };
      const [newVehicle] = await api.addVehicle(payload);
      await get().fetchVehicles(); 
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  updateVehicle: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      const payload = { ...updates };
      if (updates.current_driver_id === '') payload.current_driver_id = null;
      
      await api.updateVehicle(id, payload);
      await get().fetchVehicles();
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  deleteVehicle: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteVehicle(id);
      set((state) => ({
        vehicles: state.vehicles.filter((v) => v.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
