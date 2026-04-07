"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { useCustomerStore } from '../../store/customerStore';

export default function PricingManagement() {
  const { role, user } = useAuthStore();
  const { customers } = useCustomerStore();
  const router = useRouter();
  
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    customer_id: '',
    service_type: 'CIP',
    origin: '',
    destination: '',
    amount: ''
  });

  useEffect(() => {
    // RBAC Guard
    if (role !== 'Admin') {
      router.push('/');
      return;
    }
    
    fetchRateCards();
  }, [role, router]);

  const fetchRateCards = async () => {
    try {
      setIsLoading(true);
      const data = await api.getRateCards();
      setRateCards(data || []);
    } catch (error) {
      console.error('Error fetching rate cards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      if (editingId) {
        await api.updateRateCard(editingId, payload);
      } else {
        await api.addRateCard(payload);
      }
      
      setModalOpen(false);
      setEditingId(null);
      setFormData({ customer_id: '', service_type: 'CIP', origin: '', destination: '', amount: '' });
      fetchRateCards();
    } catch (error) {
      console.error('Error saving rate card:', error);
      alert('Failed to save rate card. Please check your data.');
    }
  };

  const handleEdit = (rate: any) => {
    setEditingId(rate.id);
    setFormData({
      customer_id: rate.customer_id,
      service_type: rate.service_type,
      origin: rate.origin || '',
      destination: rate.destination || '',
      amount: rate.amount.toString()
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this price record?')) return;
    try {
      await api.deleteRateCard(id);
      fetchRateCards();
    } catch (error) {
      console.error('Error deleting rate card:', error);
    }
  };

  if (role !== 'Admin') return null;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Pricing Management</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Manage service rates and customer-specific pricing.</p>
        </div>
        <button 
          className="btn btn-primary" 
          style={{ padding: '0.75rem 1.75rem', boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)' }}
          onClick={() => { setModalOpen(true); setEditingId(null); setFormData({ customer_id: '', service_type: 'CIP', origin: '', destination: '', amount: '' }); }}
        >
          + Add Rate record
        </button>
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Customer</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Service Type</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Route (Origin → Dest)</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Amount</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading rates...</td></tr>
            ) : rateCards.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>No rate cards found. Start by adding one.</td></tr>
            ) : (
              rateCards.map((rate) => (
                <tr key={rate.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }} onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.03)'} onMouseOut={e => e.currentTarget.style.background='transparent'}>
                  <td style={{ padding: '1.25rem 2rem' }}>
                    <div style={{ fontWeight: 800, color: '#fff' }}>{rate.customers?.name || 'Unknown Customer'}</div>
                  </td>
                  <td style={{ padding: '1.25rem 2rem' }}>
                    <span style={{ 
                       color: rate.service_type === 'CIP' ? 'var(--cip-color)' : rate.service_type === 'Domestic' ? 'var(--domestic-color)' : 'var(--secondary)', 
                       fontWeight: 800, 
                       fontSize: '0.75rem',
                       background: 'rgba(255,255,255,0.05)',
                       padding: '0.25rem 0.6rem',
                       borderRadius: '4px'
                    }}>
                      {rate.service_type}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)' }}>
                    {rate.origin || 'Any'} → {rate.destination || 'Any'}
                  </td>
                  <td style={{ padding: '1.25rem 2rem' }}>
                    <div style={{ fontWeight: 800, color: 'var(--secondary)', fontSize: '1.1rem' }}>₱{rate.amount.toLocaleString()}</div>
                  </td>
                  <td style={{ padding: '1.25rem 2rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} onClick={() => handleEdit(rate)}>Edit</button>
                      <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', color: '#ff4444' }} onClick={() => handleDelete(rate.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>{editingId ? 'Edit Rate Record' : 'Add New Rate record'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>CUSTOMER</label>
                <select 
                  value={formData.customer_id} 
                  onChange={(e) => setFormData({...formData, customer_id: e.target.value})} 
                  required
                >
                  <option value="">Select Customer...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>SERVICE TYPE</label>
                  <select value={formData.service_type} onChange={e => setFormData({...formData, service_type: e.target.value})}>
                    <option value="CIP">International (CIP)</option>
                    <option value="Domestic">Domestic Terminal</option>
                    <option value="Charter">Charter / Monthly</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>RATE AMOUNT (₱)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={formData.amount} 
                    onChange={e => setFormData({...formData, amount: e.target.value})} 
                    placeholder="0.00"
                    required 
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>ORIGIN</label>
                  <input type="text" placeholder="e.g. Cebu Pier" value={formData.origin} onChange={e => setFormData({...formData, origin: e.target.value})} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DESTINATION</label>
                  <input type="text" placeholder="e.g. Danao City" value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.75rem 2rem' }} onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Save Rate record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
