import { supabase } from './supabase';

/**
 * LMAS API Service
 * Replaces the mock array states with real-time Supabase Fetching
 */

export const api = {
  // Fetch active trips with assigned vehicles and drivers
  getActiveTrips: async () => {
    const { data, error } = await supabase
      .from('trips')
      .select(`
        *,
        vehicles(plate_no),
        drivers(name),
        helpers:drivers!helper_id(name)
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Fetch all trips (for general management/debugging)
  getTrips: async () => {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Add a new trip record
  addTrip: async (trip: any) => {
    const { data, error } = await supabase
      .from('trips')
      .insert([trip])
      .select();

    if (error) throw error;
    return data;
  },

  // Update trip status or details
  updateTrip: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  },

  // Delete a trip
  deleteTrip: async (id: string) => {
    const { error } = await supabase
      .from('trips')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Mark a trip as completed (this will automatically fire the Journal Entry trigger in PostgreSQL)
  completeTrip: async (tripId: string, rateAmount?: number) => {
    const updates: any = { 
      status: 'Completed', 
      completed_at: new Date().toISOString() 
    };
    if (rateAmount !== undefined) updates.rate_amount = rateAmount;

    const { data, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('id', tripId)
      .select();
      
    if (error) throw error;
    return data;
  },
  
  // Rate Card (Pricing) Management
  getRateCards: async () => {
    const { data, error } = await supabase
      .from('rate_cards')
      .select(`
        *,
        customers(name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  addRateCard: async (rateCard: any) => {
    const { data, error } = await supabase
      .from('rate_cards')
      .insert([rateCard])
      .select();

    if (error) throw error;
    return data;
  },

  updateRateCard: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('rate_cards')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  },

  deleteRateCard: async (id: string) => {
    const { error } = await supabase
      .from('rate_cards')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Customer Management
  getCustomers: async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  },

  addCustomer: async (customer: any) => {
    const { data, error } = await supabase
      .from('customers')
      .insert([customer])
      .select();

    if (error) throw error;
    return data;
  },

  updateCustomer: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  },

  deleteCustomer: async (id: string) => {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Vehicle Management
  getVehicles: async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select(`
        *,
        drivers!current_driver_id(name)
      `)
      .order('plate_no', { ascending: true });

    if (error) throw error;
    return data;
  },

  addVehicle: async (vehicle: any) => {
    const { data, error } = await supabase
      .from('vehicles')
      .insert([vehicle])
      .select();

    if (error) throw error;
    return data;
  },

  updateVehicle: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('vehicles')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  },

  deleteVehicle: async (id: string) => {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Driver Management
  getDrivers: async () => {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  },

  addDriver: async (driver: any) => {
    const { data, error } = await supabase
      .from('drivers')
      .insert([driver])
      .select();

    if (error) throw error;
    return data;
  },

  updateDriver: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('drivers')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data;
  },

  deleteDriver: async (id: string) => {
    const { error } = await supabase
      .from('drivers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Fuel Management
  getFuelLogs: async () => {
    const { data, error } = await supabase
      .from('fuel_logs')
      .select(`
        *,
        vehicles(plate_no),
        drivers(name)
      `)
      .order('fill_date', { ascending: false });

    if (error) throw error;
    return data;
  },

  addFuelLog: async (log: any) => {
    const { data, error } = await supabase
      .from('fuel_logs')
      .insert([log])
      .select();

    if (error) throw error;
    return data;
  },

  deleteFuelLog: async (id: string) => {
    const { error } = await supabase
      .from('fuel_logs')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Accounting & Ledger
  getTrialBalance: async () => {
    const { data, error } = await supabase
      .from('trial_balance_view')
      .select('*');

    if (error) throw error;
    return data;
  },

  getJournalEntries: async () => {
    const { data, error } = await supabase
      .from('journal_entries')
      .select(`
        *,
        journal_lines(account_code, debit_amount, credit_amount)
      `)
      .order('entry_date', { ascending: false });

    if (error) throw error;
    return data;
  },

  addJournalEntry: async (entry: any, lines: any[]) => {
    // 1. Create Entry Header
    const { data: entryData, error: entryError } = await supabase
      .from('journal_entries')
      .insert([entry])
      .select()
      .single();

    if (entryError) throw entryError;

    // 2. Create Lines
    const linesWithEntryId = lines.map(line => ({ ...line, entry_id: entryData.id }));
    const { error: linesError } = await supabase
      .from('journal_lines')
      .insert(linesWithEntryId);

    if (linesError) throw linesError;
    return entryData;
  },

  getChartOfAccounts: async () => {
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .order('code', { ascending: true });

    if (error) throw error;
    return data;
  },
  
  // Billing & Invoicing
  getUninvoicedTrips: async () => {
    const { data, error } = await supabase
      .from('trips')
      .select(`
        *,
        customers(name)
      `)
      .in('status', ['Arrived', 'Completed'])
      .is('invoice_id', null)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  getInvoices: async () => {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customers(name),
        trips(trip_number, module_type, rate_amount)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  createInvoice: async (customerId: string, tripIds: string[], invoiceNumber: string, totalAmount: number) => {
    // 1. Create the Invoice
    const { data: invData, error: invError } = await supabase
      .from('invoices')
      .insert([{
        customer_id: customerId,
        invoice_number: invoiceNumber,
        total_amount: totalAmount,
        status: 'Sent'
      }])
      .select()
      .single();

    if (invError) throw invError;

    // 2. Link trips to this invoice
    const { data: updatedTrips, error: tripError } = await supabase
      .from('trips')
      .update({ invoice_id: invData.id })
      .in('id', tripIds)
      .select();

    if (tripError) throw tripError;
    if (!updatedTrips || updatedTrips.length === 0) {
      console.warn("No trips were updated with the new invoice_id. Check if the provided UUIDs are valid.");
    }
    return invData;
  },

  updateInvoiceStatus: async (invoiceId: string, status: string) => {
    const { data, error } = await supabase
      .from('invoices')
      .update({ status })
      .eq('id', invoiceId)
      .select();

    if (error) throw error;
    return data;
  },
  
  // Real-time Subscription Hook Pattern (For Zustand/React)
  subscribeToTrips: (callback: (payload: any) => void) => {
    return supabase
      .channel('public:trips')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trips' }, callback)
      .subscribe();
  }
};
