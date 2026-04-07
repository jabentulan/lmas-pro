import { create } from 'zustand';
import { api } from '../lib/api';

export type TripStatus = 'Pending' | 'En Route' | 'Arrived' | 'Completed';
export type ServiceType = 'CIP' | 'Domestic' | 'Charter';

export interface Trip {
  id: string;
  trip_number: string;
  module_type: ServiceType;
  customer_id: string;
  vehicle_id: string;
  driver_id: string;
  helper_id?: string;
  helper_name?: string;
  details: string;
  status: TripStatus;
  rate_amount?: number;
  created_at?: string;
  // Join data (v4)
  customers?: { name: string };
  vehicles?: { plate_no: string };
  drivers?: { name: string };
  helpers?: { name: string };
}

interface TripState {
  trips: Trip[];
  isLoading: boolean;
  error: string | null;
  fetchTrips: () => Promise<void>;
  addTrip: (trip: Omit<Trip, 'id' | 'created_at'>) => Promise<void>;
  updateTripStatus: (id: string, status: TripStatus) => Promise<void>;
  completeTrip: (id: string, finalAmount: number) => Promise<void>;
  updateTripDetails: (id: string, updates: Partial<Trip>) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
}

const NEXT_STATUS: Record<TripStatus, TripStatus> = {
  'Pending': 'En Route',
  'En Route': 'Arrived',
  'Arrived': 'Completed',
  'Completed': 'Pending'
};

export const useTripStore = create<TripState>((set) => ({
  trips: [],
  isLoading: false,
  error: null,

  fetchTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getActiveTrips();
      set({ trips: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addTrip: async (trip) => {
    set({ isLoading: true, error: null });
    try {
      const [newTrip] = await api.addTrip(trip);
      set((state) => ({
        trips: [newTrip, ...state.trips],
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateTripStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      const [updatedTrip] = await api.updateTrip(id, { status });
      set((state) => ({
        trips: state.trips.map((t) => t.id === id ? updatedTrip : t),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  completeTrip: async (id, finalAmount) => {
    set({ isLoading: true, error: null });
    try {
      const [updatedTrip] = await api.completeTrip(id, finalAmount);
      set((state) => ({
        trips: state.trips.map((t) => t.id === id ? updatedTrip : t),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  updateTripDetails: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      const [updatedTrip] = await api.updateTrip(id, updates);
      set((state) => ({
        trips: state.trips.map((t) => t.id === id ? updatedTrip : t),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  deleteTrip: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteTrip(id);
      set((state) => ({
        trips: state.trips.filter((t) => t.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));

export const getNextStatus = (current: TripStatus): TripStatus => NEXT_STATUS[current];
