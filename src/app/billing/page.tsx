"use client";

import React, { useState, useEffect } from 'react';
import { useBillingStore } from '../../store/billingStore';
import { useAuthStore } from '../../store/authStore';

export default function BillingPage() {
  const { uninvoicedTrips, invoices, fetchUninvoicedTrips, fetchInvoices, generateInvoice, updateInvoiceStatus, isLoading } = useBillingStore();
  const { role } = useAuthStore();
  const [selectedTrips, setSelectedTrips] = useState<string[]>([]);

  useEffect(() => {
    fetchUninvoicedTrips();
    fetchInvoices();
  }, [fetchUninvoicedTrips, fetchInvoices]);

  if (role !== 'Admin' && role !== 'Accountant') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>You do not have permission to view Billing.</p>
      </div>
    );
  }

  const handleToggleTrip = (id: string) => {
    setSelectedTrips(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const selectedTripObjects = uninvoicedTrips.filter(t => selectedTrips.includes(t.id));
  const totalSelected = selectedTripObjects.reduce((sum, t) => sum + (Number(t.rate_amount) || 0), 0);

  const handleGenerateInvoice = async () => {
    if (selectedTrips.length === 0) return;
    
    // Group selected trips by customer to ensure they belong to the same one
    const customers = new Set(selectedTripObjects.map(t => t.customers?.name || 'Unknown'));
    if (customers.size > 1) {
      return alert("An invoice can only contain trips for a single customer.");
    }

    const customerId = selectedTripObjects[0].customer_id;
    const invoiceNo = `INV-${Date.now().toString().slice(-6)}`; // Temporary auto-incrementing-like string

    try {
      await generateInvoice(customerId, selectedTrips, invoiceNo, totalSelected);
      setSelectedTrips([]);
      alert(`Invoice ${invoiceNo} generated successfully!`);
    } catch (err) {
      alert("Error generating invoice.");
    }
  };

  const handleMarkPaid = async (invoiceId: string) => {
    if (!confirm("Mark this invoice as Paid? This will record a Journal Entry to the ledger.")) return;
    try {
      await updateInvoiceStatus(invoiceId, 'Paid');
      alert("Invoice marked as Paid and ledger updated.");
    } catch (err) {
      alert("Error updating invoice status.");
    }
  };

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  return (
    <div className="animate-fade-in">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #invoice-print-area, #invoice-print-area * { visibility: visible; }
          #invoice-print-area { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%;
            background: white !important;
            color: black !important;
            padding: 2rem !important;
          }
          .no-print { display: none !important; }
          .glass-panel { background: white !important; border: 1px solid #eee !important; color: black !important; }
        }
      `}</style>

      {useBillingStore.getState().error && (
        <div style={{ 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.2)', 
          padding: '1rem 1.5rem', 
          borderRadius: 'var(--radius-lg)', 
          color: '#ef4444',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Billing Synchronization Error</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{useBillingStore.getState().error}</div>
            </div>
          </div>
          <button 
            onClick={() => { fetchInvoices(); fetchUninvoicedTrips(); }}
            style={{ 
              background: 'rgba(239, 68, 68, 0.2)', 
              border: 'none', 
              color: '#ef4444', 
              padding: '0.4rem 0.8rem', 
              borderRadius: 'var(--radius-md)',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            RETRY SYNC
          </button>
        </div>
      )}

      {selectedInvoice && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem'
        }} className="no-print">
          <div className="glass-panel" style={{ 
            width: '100%', 
            maxWidth: '800px', 
            maxHeight: '90vh', 
            overflowY: 'auto',
            padding: '3rem',
            position: 'relative'
          }} id="invoice-print-area">
            <button 
              onClick={() => setSelectedInvoice(null)}
              className="no-print"
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.5rem' }}
            >
              ✕
            </button>

            <header style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '2rem', marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <img src="/mht-logo.png" alt="MH Transport Logo" style={{ height: '60px' }} />
                <div>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase' }}>M.H. Tan Transport Services</h1>
                  <p style={{ margin: '0.25rem 0 0 0', fontWeight: 600, opacity: 0.8, fontSize: '0.9rem' }}>AC Cortes, Mandaue City, Cebu Philippines</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, textTransform: 'uppercase' }}>Invoice</h2>
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Number</div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{selectedInvoice.invoice_number}</div>
                </div>
              </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '4rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Bill To</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{selectedInvoice.customers?.name || 'Customer Name'}</div>
                <div style={{ marginTop: '0.25rem', opacity: 0.8 }}>Tax ID: Pending Verification</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Issue Date</div>
                <div style={{ fontWeight: 700 }}>{new Date(selectedInvoice.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
                <div style={{ marginTop: '1.5rem' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Payment Status</div>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    background: selectedInvoice.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)', 
                    color: selectedInvoice.status === 'Paid' ? '#10b981' : '#3b82f6',
                    borderRadius: '50px',
                    fontSize: '0.75rem',
                    fontWeight: 800
                  }}>
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '4rem' }}>
              <thead>
                <tr style={{ background: 'var(--surface-hover)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1.25rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Description / Trip #</th>
                  <th style={{ padding: '1.25rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Service Type</th>
                  <th style={{ padding: '1.25rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.trips?.map((trip: any, idx: number) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ fontWeight: 700 }}>{trip.trip_number}</div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>Freight Delivery Service</div>
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, opacity: 0.8 }}>{trip.module_type}</span>
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right', fontWeight: 700 }}>₱{Number(trip.rate_amount).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ width: '300px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Subtotal</span>
                  <span style={{ fontWeight: 600 }}>₱{Number(selectedInvoice.total_amount).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1.5rem 0', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Total Balance</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>₱{Number(selectedInvoice.total_amount).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <footer style={{ marginTop: '6rem', borderTop: '1px solid var(--border)', paddingTop: '2rem', fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700 }}>THANK YOU FOR YOUR BUSINESS!</p>
                <p style={{ margin: '0.25rem 0 0 0' }}>Please settle payment within 15 days of invoice date.</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0 }}>Authorized Signature: _________________________</p>
              </div>
            </footer>

            <div className="no-print" style={{ marginTop: '4rem', display: 'flex', gap: '1rem' }}>
              <button onClick={() => window.print()} className="btn btn-primary" style={{ flex: 1, padding: '1rem' }}>🖨️ Print Invoice</button>
              <button onClick={() => setSelectedInvoice(null)} className="btn btn-secondary" style={{ flex: 1, padding: '1rem' }}>Close Viewer</button>
            </div>
          </div>
        </div>
      )}

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0 }}>Customer Billing</h1>
            <button 
              onClick={() => { fetchInvoices(); fetchUninvoicedTrips(); }}
              className="glass-panel"
              style={{ 
                padding: '0.5rem', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                cursor: 'pointer',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border)',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                transition: 'all 0.2s'
              }}
              title="Refresh Data"
            >
              🔄
            </button>
          </div>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>Manage invoicing and collections lifecycle.</p>
        </div>
        <button 
          className="btn btn-primary" 
          disabled={selectedTrips.length === 0 || isLoading}
          onClick={handleGenerateInvoice}
          style={{ padding: '0.75rem 1.5rem' }}
        >
          {isLoading ? 'Processing...' : `Generate Invoice (${selectedTrips.length}) — ₱${totalSelected.toLocaleString()}`}
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Unbilled Trips</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.25rem 0 0 0' }}>Completed trips awaiting formal billing.</p>
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--surface-hover)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
                <th style={{ padding: '1rem 2rem', width: '50px' }}>
                  <span style={{ fontSize: '0.7rem' }}>SELECT</span>
                </th>
                <th style={{ padding: '1rem 2rem' }}>DATE</th>
                <th style={{ padding: '1rem 2rem' }}>TRIP #</th>
                <th style={{ padding: '1rem 2rem' }}>CUSTOMER</th>
                <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {uninvoicedTrips.map((trip) => (
                <tr key={trip.id} style={{ 
                  borderBottom: '1px solid var(--border)', 
                  background: selectedTrips.includes(trip.id) ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                  transition: 'background 0.2s'
                }}>
                  <td style={{ padding: '1rem 2rem' }}>
                    <input 
                      type="checkbox" 
                      className="checkbox"
                      checked={selectedTrips.includes(trip.id)} 
                      onChange={() => handleToggleTrip(trip.id)}
                    />
                  </td>
                  <td style={{ padding: '1rem 2rem', fontSize: '0.9rem', color: 'var(--muted)' }}>{new Date(trip.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 2rem', fontWeight: 700 }}>{trip.trip_number} ({trip.module_type})</td>
                  <td style={{ padding: '1rem 2rem' }}>{trip.customers?.name || 'Unknown'}</td>
                  <td style={{ padding: '1rem 2rem', textAlign: 'right', fontWeight: 800, color: 'var(--primary)' }}>₱{Number(trip.rate_amount).toLocaleString()}</td>
                </tr>
              ))}
              {uninvoicedTrips.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={5} style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--muted)' }}>🎉 All trips are currently billed!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Recent Invoices</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.25rem 0 0 0' }}>Live collection status and payments.</p>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--surface-hover)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
                <th style={{ padding: '1rem 2rem' }}>INVOICE</th>
                <th style={{ padding: '1rem 2rem' }}>STATUS</th>
                <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1.5rem 2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem' }}>{inv.invoice_number}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{inv.customers?.name || 'Unknown'}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Created {new Date(inv.created_at).toLocaleDateString()}</div>
                      </div>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.65rem' }}
                        onClick={() => setSelectedInvoice(inv)}
                      >
                        🔍 View Detail
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '1.5rem 2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <span style={{ 
                        display: 'inline-block',
                        width: 'fit-content',
                        padding: '0.25rem 0.75rem', 
                        background: inv.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)', 
                        color: inv.status === 'Paid' ? 'var(--secondary)' : 'var(--primary)',
                        borderRadius: 'var(--radius-xl)',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        textTransform: 'uppercase'
                      }}>
                        {inv.status}
                      </span>
                      {inv.status !== 'Paid' && (
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.65rem', border: '1px solid var(--secondary)', color: 'var(--secondary)' }}
                          onClick={() => handleMarkPaid(inv.id)}
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '1.5rem 2rem', textAlign: 'right', fontWeight: 800, fontSize: '1.1rem' }}>₱{Number(inv.total_amount).toLocaleString()}</td>
                </tr>
              ))}
              {invoices.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={3} style={{ padding: '5rem 2rem', textAlign: 'center', color: 'var(--muted)' }}>No invoices generated yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
