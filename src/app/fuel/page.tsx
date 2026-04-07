"use client";

import React, { useState, useEffect } from 'react';
import { useFuelStore } from '../../store/fuelStore';
import { useVehicleStore } from '../../store/vehicleStore';
import { usePersonnelStore } from '../../store/driverStore';

export default function FuelTrackingPage() {
  const { fuelLogs, fetchFuelLogs, addFuelLog, isLoading } = useFuelStore();
  const { vehicles, fetchVehicles } = useVehicleStore();
  const { personnel, fetchPersonnel } = usePersonnelStore();
  
  const [isModalOpen, setModalOpen] = useState(false);
  const [newLog, setNewLog] = useState({
    vehicle_id: '',
    driver_id: '',
    station: '',
    liters: 0,
    amount: 0,
    odometer_reading: 0,
    fill_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchFuelLogs();
    fetchVehicles();
    fetchPersonnel();
  }, [fetchFuelLogs, fetchVehicles, fetchPersonnel]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addFuelLog(newLog);
      setModalOpen(false);
      setNewLog({
        vehicle_id: '',
        driver_id: '',
        station: '',
        liters: 0,
        amount: 0,
        odometer_reading: 0,
        fill_date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      alert("Error logging fuel purchase.");
    }
  };

  // Calculate Stats
  const totalCost = fuelLogs.reduce((acc, log) => acc + Number(log.amount), 0);
  const totalLiters = fuelLogs.reduce((acc, log) => acc + Number(log.liters), 0);
  
  // Calculate Avg Efficiency (Km/L)
  // This is a bit complex as it needs previous odometer readings for each truck.
  // For now, we'll show a simplified average if possible, or just a placeholder.
  const avgEfficiency = totalLiters > 0 ? (totalCost / totalLiters).toFixed(2) : '0.00'; 

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Fuel Tracking</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Monitor consumption and automated expense posting.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Log Fuel Purchase
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Total Fuel Cost (Overall)</p>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary)' }}>₱{totalCost.toLocaleString()}</div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Total Liters</p>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>{totalLiters.toLocaleString()} L</div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Avg Price/Liter</p>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--cip-color)' }}>₱{avgEfficiency}</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <h3 style={{ padding: '1.5rem 2rem', margin: 0, borderBottom: '1px solid var(--border)', fontSize: '1.25rem', fontWeight: 700 }}>Fuel History</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>DATE</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>VEHICLE</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>DRIVER</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>STATION</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>ODOMETER</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700 }}>LITERS</th>
              <th style={{ padding: '1rem 2rem', fontWeight: 700, textAlign: 'right' }}>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {fuelLogs.map((log) => (
              <tr key={log.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }} className="row-hover">
                <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)' }}>{new Date(log.fill_date).toLocaleDateString()}</td>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 800, color: '#fff' }}>{log.vehicles?.plate_no}</td>
                <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)' }}>{log.drivers?.name}</td>
                <td style={{ padding: '1.25rem 2rem', color: 'var(--muted)', fontSize: '0.9rem' }}>{log.station}</td>
                <td style={{ padding: '1.25rem 2rem', color: 'var(--primary)', fontWeight: 600 }}>{Number(log.odometer_reading).toLocaleString()} Km</td>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 600 }}>{log.liters} L</td>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 800, color: 'var(--secondary)', textAlign: 'right' }}>₱{Number(log.amount).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {fuelLogs.length === 0 && !isLoading && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
            No fuel logs found.
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>Log Fuel Purchase</h2>
            <form onSubmit={handleAddLog}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>VEHICLE</label>
                  <select required value={newLog.vehicle_id} onChange={e => setNewLog({...newLog, vehicle_id: e.target.value})}>
                    <option value="">Select Vehicle...</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plate_no}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DRIVER</label>
                  <select required value={newLog.driver_id} onChange={e => setNewLog({...newLog, driver_id: e.target.value})}>
                    <option value="">Select Personnel...</option>
                    {personnel.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>FUEL STATION</label>
                <input type="text" placeholder="Shell / Petron / Caltex" value={newLog.station} onChange={e => setNewLog({...newLog, station: e.target.value})} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>LITERS (L)</label>
                  <input type="number" step="0.01" value={newLog.liters} onChange={e => setNewLog({...newLog, liters: parseFloat(e.target.value)})} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>TOTAL AMOUNT (₱)</label>
                  <input type="number" step="0.01" value={newLog.amount} onChange={e => setNewLog({...newLog, amount: parseFloat(e.target.value)})} required />
                </div>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>CURRENT ODOMETER (KM)</label>
                <input type="number" value={newLog.odometer_reading} onChange={e => setNewLog({...newLog, odometer_reading: parseFloat(e.target.value)})} required />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }} onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>Log Purchase</button>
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
