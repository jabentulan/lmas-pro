-- LMAS Supabase PostgreSQL Schema
-- This script creates the foundational relational tables for the Logistics Management & Accounting System.

-- 1. Core Entities
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    contact_info TEXT,
    billing_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.drivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    license_no TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'Available' CHECK (status IN ('Available', 'On Trip', 'Off Duty')),
    default_pay_rate NUMERIC(10,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plate_no TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Maintenance', 'Inactive')),
    current_driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rate_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    service_type TEXT NOT NULL CHECK (service_type IN ('CIP', 'Domestic', 'Charter')),
    origin TEXT,
    destination TEXT,
    amount NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Operational Workflows (Trips)
CREATE TABLE IF NOT EXISTS public.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_number TEXT UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id),
    vehicle_id UUID NOT NULL REFERENCES public.vehicles(id),
    driver_id UUID NOT NULL REFERENCES public.drivers(id),
    module_type TEXT NOT NULL CHECK (module_type IN ('CIP', 'Domestic', 'Charter')),
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'En Route', 'Arrived', 'Completed')),
    rate_amount NUMERIC(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    invoice_id UUID -- Link to the invoices table
);

-- Idempotent Column Alignment (Safe Renames)
DO $$ 
BEGIN 
    -- Rename 'type' to 'module_type' if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='trips' AND column_name='type') THEN
        ALTER TABLE public.trips RENAME COLUMN type TO module_type;
    END IF;

    -- Rename 'customer' to 'customer_id' if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='trips' AND column_name='customer') THEN
        ALTER TABLE public.trips RENAME COLUMN customer TO customer_id;
    END IF;

    -- Rename 'vehicle' to 'vehicle_id' if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='trips' AND column_name='vehicle') THEN
        ALTER TABLE public.trips RENAME COLUMN vehicle TO vehicle_id;
    END IF;

    -- Rename 'driver' to 'driver_id' if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='trips' AND column_name='driver') THEN
        ALTER TABLE public.trips RENAME COLUMN driver TO driver_id;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.trip_cip_details (
    trip_id UUID PRIMARY KEY REFERENCES public.trips(id) ON DELETE CASCADE,
    container_no TEXT NOT NULL,
    seal_no TEXT,
    gate_pass TEXT
);

CREATE TABLE IF NOT EXISTS public.trip_domestic_details (
    trip_id UUID PRIMARY KEY REFERENCES public.trips(id) ON DELETE CASCADE,
    origin_terminal TEXT NOT NULL,
    dest_terminal TEXT NOT NULL
);

-- 3. Accounting Engine (Double Entry Ledger)
CREATE TABLE IF NOT EXISTS public.chart_of_accounts (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('Asset', 'Liability', 'Equity', 'Revenue', 'Expense'))
);

CREATE TABLE IF NOT EXISTS public.journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_trip_id UUID REFERENCES public.trips(id),
    entry_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT NOT NULL,
    status TEXT DEFAULT 'Posted' CHECK (status IN ('Draft', 'Posted'))
);

CREATE TABLE IF NOT EXISTS public.journal_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
    account_code TEXT NOT NULL REFERENCES public.chart_of_accounts(code),
    debit_amount NUMERIC(10,2) DEFAULT 0.00,
    credit_amount NUMERIC(10,2) DEFAULT 0.00,
    -- Ensure either debit or credit is zero per line
    CONSTRAINT debit_or_credit CHECK ((debit_amount > 0 AND credit_amount = 0) OR (credit_amount > 0 AND debit_amount = 0))
);

-- Note: We will add the Triggers for automated Journal Entry constraints next.

-- 4. PostgreSQL Triggers for Automated Double-Entry Accounting
-- When a Trip is set to 'Completed', automatically generate the Journal Entries.
CREATE OR REPLACE FUNCTION generate_trip_journal_entry()
RETURNS TRIGGER AS $$
DECLARE
    new_rev_entry_id UUID;
    new_pay_entry_id UUID;
    total_revenue NUMERIC(10,2);
    d_pay_rate NUMERIC(10,2);
BEGIN
    -- Only trigger if the status changed to 'Completed'
    IF NEW.status = 'Completed' AND OLD.status != 'Completed' THEN
        
        -- 1. REVENUE RECOGNITION
        total_revenue := COALESCE(NEW.rate_amount, 10000.00);

        INSERT INTO public.journal_entries (reference_trip_id, description, status)
        VALUES (NEW.id, 'Revenue - Trip ' || NEW.trip_number, 'Posted')
        RETURNING id INTO new_rev_entry_id;

        -- Debit A/R (1200), Credit Freight Income (4100)
        INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
        VALUES (new_rev_entry_id, '1200', total_revenue, 0);
        INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
        VALUES (new_rev_entry_id, '4100', 0, total_revenue);

        -- 2. DRIVER PAYROLL AUTOMATION
        -- Get the driver's default pay rate
        SELECT default_pay_rate INTO d_pay_rate FROM public.drivers WHERE id = NEW.driver_id;
        
        IF COALESCE(d_pay_rate, 0) > 0 THEN
            INSERT INTO public.journal_entries (reference_trip_id, description, status)
            VALUES (NEW.id, 'Payroll Expense - Trip ' || NEW.trip_number, 'Posted')
            RETURNING id INTO new_pay_entry_id;

            -- Debit Driver Pay Expense (5200), Credit Accounts Payable (2100)
            INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
            VALUES (new_pay_entry_id, '5200', d_pay_rate, 0);
            INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
            VALUES (new_pay_entry_id, '2100', 0, d_pay_rate);
        END IF;

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach the trigger to the trips table
DROP TRIGGER IF EXISTS trigger_trip_completed ON public.trips;
CREATE TRIGGER trigger_trip_completed
AFTER UPDATE OF status ON public.trips
FOR EACH ROW
EXECUTE FUNCTION generate_trip_journal_entry();

-- 5. Seed Data for Chart of Accounts
INSERT INTO public.chart_of_accounts (code, name, type) VALUES
('1010', 'Cash in Bank', 'Asset'),
('1200', 'Accounts Receivable', 'Asset'),
('1500', 'Trucks & Equipment', 'Asset'),
('2100', 'Accounts Payable', 'Liability'),
('3100', 'Owner Equity', 'Equity'),
('4100', 'Freight Income', 'Revenue'),
('5100', 'Fuel Expense', 'Expense'),
('5200', 'Driver Pay Expense', 'Expense')
ON CONFLICT (code) DO NOTHING;

-- 6. Fuel Expense Tracking & Automated Journal Entry
CREATE TABLE IF NOT EXISTS public.fuel_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
    driver_id UUID NOT NULL REFERENCES public.drivers(id) ON DELETE CASCADE,
    fill_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    liters NUMERIC(10,2) NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    station TEXT,
    odometer_reading NUMERIC(15,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger for automated fuel journal entries
CREATE OR REPLACE FUNCTION generate_fuel_journal_entry()
RETURNS TRIGGER AS $$
DECLARE
    new_entry_id UUID;
    vehicle_plate TEXT;
BEGIN
    -- Get vehicle plate for the description
    SELECT plate_no INTO vehicle_plate FROM public.vehicles WHERE id = NEW.vehicle_id;

    -- 1. Create the Journal Entry header
    INSERT INTO public.journal_entries (description, entry_date, status)
    VALUES ('Fuel Purchase - ' || COALESCE(vehicle_plate, 'Unknown'), NEW.fill_date, 'Posted')
    RETURNING id INTO new_entry_id;

    -- 2. Insert Debits and Credits
    -- Debit Fuel Expense (5100)
    INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
    VALUES (new_entry_id, '5100', NEW.amount, 0);

    -- Credit Cash in Bank (1010)
    INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
    VALUES (new_entry_id, '1010', 0, NEW.amount);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_fuel_logged ON public.fuel_logs;
CREATE TRIGGER trigger_fuel_logged
AFTER INSERT ON public.fuel_logs
FOR EACH ROW
EXECUTE FUNCTION generate_fuel_journal_entry();

-- 7. Invoicing System
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    invoice_number TEXT UNIQUE NOT NULL,
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    status TEXT DEFAULT 'Draft' CHECK (status IN ('Draft', 'Sent', 'Paid')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint to trips for invoicing
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'fk_trip_invoice') THEN
        ALTER TABLE public.trips ADD CONSTRAINT fk_trip_invoice FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE SET NULL;
    END IF;
END $$;

-- 8. Automated Accounting for Invoice Payments
CREATE OR REPLACE FUNCTION handle_invoice_payment()
RETURNS TRIGGER AS $$
DECLARE
    new_entry_id UUID;
BEGIN
    -- Only trigger if status changed to 'Paid'
    IF NEW.status = 'Paid' AND (OLD.status IS NULL OR OLD.status != 'Paid') THEN
        
        -- 1. Create the Journal Entry header
        INSERT INTO public.journal_entries (description, entry_date, status)
        VALUES ('Payment Received - Inv ' || NEW.invoice_number, NOW(), 'Posted')
        RETURNING id INTO new_entry_id;
        
        -- 2. Debit Cash in Bank (1010)
        INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
        VALUES (new_entry_id, '1010', NEW.total_amount, 0);
        
        -- 3. Credit Accounts Receivable (1200)
        INSERT INTO public.journal_lines (entry_id, account_code, debit_amount, credit_amount)
        VALUES (new_entry_id, '1200', 0, NEW.total_amount);
        
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_invoice_paid ON public.invoices;
CREATE TRIGGER trigger_invoice_paid
AFTER UPDATE OF status ON public.invoices
FOR EACH ROW
EXECUTE FUNCTION handle_invoice_payment();
