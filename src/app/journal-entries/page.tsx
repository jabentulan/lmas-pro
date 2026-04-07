"use client";

import React, { useState, useEffect } from 'react';
import { useAccountingStore } from '../../store/accountingStore';
import { useAuthStore } from '../../store/authStore';

export default function JournalEntriesPage() {
  const { journalEntries, chartOfAccounts, fetchJournalEntries, fetchChartOfAccounts, addJournalEntry, isLoading } = useAccountingStore();
  const { role } = useAuthStore();

  const [isModalOpen, setModalOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [lines, setLines] = useState([
    { account_code: '', debit_amount: 0, credit_amount: 0 },
    { account_code: '', debit_amount: 0, credit_amount: 0 }
  ]);

  useEffect(() => {
    fetchJournalEntries();
    fetchChartOfAccounts();
  }, [fetchJournalEntries, fetchChartOfAccounts]);

  const totalDebits = lines.reduce((sum, line) => sum + (Number(line.debit_amount) || 0), 0);
  const totalCredits = lines.reduce((sum, line) => sum + (Number(line.credit_amount) || 0), 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01 && totalDebits > 0;

  const handleAddLine = () => {
    setLines([...lines, { account_code: '', debit_amount: 0, credit_amount: 0 }]);
  };

  const handleRemoveLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const handleLineChange = (index: number, field: string, value: any) => {
    const newLines = [...lines];
    const val = (field === 'debit_amount' || field === 'credit_amount') 
      ? (parseFloat(value) || 0) 
      : value;

    (newLines[index] as any)[field] = val;
    
    // Auto-clear opposite side for UX, but allow 0
    if (field === 'debit_amount' && val > 0) (newLines[index] as any).credit_amount = 0;
    if (field === 'credit_amount' && val > 0) (newLines[index] as any).debit_amount = 0;
    
    setLines(newLines);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) return alert("Journal entry must be balanced (Debits = Credits)!");

    try {
      const cleanLines = lines.map(l => ({
        account_code: l.account_code,
        debit_amount: l.debit_amount || 0,
        credit_amount: l.credit_amount || 0
      }));

      await addJournalEntry({ description, entry_date: entryDate, status: 'Posted' }, cleanLines);
      setModalOpen(false);
      setDescription('');
      setLines([{ account_code: '', debit_amount: 0, credit_amount: 0 }, { account_code: '', debit_amount: 0, credit_amount: 0 }]);
    } catch (err) {
      console.error(err);
      alert("Error saving journal entry. Please check database logs.");
    }
  };

  if (role !== 'Admin' && role !== 'Accountant') {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Access Denied</h2></div>;
  }

  return (
    <div className="animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0 }}>Journal Entries</h1>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>Manual adjustments and opening balance entries.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + New Journal Entry
        </button>
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--surface-hover)', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
              <th style={{ padding: '1rem 2rem' }}>DATE</th>
              <th style={{ padding: '1rem 2rem' }}>DESCRIPTION</th>
              <th style={{ padding: '1rem 2rem' }}>ACCOUNT DETAILS</th>
              <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>DEBIT</th>
              <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>CREDIT</th>
            </tr>
          </thead>
          <tbody>
            {journalEntries.map((entry) => (
              <tr key={entry.id} style={{ borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                <td style={{ padding: '1rem 2rem', verticalAlign: 'top', color: 'var(--muted)', fontSize: '0.9rem' }}>{new Date(entry.entry_date).toLocaleDateString()}</td>
                <td style={{ padding: '1rem 2rem', verticalAlign: 'top', fontWeight: 700 }}>{entry.description}</td>
                <td colSpan={3} style={{ padding: 0 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      {entry.journal_lines?.map((line, idx) => (
                        <tr key={idx} style={{ borderBottom: idx === entry.journal_lines.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.75rem 2rem', fontSize: '0.9rem' }}>
                            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{line.account_code}</span> — {chartOfAccounts.find(a => a.code === line.account_code)?.name || 'Unknown Account'}
                          </td>
                          <td style={{ padding: '0.75rem 2rem', textAlign: 'right', width: '150px', fontWeight: 700 }}>
                            {line.debit_amount > 0 ? `₱${line.debit_amount.toLocaleString()}` : '-'}
                          </td>
                          <td style={{ padding: '0.75rem 2rem', textAlign: 'right', width: '150px', fontWeight: 700 }}>
                            {line.credit_amount > 0 ? `₱${line.credit_amount.toLocaleString()}` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {journalEntries.length === 0 && !isLoading && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--muted)' }}>No journal entries found.</div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '2rem', maxHeight: '95vh', overflowY: 'auto', position: 'relative' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>New Journal Entry</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DESCRIPTION</label>
                  <input type="text" placeholder="e.g. Opening Balance" value={description} onChange={e => setDescription(e.target.value)} required style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>POSTING DATE</label>
                  <input type="date" value={entryDate} onChange={e => setEntryDate(e.target.value)} required style={{ width: '100%' }} />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 40px', gap: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)', fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)' }}>
                  <div>ACCOUNT</div>
                  <div style={{ textAlign: 'right' }}>DEBIT</div>
                  <div style={{ textAlign: 'right' }}>CREDIT</div>
                  <div></div>
                </div>
                {lines.map((line, index) => (
                  <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 40px', gap: '1rem', padding: '0.75rem 0', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <select required value={line.account_code} onChange={e => handleLineChange(index, 'account_code', e.target.value)} style={{ width: '100%' }}>
                      <option value="">Select Account...</option>
                      {chartOfAccounts.map(coa => (
                        <option key={coa.code} value={coa.code}>{coa.code} - {coa.name}</option>
                      ))}
                    </select>
                    <input type="number" placeholder="0.00" value={line.debit_amount || ''} onChange={e => handleLineChange(index, 'debit_amount', e.target.value)} style={{ textAlign: 'right' }} />
                    <input type="number" placeholder="0.00" value={line.credit_amount || ''} onChange={e => handleLineChange(index, 'credit_amount', e.target.value)} style={{ textAlign: 'right' }} />
                    <button type="button" onClick={() => handleRemoveLine(index)} style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}>×</button>
                  </div>
                ))}
                <button type="button" className="btn btn-secondary" style={{ marginTop: '1.5rem', padding: '0.6rem 1.25rem', fontSize: '0.8rem' }} onClick={handleAddLine}>
                  + Add Line
                </button>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Total Debits:</span>
                  <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.1rem' }}>₱{totalDebits.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Total Credits:</span>
                  <span style={{ fontWeight: 800, color: 'var(--secondary)', fontSize: '1.1rem' }}>₱{totalCredits.toLocaleString()}</span>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', background: isBalanced ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>
                  {isBalanced ? (
                    <span style={{ color: 'var(--secondary)', fontWeight: 800, fontSize: '0.85rem' }}>✓ System in Equilibrium</span>
                  ) : (
                    <span style={{ color: '#ff4444', fontWeight: 800, fontSize: '0.85rem' }}>⚠ Out of Balance: ₱{Math.abs(totalDebits - totalCredits).toLocaleString()}</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)} style={{ padding: '0.75rem 2rem' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={!isBalanced || isLoading} style={{ padding: '0.75rem 2rem' }}>Post Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
