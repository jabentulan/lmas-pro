"use client";

import React, { useState, useEffect } from 'react';
import { useCustomerStore, Customer } from '../../store/customerStore';
import { useAuthStore } from '../../store/authStore';

export default function CustomerMasterlist() {
  const { customers, fetchCustomers, addCustomer, updateCustomer, deleteCustomer, isLoading, error } = useCustomerStore();
  const { role } = useAuthStore();
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Omit<Customer, 'id' | 'created_at'>>({
    name: '',
    contact_info: '',
    billing_address: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const canEdit = role === 'Admin' || role === 'Accountant';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateCustomer(editingId, formData);
      } else {
        await addCustomer(formData);
      }
      setModalOpen(false);
      setEditingId(null);
      setFormData({ name: '', contact_info: '', billing_address: '' });
    } catch (err) {
      console.error('Failed to save customer:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingId(customer.id);
    setFormData({
      name: customer.name,
      contact_info: customer.contact_info,
      billing_address: customer.billing_address
    });
    setModalOpen(true);
  };

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Customer Masterlist</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>Manage the primary list of service customers.</p>
        </div>
        {canEdit && (
          <button className="btn btn-primary" onClick={() => { setModalOpen(true); setEditingId(null); }}>
            + Add Customer
          </button>
        )}
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading && !isSubmitting && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading customers...</div>
        )}
        {error && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#ff4444' }}>Error: {error}</div>
        )}
        {!isLoading && customers.length === 0 && !error && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>No customers found.</div>
        )}
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.875rem', color: 'var(--muted)' }}>
              <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>NAME</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>CONTACT INFO</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>BILLING ADDRESS</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background='var(--surface-hover)'} onMouseOut={e => e.currentTarget.style.background='transparent'}>
                <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{c.name}</td>
                <td style={{ padding: '1rem 1.5rem' }}>{c.contact_info}</td>
                <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--muted)' }}>{c.billing_address}</td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleEdit(c)}>Edit</button>
                    {role === 'Admin' && (
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: '#ff4444' }} onClick={() => deleteCustomer(c.id)}>Delete</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Customer' : 'Add New Customer'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '0.5rem' }}>CUSTOMER NAME</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '0.5rem' }}>CONTACT INFO</label>
                <input type="text" value={formData.contact_info} onChange={e => setFormData({...formData, contact_info: e.target.value})} placeholder="email@example.com" required />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '0.5rem' }}>BILLING ADDRESS</label>
                <textarea 
                  value={formData.billing_address} 
                  onChange={e => setFormData({...formData, billing_address: e.target.value})} 
                  style={{ width: '100%', padding: '0.75rem', background: 'var(--input-bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--foreground)' }}
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
