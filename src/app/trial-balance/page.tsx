"use client";

import React, { useEffect } from 'react';
import { useAccountingStore } from '../../store/accountingStore';
import { useAuthStore } from '../../store/authStore';

export default function TrialBalance() {
  const { trialBalance, fetchTrialBalance, isLoading } = useAccountingStore();
  const { role } = useAuthStore();

  useEffect(() => {
    fetchTrialBalance();
  }, [fetchTrialBalance]);

  if (role !== 'Admin' && role !== 'Accountant') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>You do not have permission to view the Trial Balance.</p>
      </div>
    );
  }

  const totalDebits = trialBalance.reduce((sum, item) => sum + Number(item.total_debit), 0);
  const totalCredits = trialBalance.reduce((sum, item) => sum + Number(item.total_credit), 0);
  const isHealthy = Math.abs(totalDebits - totalCredits) < 0.01;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.025em' }}>Trial Balance</h1>
        <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0', fontSize: '1.1rem' }}>Live summary of all account balances across the ledger.</p>
      </header>

      {isLoading && trialBalance.length === 0 && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>Loading financial data...</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>TOTAL DEBITS</div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary)' }}>₱{totalDebits.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>TOTAL CREDITS</div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>₱{totalCredits.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>CODE</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>ACCOUNT NAME</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700 }}>TYPE</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700, textAlign: 'right' }}>DEBIT</th>
              <th style={{ padding: '1.25rem 2rem', fontWeight: 700, textAlign: 'right' }}>CREDIT</th>
            </tr>
          </thead>
          <tbody>
            {trialBalance.map((account) => (
              <tr key={account.code} className="row-hover" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.3s' }}>
                <td style={{ padding: '1.25rem 2rem', fontFamily: 'monospace', fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>{account.code}</td>
                <td style={{ padding: '1.25rem 2rem', fontWeight: 700, color: '#fff' }}>{account.name}</td>
                <td style={{ padding: '1.25rem 2rem' }}>
                  <span style={{ 
                    padding: '0.4rem 0.8rem', 
                    background: 'rgba(255,255,255,0.05)', 
                    borderRadius: 'var(--radius-xl)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: account.type === 'Asset' ? 'var(--primary)' : account.type === 'Revenue' ? 'var(--secondary)' : 'var(--muted)'
                  }}>
                    {account.type}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 2rem', textAlign: 'right', fontWeight: 700, color: '#fff' }}>
                  {Number(account.total_debit) > 0 ? `₱${Number(account.total_debit).toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                </td>
                <td style={{ padding: '1.25rem 2rem', textAlign: 'right', fontWeight: 700, color: '#fff' }}>
                  {Number(account.total_credit) > 0 ? `₱${Number(account.total_credit).toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--surface-hover)', fontWeight: 800, fontSize: '1.1rem' }}>
              <td colSpan={3} style={{ padding: '2rem', textAlign: 'right' }}>TOTALS</td>
              <td style={{ padding: '2rem', textAlign: 'right', color: 'var(--primary)' }}>
                ₱{totalDebits.toLocaleString(undefined, {minimumFractionDigits: 2})}
              </td>
              <td style={{ padding: '2rem', textAlign: 'right', color: 'var(--secondary)' }}>
                ₱{totalCredits.toLocaleString(undefined, {minimumFractionDigits: 2})}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      
      {isHealthy ? (
        <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <span style={{ fontSize: '1.5rem' }}>✓</span> The General Ledger is perfectly balanced and in equilibrium.
        </div>
      ) : (
        <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <span style={{ fontSize: '1.5rem' }}>⚠</span> Warning: The Trial Balance is out of equilibrium by ₱{Math.abs(totalDebits - totalCredits).toLocaleString()}.
        </div>
      )}

      <style jsx>{`
        .row-hover:hover {
          background: rgba(255,255,255,0.03);
        }
      `}</style>
    </div>
  );
}
