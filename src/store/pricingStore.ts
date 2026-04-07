import { create } from 'zustand';
import { api } from '../lib/api';

export interface RateCard {
  id: string;
  customer_id: string;
  service_type: string;
  origin?: string;
  destination?: string;
  amount: number;
  customers?: {
    name: string;
  };
}

interface PricingState {
  rateCards: RateCard[];
  isLoading: boolean;
  error: string | null;
  fetchRateCards: () => Promise<void>;
  findRate: (customerName: string, serviceType: string) => number | null;
}

export const usePricingStore = create<PricingState>((set, get) => ({
  rateCards: [],
  isLoading: false,
  error: null,

  fetchRateCards: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getRateCards();
      set({ rateCards: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  findRate: (customerName, serviceType) => {
    const cards = get().rateCards;
    // Look for a matching rate card by customer name and service type
    const match = cards.find(c => 
      c.customers?.name === customerName && 
      c.service_type === serviceType
    );
    return match ? Number(match.amount) : null;
  }
}));
