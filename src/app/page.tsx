"use client";

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '../store/authStore';
import { 
  LayoutDashboard, 
  Fuel, 
  Truck, 
  Users, 
  UserSquare2, 
  Scale, 
  Receipt, 
  FileText, 
  BookOpen, 
  Settings2,
  LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useTripStore } from '../store/tripStore';
import { useVehicleStore } from '../store/vehicleStore';

export default function AppDashboard() {
  const { user, role } = useAuthStore();
  const { trips, fetchTrips } = useTripStore();
  const { vehicles, fetchVehicles } = useVehicleStore();

  React.useEffect(() => {
    fetchTrips();
    fetchVehicles();
  }, [fetchTrips, fetchVehicles]);

  const activeTrips = trips.filter(t => t.status !== 'Completed').length;
  const todayRevenue = trips.filter(t => t.status === 'Completed').reduce((sum, t) => sum + (Number(t.rate_amount) || 0), 0);
  const totalVehicles = vehicles.length;

  const stats = [
    { name: 'Active Movements', value: activeTrips, icon: LayoutDashboard, color: '#3b82f6', label: 'Trips in Progress' },
    { name: 'Fleet Readiness', value: totalVehicles, icon: Truck, color: '#10b981', label: 'Total Vehicles' },
    { name: 'Daily Revenue', value: `₱${(todayRevenue / 1000).toFixed(0)}k`, icon: Receipt, color: '#f59e0b', label: 'Completed Today' },
    { name: 'Fuel Efficiency', value: '94%', icon: Fuel, color: '#ec4899', label: 'Average Economy' },
  ];

  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <div style={{ marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, margin: 0, letterSpacing: '-0.02em', color: 'var(--foreground)' }}>
          Operations Dashboard
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.2rem', fontWeight: 500, marginTop: '0.5rem' }}>
          Welcome back to the Command Center, <span style={{ color: 'var(--primary)', fontWeight: 800 }}>{user?.email?.split('@')[0]}</span>
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', borderLeft: `6px solid ${stat.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ background: `${stat.color}15`, padding: '0.75rem', borderRadius: '12px' }}>
                <stat.icon size={24} color={stat.color} />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {stat.label}
              </span>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--foreground)' }}>{stat.value}</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--muted)', marginTop: '0.25rem' }}>{stat.name}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', background: 'linear-gradient(135deg, var(--glass-bg), rgba(245, 158, 11, 0.03))' }}>
        <img 
          src="/mht-logo.png" 
          alt="MH Transport Logo" 
          style={{ height: '120px', marginBottom: '2rem', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.05))' }} 
        />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.2em', margin: 0 }}>
          M.H. Tan Transport and Services
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '1rem', marginTop: '1rem', maxWidth: '600px', margin: '1rem auto 0' }}>
          Real-time logistics management and automated double-entry accounting system. 
          Monitor your fleet, manage personnel, and track financials with precision.
        </p>
      </div>
    </div>
  );
}
