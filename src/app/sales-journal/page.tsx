"use client";

import React, { useEffect } from 'react';
import { useAccountingStore } from '../../store/accountingStore';
import { useAuthStore } from '../../store/authStore';

export default function SalesJournal() {
  const { journalEntries, fetchJournalEntries, isLoading } = useAccountingStore();
  const { role } = useAuthStore();
  
  useEffect(() => {
    fetchJournalEntries();
  }, [fetchJournalEntries]);

  // Filter for entries that have a credit to 4100 (Freight Income)
  const salesEntries = journalEntries
    .filter(entry => entry.journal_lines.some((line: any) => line.account_code === '4100'))
    .map(entry => {
      const revenueLine = entry.journal_lines.find((l: any) => l.account_code === '4100');
      return {
        ...entry,
        amount: revenueLine ? revenueLine.credit_amount : 0
      };
    });

  const totalSalesMonth = salesEntries.reduce((sum, entry) => sum + entry.amount, 0);

  if (role !== 'Admin' && role !== 'Accountant') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>You do not have permission to view the Sales Journal.</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>Sales Journal</h1>
        <p style={{ color: 'var(--muted)', margin: 0 }}>Automated revenue recognition from completed trips.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel">
          <div style={{ color: 'var(--muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>TOTAL REVENUE (LIVE)</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>₱{totalSalesMonth.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="glass-panel">
          <div style={{ color: 'var(--muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>POSTED TRANSACTIONS</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary)' }}>{salesEntries.length}</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Revenue Recognition History</h2>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
              <th style={{ padding: '1rem 1.5rem' }}>DATE</th>
              <th style={{ padding: '1rem 1.5rem' }}>DESCRIPTION</th>
              <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>AMOUNT</th>
              <th style={{ padding: '1rem 1.5rem' }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {salesEntries.map((entry) => (
              <tr key={entry.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                <td style={{ padding: '1rem 1.5rem' }}>{new Date(entry.entry_date).toLocaleDateString()}</td>
                <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{entry.description}</td>
                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', fontWeight: 700, color: 'var(--secondary)' }}>₱{entry.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <span style={{ 
                    display: 'inline-flex', 
                    padding: '0.25rem 0.75rem', 
                    background: 'rgba(16, 185, 129, 0.1)', 
                    color: 'var(--secondary)', 
                    borderRadius: 'var(--radius-xl)', 
                    fontSize: '0.7rem', 
                    fontWeight: 800,
                    textTransform: 'uppercase'
                  }}>
                    {entry.status}
                  </span>
                </td>
              </tr>
            ))}
            {salesEntries.length === 0 && !isLoading && (
              <tr>
                <td colSpan={4} style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>
                  No revenue entries found in the ledger.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
