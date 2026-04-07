import { create } from 'zustand';
import { api } from '../lib/api';

interface BillingState {
  uninvoicedTrips: any[];
  invoices: any[];
  isLoading: boolean;
  error: string | null;

  fetchUninvoicedTrips: () => Promise<void>;
  fetchInvoices: () => Promise<void>;
  generateInvoice: (customerId: string, tripIds: string[], invoiceNo: string, total: number) => Promise<void>;
  updateInvoiceStatus: (id: string, status: string) => Promise<void>;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  uninvoicedTrips: [],
  invoices: [],
  isLoading: false,
  error: null,

  fetchUninvoicedTrips: async () => {
    set({ isLoading: true });
    try {
      const trips = await api.getUninvoicedTrips();
      set({ uninvoicedTrips: trips, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  fetchInvoices: async () => {
    set({ isLoading: true });
    try {
      const invoices = await api.getInvoices();
      set({ invoices: invoices, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  generateInvoice: async (customerId, tripIds, invoiceNo, total) => {
    set({ isLoading: true });
    try {
      await api.createInvoice(customerId, tripIds, invoiceNo, total);
      // Wait briefly for triggers/persistence to settle
      await new Promise(r => setTimeout(r, 1000));
      await get().fetchUninvoicedTrips();
      await get().fetchInvoices();
      set({ isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  updateInvoiceStatus: async (id, status) => {
    set({ isLoading: true });
    try {
      await api.updateInvoiceStatus(id, status);
      await get().fetchInvoices();
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  }
}));
