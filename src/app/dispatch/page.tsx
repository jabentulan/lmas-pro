"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useTripStore, TripStatus, getNextStatus, ServiceType } from '../../store/tripStore';
import { useCustomerStore } from '../../store/customerStore';
import { useVehicleStore } from '../../store/vehicleStore';
import { usePersonnelStore } from '../../store/driverStore';
import { usePricingStore } from '../../store/pricingStore';

export default function DispatchBoard() {
  const { role } = useAuthStore();
  const { trips, fetchTrips, addTrip, updateTripStatus, updateTripDetails, deleteTrip, isLoading } = useTripStore();
  const { customers, fetchCustomers } = useCustomerStore();
  const { vehicles, fetchVehicles } = useVehicleStore();
  const { personnel, fetchPersonnel } = usePersonnelStore();
  const { fetchRateCards, findRate } = usePricingStore();
  
  const [filter, setFilter] = useState<ServiceType | 'All' | 'Available'>('All');
  const [isNewTripOpen, setNewTripOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Delete Protection State
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState(false);

  useEffect(() => {
    fetchTrips();
    fetchCustomers();
    fetchVehicles();
    fetchPersonnel();
    fetchRateCards();
  }, [fetchTrips, fetchCustomers, fetchVehicles, fetchPersonnel, fetchRateCards]);

  const [newTrip, setNewTrip] = useState({
    module_type: 'CIP' as ServiceType,
    customer_id: '',
    vehicle_id: '',
    driver_id: '',
    helper_id: '',
    details: '',
    rate_amount: 0
  });

  const activeCIP = trips.filter(t => t.module_type === 'CIP' && t.status !== 'Completed').length;
  const activeDomestic = trips.filter(t => t.module_type === 'Domestic' && t.status !== 'Completed').length;
  // Use rate_amount instead of amount for revenue aggregation
  const totalRevenue = trips.filter(t => t.status === 'Completed').reduce((sum, t) => sum + (Number(t.rate_amount) || 0), 0);

  const filteredTrips = useMemo(() => {
    if (filter === 'All') return trips;
    if (filter === 'Available') return [];
    return trips.filter(t => t.module_type === filter);
  }, [trips, filter]);

  // Completion Verification Modal State
  const [completionTrip, setCompletionTrip] = useState<any | null>(null);
  const [isDocsReceived, setDocsReceived] = useState(false);
  const [finalAmount, setFinalAmount] = useState(0);

  const handleStatusClick = (id: string, currentStatus: TripStatus) => {
    const next = getNextStatus(currentStatus);
    
    // If moving to COMPLETED, intercept with the verification modal
    if (next === 'Completed') {
      const trip = trips.find(t => t.id === id);
      if (trip) {
        setCompletionTrip(trip);
        setFinalAmount(Number(trip.rate_amount) || 0);
        setDocsReceived(false);
        return;
      }
    }
    
    updateTripStatus(id, next);
  };

  const confirmCompletion = async () => {
    if (!completionTrip || !isDocsReceived) return;
    
    await useTripStore.getState().completeTrip(completionTrip.id, finalAmount);
    setCompletionTrip(null);
  };

  // AUTO-POPULATE REVENUE BASED ON PRICING MASTERLIST
  useEffect(() => {
    if (newTrip.customer_id && newTrip.module_type) {
      // Find the customer name from the customers list to search by name in pricing
      const customerName = customers.find(c => c.id === newTrip.customer_id)?.name;
      if (customerName) {
        const rate = findRate(customerName, newTrip.module_type);
        if (rate !== null) {
          setNewTrip(prev => ({ ...prev, rate_amount: rate }));
        }
      }
    }
  }, [newTrip.customer_id, newTrip.module_type, findRate, customers]);

  const handleAddTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addTrip({
        ...newTrip,
        trip_number: `TRP-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Pending'
      });
      setNewTripOpen(false);
      setNewTrip({ module_type: 'CIP', customer_id: '', vehicle_id: '', driver_id: '', helper_id: '', details: '', rate_amount: 0 });
    } catch (err: any) {
      alert(`Dispatch Error: ${err.message || 'Check all required fields.'}`);
    }
  };

  const confirmDelete = async () => {
    if (deletePassword === 'admin123' && deleteId) {
      await deleteTrip(deleteId);
      setDeleteId(null);
      setDeletePassword('');
      setDeleteError(false);
    } else {
      setDeleteError(true);
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Dispatch Board</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Operational nerve center for fleet movements.</p>
        </div>
        <button 
          className="btn btn-primary" 
          style={{ padding: '0.75rem 1.75rem', boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)' }}
          onClick={() => setNewTripOpen(true)}
        >
          + New Trip
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div 
          className={`glass-panel clickable-card ${filter === 'CIP' ? 'active-card' : ''}`}
          onClick={() => setFilter(filter === 'CIP' ? 'All' : 'CIP')}
          style={{ cursor: 'pointer', transition: 'all 0.3s ease', borderLeft: '4px solid var(--cip-color)' }}
        >
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ACTIVE CIP</div>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--cip-color)', margin: '0.5rem 0' }}>{activeCIP}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>International Operations</div>
        </div>

        <div 
          className={`glass-panel clickable-card ${filter === 'Domestic' ? 'active-card' : ''}`}
          onClick={() => setFilter(filter === 'Domestic' ? 'All' : 'Domestic')}
          style={{ cursor: 'pointer', transition: 'all 0.3s ease', borderLeft: '4px solid var(--domestic-color)' }}
        >
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ACTIVE DOMESTIC</div>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--domestic-color)', margin: '0.5rem 0' }}>{activeDomestic}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Local Terminal Pickups</div>
        </div>

        <div 
          className="glass-panel"
          style={{ borderLeft: '4px solid var(--muted)' }}
        >
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>AVAILABLE TRUCKS</div>
          <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--foreground)', margin: '0.5rem 0' }}>8</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>Ready for Dispatch</div>
        </div>

        {role !== 'Dispatcher' && (
          <div className="glass-panel" style={{ borderLeft: '4px solid var(--secondary)' }}>
            <div style={{ color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>TODAY'S REVENUE</div>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--secondary)', margin: '0.5rem 0' }}>₱{(totalRevenue / 1000).toFixed(0)}k</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Completed trip value</div>
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Live Tracking</h2>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>FILTER:</span>
            {['All', 'CIP', 'Domestic'].map((f) => (
              <button 
                key={f}
                onClick={() => setFilter(f as any)}
                style={{ 
                  padding: '0.4rem 1rem', 
                  background: filter === f ? 'var(--primary)' : 'var(--surface-hover)', 
                  border: 'none',
                  borderRadius: 'var(--radius-xl)', 
                  fontSize: '0.75rem', 
                  fontWeight: 700,
                  color: filter === f ? 'var(--on-primary)' : 'var(--muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        
        {isLoading && trips.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Monitoring fleet movements...</div>
        )}

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Trip ID</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Type</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Vehicle / Team</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Details</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>Status</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTrips.map((trip) => (
              <tr key={trip.id} className="row-hover" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }}>
                <td style={{ padding: '1.25rem 2rem' }}>
                  {editingId === trip.id ? (
                    <input 
                      type="text" 
                      defaultValue={trip.trip_number} 
                      className="inline-edit"
                      onBlur={(e) => { updateTripDetails(trip.id, { trip_number: e.target.value }); setEditingId(null); }}
                      autoFocus
                    />
                  ) : (
                    <div style={{ fontWeight: 800, color: '#fff', cursor: 'pointer' }} onClick={() => setEditingId(trip.id)}>{trip.trip_number}</div>
                  )}
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <span style={{ 
                    color: trip.module_type === 'CIP' ? 'var(--cip-color)' : 'var(--domestic-color)', 
                    fontWeight: 800, 
                    fontSize: '0.75rem',
                    background: trip.module_type === 'CIP' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(14, 165, 233, 0.1)',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '4px'
                  }}>
                    {trip.module_type}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <div onClick={() => setEditingId(trip.id)} style={{ cursor: 'pointer' }}>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{trip.vehicles?.plate_no}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span>D: {trip.drivers?.name || 'Unassigned'}</span>
                      <span style={{ opacity: 0.3 }}>•</span>
                      <span>H: {trip.helpers?.name || trip.helper_name || 'No Helper'}</span>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  {editingId === trip.id ? (
                    <input 
                      type="text" 
                      defaultValue={trip.details} 
                      style={{ width: '100%' }}
                      onBlur={(e) => { updateTripDetails(trip.id, { details: e.target.value }); setEditingId(null); }}
                    />
                  ) : (
                    <div style={{ color: 'var(--muted)', fontSize: '0.9rem', cursor: 'pointer' }} onClick={() => setEditingId(trip.id)}>{trip.details}</div>
                  )}
                </td>
                <td style={{ padding: '1.25rem 2rem' }}>
                   <div 
                    onClick={() => handleStatusClick(trip.id, trip.status)}
                    style={{ 
                      display: 'inline-flex', 
                      padding: '0.5rem 1rem', 
                      background: trip.status === 'Completed' ? 'rgba(16, 185, 129, 0.2)' : 
                                  trip.status === 'En Route' ? 'rgba(59, 130, 246, 0.2)' : 
                                  trip.status === 'Arrived' ? 'rgba(139, 92, 246, 0.2)' : 'var(--surface-hover)', 
                      color: trip.status === 'Completed' ? 'var(--secondary)' : 
                             trip.status === 'En Route' ? 'var(--primary)' : 
                             trip.status === 'Arrived' ? '#a78bfa' : 'var(--muted)', 
                      borderRadius: 'var(--radius-xl)', 
                      fontSize: '0.75rem', 
                      fontWeight: 800,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      userSelect: 'none',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                   >
                    {trip.status}
                  </div>
                </td>
                <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}>
                  <button 
                    onClick={() => setDeleteId(trip.id)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      color: 'rgba(255,255,255,0.2)', 
                      cursor: 'pointer',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.color = '#ff4444'}
                    onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.2)'}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 9h4m-4-4h4"/></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredTrips.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
            No active trips found for this filter.
          </div>
        )}
      </div>

      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 110 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', textAlign: 'center', border: '1px solid rgba(255, 68, 68, 0.3)' }}>
            <div style={{ background: 'rgba(255, 68, 68, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ff4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Confirm Deletion</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>This action is permanent. Please enter the administrator password to proceed.</p>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <input 
                type="password" 
                placeholder="Enter password" 
                value={deletePassword}
                onChange={e => { setDeletePassword(e.target.value); setDeleteError(false); }}
                className="inline-edit"
                style={{ 
                  textAlign: 'center', 
                  fontSize: '1.1rem', 
                  letterSpacing: '0.2rem',
                  width: '100%',
                  border: deleteError ? '1px solid #ff4444' : '1px solid var(--border)'
                }}
                autoFocus
                onKeyDown={e => e.key === 'Enter' && confirmDelete()}
              />
              {deleteError && <div style={{ color: '#ff4444', fontSize: '0.75rem', marginTop: '0.5rem', fontWeight: 600 }}>Incorrect administrator password.</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => { setDeleteId(null); setDeletePassword(''); setDeleteError(false); }}>Cancel</button>
              <button className="btn btn-primary" style={{ background: '#ff4444', padding: '0.5rem' }} onClick={confirmDelete}>Delete Record</button>
            </div>
          </div>
        </div>
      )}

      {isNewTripOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '650px', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>Dispatch New Trip</h2>
            <form onSubmit={handleAddTrip}>
              <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>MODULE</label>
                  <select value={newTrip.module_type} onChange={(e) => setNewTrip({...newTrip, module_type: e.target.value as ServiceType})} required>
                    <option value="CIP">International (CIP)</option>
                    <option value="Domestic">Domestic Terminal</option>
                    <option value="Charter">Monthly / Charter</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>CUSTOMER</label>
                  <select required value={newTrip.customer_id} onChange={(e) => setNewTrip({...newTrip, customer_id: e.target.value})}>
                    <option value="">Select Customer...</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>ASSIGN VEHICLE</label>
                <select required value={newTrip.vehicle_id} onChange={e => setNewTrip({...newTrip, vehicle_id: e.target.value})}>
                  <option value="">Select Vehicle...</option>
                  {vehicles.filter(v => v.status === 'Active').map(v => (
                    <option key={v.id} value={v.id}>{v.plate_no} ({v.type})</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DRIVER NAME</label>
                  <select required value={newTrip.driver_id} onChange={e => setNewTrip({...newTrip, driver_id: e.target.value})}>
                    <option value="">Select Driver...</option>
                    {personnel.filter(p => p.role === 'Driver' && p.status === 'Available').map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>HELPER NAME</label>
                  <select required value={newTrip.helper_id} onChange={e => setNewTrip({...newTrip, helper_id: e.target.value})}>
                    <option value="">Select Helper...</option>
                    {personnel.filter(p => p.role === 'Helper' && p.status === 'Available').map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>ESTIMATED REVENUE (PHP)</label>
                <input 
                  type="number" 
                  value={newTrip.rate_amount} 
                  onChange={e => setNewTrip({...newTrip, rate_amount: Number(e.target.value)})}
                  placeholder="0.00"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: '#fff' }}
                />
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>TRIP DETAILS / CARGO</label>
                <textarea 
                  placeholder={newTrip.module_type === 'CIP' ? 'Container No, Gate Pass...' : 'Origin to Destination...'} 
                  value={newTrip.details} 
                  onChange={e => setNewTrip({...newTrip, details: e.target.value})}
                  rows={3}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: '#fff' }}
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.75rem 2rem' }} onClick={() => setNewTripOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Confirm Dispatch</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {completionTrip && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 120 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', border: '1px solid var(--secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', padding: '0.75rem', borderRadius: '12px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>Verify Completion</h2>
            </div>
            
            <p style={{ color: 'var(--muted)', marginBottom: '2rem' }}>
              You are marking Trip <span style={{ color: 'var(--foreground)', fontWeight: 700 }}>{completionTrip.trip_number}</span> as completed. This will trigger formal revenue recognition and driver payroll.
            </p>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--surface-hover)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={isDocsReceived} 
                  onChange={e => setDocsReceived(e.target.checked)}
                  style={{ width: '20px', height: '20px', accentColor: 'var(--secondary)' }}
                />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>I confirm all POD / Gate Pass documents are received.</span>
              </label>
            </div>

            <div style={{ marginBottom: '2.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>FINAL SETTLED REVENUE (PHP)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--muted)' }}>₱</span>
                <input 
                  type="number" 
                  value={finalAmount} 
                  onChange={e => setFinalAmount(Number(e.target.value))}
                  style={{ width: '100%', padding: '1rem 1rem 1rem 2.5rem', borderRadius: '12px', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--foreground)', fontSize: '1.25rem', fontWeight: 800 }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setCompletionTrip(null)}>Cancel</button>
              <button 
                className="btn btn-primary" 
                disabled={!isDocsReceived}
                style={{ background: isDocsReceived ? 'var(--secondary)' : 'var(--muted)', opacity: isDocsReceived ? 1 : 0.5 }}
                onClick={confirmCompletion}
              >
                Post to Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .clickable-card:hover {
          transform: translateY(-5px);
          background: var(--surface-hover);
          box-shadow: var(--glass-shadow);
        }
        .active-card {
          background: rgba(245, 158, 11, 0.08) !important;
          border: 1px solid var(--primary) !important;
        }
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
          font-size: inherit;
          font-weight: inherit;
        }
      `}</style>
    </div>
  );
}
