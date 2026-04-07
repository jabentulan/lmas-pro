import React from 'react';

const MOCK_JOURNALS = [
  { id: 'JE-1001', date: '2026-04-06 08:30 AM', desc: 'Trip Completed - CIP HLXU1234567', debitAcct: '1200 - Accounts Receivable', creditAcct: '4100 - Freight Income', amount: 15000.00 },
  { id: 'JE-1002', date: '2026-04-06 08:30 AM', desc: 'Driver Pay Accrual - Trip HLXU1234567', debitAcct: '5200 - Driver Pay Expense', creditAcct: '2100 - Accounts Payable', amount: 1200.00 },
  { id: 'JE-1003', date: '2026-04-06 09:15 AM', desc: 'Fuel Refill - TX-4522', debitAcct: '5100 - Fuel Expense', creditAcct: '1010 - Cash in Bank', amount: 4500.00 },
];

export default function JournalEntriesPage() {
  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Journal Entries</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>Automated and manual ledger postings.</p>
        </div>
        <button className="btn btn-primary">
          + Manual Entry
        </button>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {MOCK_JOURNALS.map(entry => (
          <div key={entry.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <div>
                <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1.125rem' }}>{entry.id}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{entry.date}</div>
              </div>
              <div style={{ fontWeight: 600 }}>{entry.desc}</div>
            </div>
            
            <table style={{ width: '100%', fontSize: '0.875rem' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '0.5rem 0', fontWeight: 600 }}>{entry.debitAcct}</td>
                  <td style={{ padding: '0.5rem 0', textAlign: 'right', color: 'var(--foreground)' }}>₱{entry.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td style={{ padding: '0.5rem 0', textAlign: 'right', color: 'var(--muted)' }}>-</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem 0', paddingLeft: '2rem' }}>{entry.creditAcct}</td>
                  <td style={{ padding: '0.5rem 0', textAlign: 'right', color: 'var(--muted)' }}>-</td>
                  <td style={{ padding: '0.5rem 0', textAlign: 'right', color: 'var(--foreground)' }}>₱{entry.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}
