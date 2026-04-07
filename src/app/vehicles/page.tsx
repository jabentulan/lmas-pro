"use client";

import React, { useState, useEffect } from 'react';
import { useVehicleStore } from '../../store/vehicleStore';
import { usePersonnelStore } from '../../store/driverStore';

export default function VehiclesPage() {
  const { vehicles, fetchVehicles, addVehicle, deleteVehicle, updateVehicle, isLoading } = useVehicleStore();
  const { personnel, fetchPersonnel } = usePersonnelStore();
  
  const [isModalOpen, setModalOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    plate_no: '',
    type: 'Trailer',
    status: 'Active',
    current_driver_id: ''
  });

  useEffect(() => {
    fetchVehicles();
    fetchPersonnel();
  }, [fetchVehicles, fetchPersonnel]);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addVehicle(newVehicle);
      setModalOpen(false);
      setNewVehicle({ plate_no: '', type: 'Trailer', status: 'Active', current_driver_id: '' });
    } catch (err) {
      alert("Error adding vehicle. Please check if Plate No is unique.");
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Maintenance' : 'Active';
    await updateVehicle(id, { status: nextStatus });
  };

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Fleet Management</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Manage trucks and assigned drivers.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Add Vehicle
        </button>
      </header>

      {isLoading && vehicles.length === 0 && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading fleet data...</div>
      )}

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>PLATE NO</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>TYPE</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>STATUS</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>ASSIGNED DRIVER</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700, textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="row-hover" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }}>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 800, color: 'var(--foreground)' }}>{v.plate_no}</td>
                <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)' }}>{v.type}</td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <span 
                    onClick={() => toggleStatus(v.id, v.status)}
                    style={{ 
                      padding: '0.4rem 0.8rem', 
                      background: v.status === 'Active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                      color: v.status === 'Active' ? 'var(--secondary)' : 'var(--cip-color)', 
                      borderRadius: 'var(--radius-xl)', 
                      fontSize: '0.75rem', 
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: v.status === 'Active' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                    }}
                  >
                    {v.status}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 600 }}>
                  {v.drivers?.name || <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>None Assigned</span>}
                </td>
                <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.4rem 1rem', fontSize: '0.75rem', marginRight: '0.5rem' }}
                    onClick={() => toggleStatus(v.id, v.status)}
                  >
                    Toggle Status
                  </button>
                  <button 
                    style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', opacity: 0.5 }}
                    onClick={() => { if(confirm('Delete vehicle?')) deleteVehicle(v.id); }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {vehicles.length === 0 && !isLoading && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
            No vehicles found in the fleet.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>Add New Vehicle</h2>
            <form onSubmit={handleAddVehicle}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>PLATE NUMBER</label>
                <input 
                  type="text" 
                  placeholder="TX-1234" 
                  value={newVehicle.plate_no} 
                  onChange={e => setNewVehicle({...newVehicle, plate_no: e.target.value})} 
                  required 
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>VEHICLE TYPE</label>
                <select 
                  value={newVehicle.type} 
                  onChange={e => setNewVehicle({...newVehicle, type: e.target.value})} 
                  required
                >
                  <option>Trailer</option>
                  <option>6-Wheeler Wingvan</option>
                  <option>10-Wheeler Wingvan</option>
                  <option>Straight Truck</option>
                  <option>Tractor Head</option>
                </select>
              </div>
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>ASSIGN DEFAULT DRIVER (OPTIONAL)</label>
                <select 
                  value={newVehicle.current_driver_id} 
                  onChange={e => setNewVehicle({...newVehicle, current_driver_id: e.target.value})}
                >
                  <option value="">No driver assigned</option>
                  {personnel.filter(p => p.role === 'Driver').map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }} onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .row-hover:hover {
          background: var(--surface-hover);
        }
      `}</style>
    </div>
  );
}
