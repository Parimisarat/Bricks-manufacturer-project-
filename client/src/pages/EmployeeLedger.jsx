import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, DollarSign, ListOrdered, Loader2 } from 'lucide-react';
import { supabase } from '../supabaseClient';

const EmployeeLedger = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLedgerData();
  }, [id]);

  const fetchLedgerData = async () => {
    setLoading(true);
    
    // Fetch employee details
    const { data: employee, error: empError } = await supabase
      .from('employees')
      .select('*')
      .eq('id', id)
      .single();

    if (empError) {
      console.error('Error fetching employee:', empError);
      setLoading(false);
      return;
    }

    // Fetch transactions
    const { data: transactions, error: txError } = await supabase
      .from('transactions')
      .select('*')
      .eq('employee_id', id)
      .order('transaction_date', { ascending: false });

    if (txError) {
      console.error('Error fetching transactions:', txError);
    }

    setData({ employee, transactions: transactions || [] });
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  const { employee, transactions } = data;

  // Calculate Running Balance
  let currentBalance = parseFloat(employee.initial_advance);
  const transactionsWithBalance = [...transactions].reverse().map(t => {
    if (t.transaction_type === 'ADVANCE') {
        currentBalance += parseFloat(t.amount);
    } else {
        currentBalance -= parseFloat(t.amount);
    }
    return { ...t, runningBalance: currentBalance };
  }).reverse();

  return (
    <div className="fade-in">
      <header className="ledger-header mb-8">
        <Link to="/" className="btn-back">
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>
        <div className="header-content mt-4">
          <div>
            <h1>{employee.name}</h1>
            <p className="subtitle">ID: {employee.employee_id || 'N/A'} • Joined: {new Date(employee.join_date).toLocaleDateString()}</p>
          </div>
          <div className="balance-summary card">
            <p className="label">Outstanding Balance</p>
            <p className={`value ${currentBalance > 15000 ? 'text-red' : 'text-green'}`}>
              ₹{currentBalance.toLocaleString()}
            </p>
          </div>
        </div>
      </header>

      <div className="card table-card">
        <div className="table-header">
          <div className="flex items-center gap-2">
            <ListOrdered size={18} className="text-primary" />
            <h2>Financial Ledger</h2>
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Debit (+)</th>
                <th>Credit (-)</th>
                <th>Running Balance</th>
              </tr>
            </thead>
            <tbody>
              {transactionsWithBalance.map(t => (
                <tr key={t.id}>
                  <td>{new Date(t.transaction_date).toLocaleDateString()}</td>
                  <td>
                    <div className="tx-desc">
                      <span className="tx-type">{t.transaction_type}</span>
                      {t.transaction_type === 'WAGE' && (
                        <span className="tx-detail">{t.bricks_produced} bricks @ ₹{t.rate}</span>
                      )}
                      {t.notes && <p className="tx-notes">{t.notes}</p>}
                    </div>
                  </td>
                  <td className="text-red">
                    {t.transaction_type === 'ADVANCE' ? `+ ₹${parseFloat(t.amount).toLocaleString()}` : '-'}
                  </td>
                  <td className="text-green">
                    {t.transaction_type !== 'ADVANCE' ? `- ₹${parseFloat(t.amount).toLocaleString()}` : '-'}
                  </td>
                  <td className="font-bold">₹{t.runningBalance.toLocaleString()}</td>
                </tr>
              ))}
              {/* Initial Advance Row */}
              <tr className="initial-row">
                <td>{new Date(employee.join_date).toLocaleDateString()}</td>
                <td><strong>Initial Advance</strong></td>
                <td className="text-red">+ ₹{parseFloat(employee.initial_advance).toLocaleString()}</td>
                <td>-</td>
                <td className="font-bold">₹{parseFloat(employee.initial_advance).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .ledger-header { margin-bottom: 2rem; }
        .btn-back { display: flex; align-items: center; gap: 0.5rem; text-decoration: none; color: var(--text-muted); font-weight: 500; transition: var(--transition); }
        .btn-back:hover { color: var(--primary); }
        .header-content { display: flex; justify-content: space-between; align-items: flex-end; }
        .balance-summary { padding: 1rem 2rem; min-width: 250px; text-align: right; }
        .text-red { color: var(--danger); }
        .text-green { color: var(--success); }
        .tx-desc { display: flex; flex-direction: column; }
        .tx-type { font-weight: 600; font-size: 0.875rem; color: var(--text-main); }
        .tx-detail { font-size: 0.75rem; color: var(--text-muted); }
        .tx-notes { font-size: 0.75rem; color: var(--primary); margin-top: 0.25rem; font-style: italic; }
        .initial-row { background: #f8fafc; border-top: 2px solid var(--border-color); }
        .items-center { display: flex; align-items: center; }
        .gap-2 { gap: 0.5rem; }
        .flex { display: flex; }
      `}} />
    </div>
  );
};

export default EmployeeLedger;
