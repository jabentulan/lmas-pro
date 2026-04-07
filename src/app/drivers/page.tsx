"use client";

import React, { useState, useEffect } from 'react';
import { usePersonnelStore } from '../../store/driverStore';

export default function PersonnelPage() {
  const { personnel, fetchPersonnel, addPersonnel, updatePersonnel, deletePersonnel, isLoading } = usePersonnelStore();
  
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newPerson, setNewPerson] = useState({
    name: '',
    license_no: '',
    role: 'Driver' as 'Driver' | 'Helper',
    status: 'Available',
    default_pay_rate: 1500
  });

  useEffect(() => {
    fetchPersonnel();
  }, [fetchPersonnel]);

  const handleAddPersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // License is only mandatory for Drivers
      if (newPerson.role === 'Driver' && !newPerson.license_no) {
        return alert("License Number is required for Drivers.");
      }
      
      await addPersonnel(newPerson);
      setModalOpen(false);
      setNewPerson({ name: '', license_no: '', role: 'Driver', status: 'Available', default_pay_rate: 1500 });
    } catch (err) {
      alert("Error adding personnel. License No must be unique if provided.");
    }
  };

  const handleUpdatePay = async (id: string, newRate: string) => {
    const rate = parseFloat(newRate) || 0;
    await updatePersonnel(id, { default_pay_rate: rate });
    setEditingId(null);
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const statuses = ['Available', 'On Trip', 'Off Duty'];
    const nextIndex = (statuses.indexOf(currentStatus) + 1) % statuses.length;
    await updatePersonnel(id, { status: statuses[nextIndex] });
  };

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Personnel Management</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Manage driver and helper profiles for MH Transport.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Add Personnel
        </button>
      </header>

      {isLoading && personnel.length === 0 && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading personnel data...</div>
      )}

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>NAME</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>ROLE</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>LICENSE / ID</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>STATUS</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>PAY RATE</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700, textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {personnel.map((p) => (
              <tr key={p.id} className="row-hover" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }}>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <div style={{ fontWeight: 800, color: 'var(--foreground)', fontSize: '1.05rem' }}>{p.name}</div>
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <span style={{ 
                    padding: '0.2rem 0.6rem', 
                    background: p.role === 'Driver' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(6, 182, 212, 0.1)',
                    color: p.role === 'Driver' ? '#a78bfa' : '#22d3ee',
                    borderRadius: '4px',
                    fontSize: '0.65rem',
                    fontWeight: 900,
                    textTransform: 'uppercase'
                  }}>
                    {p.role}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
                  {p.license_no || <span style={{ opacity: 0.3 }}>N/A</span>}
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <span 
                    onClick={() => toggleStatus(p.id, p.status)}
                    style={{ 
                      padding: '0.4rem 0.8rem', 
                      background: p.status === 'Available' ? 'rgba(16, 185, 129, 0.1)' : 
                                  p.status === 'On Trip' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.05)', 
                      color: p.status === 'Available' ? 'var(--secondary)' : 
                             p.status === 'On Trip' ? 'var(--primary)' : 'var(--muted)', 
                      borderRadius: 'var(--radius-xl)', 
                      fontSize: '0.75rem', 
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    {p.status}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  {editingId === p.id ? (
                    <input 
                      type="number" 
                      defaultValue={p.default_pay_rate} 
                      className="inline-edit"
                      style={{ width: '120px' }}
                      onBlur={(e) => handleUpdatePay(p.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdatePay(p.id, (e.target as HTMLInputElement).value)}
                      autoFocus
                    />
                  ) : (
                    <div 
                      style={{ cursor: 'pointer', fontWeight: 800, color: 'var(--secondary)', fontSize: '1.1rem' }} 
                      onClick={() => setEditingId(p.id)}
                    >
                      ₱{Number(p.default_pay_rate).toLocaleString()}
                    </div>
                  )}
                </td>
                <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 1rem', fontSize: '0.75rem', marginRight: '0.5rem' }}
                    onClick={() => setEditingId(p.id)}
                  >
                    Edit Pay
                  </button>
                  <button 
                    style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', opacity: 0.5 }}
                    onClick={() => { if(confirm('Delete personnel record?')) deletePersonnel(p.id); }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {personnel.length === 0 && !isLoading && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
            No personnel found in the masterlist.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>Add New Personnel</h2>
            <form onSubmit={handleAddPersonnel}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>FULL NAME</label>
                <input 
                  type="text" 
                  placeholder="Juan Dela Cruz" 
                  value={newPerson.name} 
                  onChange={e => setNewPerson({...newPerson, name: e.target.value})} 
                  required 
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>ROLE</label>
                <select 
                  value={newPerson.role} 
                  onChange={e => setNewPerson({...newPerson, role: e.target.value as any})}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)' }}
                >
                  <option value="Driver">Driver</option>
                  <option value="Helper">Helper</option>
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>LICENSE / ID NUMBER</label>
                <input 
                  type="text" 
                  placeholder={newPerson.role === 'Driver' ? "N01-XX-XXXXXX" : "Optional for Helpers"}
                  value={newPerson.license_no} 
                  onChange={e => setNewPerson({...newPerson, license_no: e.target.value})} 
                  required={newPerson.role === 'Driver'}
                />
              </div>
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DAILY PAY RATE (₱)</label>
                <input 
                  type="number" 
                  value={newPerson.default_pay_rate} 
                  onChange={e => setNewPerson({...newPerson, default_pay_rate: parseFloat(e.target.value)})} 
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }} onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>Save Personnel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .row-hover:hover {
          background: var(--surface-hover);
        }
        .inline-edit {
          background: var(--surface-hover);
          border: 1px solid var(--primary);
          color: var(--foreground);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: inherit;
          font-size: 1.1rem;
          font-weight: 800;
        }
      `}</style>
    </div>
  );
}
