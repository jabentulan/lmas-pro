import { create } from 'zustand';
import { api } from '../lib/api';

interface TrialBalanceAccount {
  code: string;
  name: string;
  type: string;
  total_debit: number;
  total_credit: number;
  current_balance: number;
}

interface JournalLine {
  account_code: string;
  debit_amount: number;
  credit_amount: number;
}

interface JournalEntry {
  id: string;
  entry_date: string;
  description: string;
  status: string;
  journal_lines: JournalLine[];
}

interface ChartAccount {
  code: string;
  name: string;
  type: string;
}

interface AccountingStore {
  trialBalance: TrialBalanceAccount[];
  journalEntries: JournalEntry[];
  chartOfAccounts: ChartAccount[];
  isLoading: boolean;
  error: string | null;
  fetchTrialBalance: () => Promise<void>;
  fetchJournalEntries: () => Promise<void>;
  fetchChartOfAccounts: () => Promise<void>;
  addJournalEntry: (entry: Partial<JournalEntry>, lines: JournalLine[]) => Promise<void>;
}

export const useAccountingStore = create<AccountingStore>((set, get) => ({
  trialBalance: [],
  journalEntries: [],
  chartOfAccounts: [],
  isLoading: false,
  error: null,

  fetchTrialBalance: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getTrialBalance();
      set({ trialBalance: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchJournalEntries: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getJournalEntries();
      set({ journalEntries: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchChartOfAccounts: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getChartOfAccounts();
      set({ chartOfAccounts: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addJournalEntry: async (entry, lines) => {
    set({ isLoading: true, error: null });
    try {
      await api.addJournalEntry(entry, lines);
      await get().fetchJournalEntries();
      await get().fetchTrialBalance();
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
