import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, User, ArrowRight, TrendingDown, ClipboardList, IndianRupee } from 'lucide-react';
import { supabase } from '../supabaseClient';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);

    // Fetch employees
    const { data: empData, error: empError } = await supabase
      .from('employees')
      .select('*')
      .eq('is_active', true);

    if (empError) {
      console.error('Error fetching employees:', empError);
      setLoading(false);
      return;
    }

    // Fetch all transactions
    const { data: txData } = await supabase
      .from('transactions')
      .select('employee_id, transaction_type, amount');

    // Compute balance for each employee client-side
    const enriched = (empData || []).map(emp => {
      const empTx = (txData || []).filter(t => t.employee_id === emp.id);
      const advances = empTx.filter(t => t.transaction_type === 'ADVANCE').reduce((s, t) => s + parseFloat(t.amount), 0);
      const credits = empTx.filter(t => t.transaction_type !== 'ADVANCE').reduce((s, t) => s + parseFloat(t.amount), 0);
      const current_balance = parseFloat(emp.initial_advance) + advances - credits;
      const total_earned = empTx.filter(t => t.transaction_type === 'WAGE').reduce((s, t) => s + parseFloat(t.amount), 0);
      return { ...emp, current_balance, total_earned };
    });

    setEmployees(enriched);
    setLoading(false);
  };

  const getStatus = (balance) => {
    if (balance > 15000) return 'HIGH_RISK';
    if (balance > 0) return 'ON_TRACK';
    return 'PAID_OFF';
  };

  const getStatusBadge = (balance) => {
    const status = getStatus(balance);
    if (status === 'HIGH_RISK') return <span className="status-chip chip-red">High Risk</span>;
    if (status === 'ON_TRACK') return <span className="status-chip chip-yellow">On Track</span>;
    return <span className="status-chip chip-green">Paid Off</span>;
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase());
    const status = getStatus(emp.current_balance);
    const matchesFilter = statusFilter === 'ALL' || status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const totalAdvance = employees.reduce((sum, emp) => sum + parseFloat(emp.current_balance || 0), 0);

  return (
    <div className="dashboard-container fade-in">
      <header className="dashboard-header">
        <div className="header-title">
          <h1>Factory Dashboard</h1>
          <p className="subtitle">Managing {employees.length} active workers</p>
        </div>
        
        <div className="summary-card card shadow-sm">
          <div className="stat-info">
            <span className="label">Total Outstanding Advance</span>
            <p className="value">₹{totalAdvance.toLocaleString()}</p>
          </div>
          <div className="stat-icon-bg">
            <IndianRupee size={24} />
          </div>
        </div>
      </header>

      <div className="main-actions">
        <div className="search-group card shadow-sm">
          <Search size={20} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by worker name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group card shadow-sm">
          <Filter size={20} className="filter-icon" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="HIGH_RISK">High Risk</option>
            <option value="ON_TRACK">On Track</option>
            <option value="PAID_OFF">Paid Off</option>
          </select>
        </div>
      </div>

      {filteredEmployees.length > 0 ? (
        <div className="worker-grid">
          {filteredEmployees.map(emp => (
            <Link key={emp.id} to={`/ledger/${emp.id}`} className="worker-card card shadow-sm interactive hover-up animate-in">
              <div className="worker-card-header">
                <div className="worker-avatar">
                  <User size={24} />
                </div>
                <div className="worker-main-info">
                  <h3>{emp.name}</h3>
                  {getStatusBadge(emp.current_balance)}
                </div>
              </div>

              <div className="worker-stats">
                <div className="stat-item">
                  <span className="stat-label">Initially Given</span>
                  <span className="stat-value">₹{parseFloat(emp.initial_advance).toLocaleString()}</span>
                </div>
                <div className="stat-item highlight">
                  <span className="stat-label">Remaining Balance</span>
                  <span className="stat-value">₹{parseFloat(emp.current_balance).toLocaleString()}</span>
                </div>
              </div>

              <div className="worker-card-footer">
                <div className="performance-hint">
                  <TrendingDown size={14} className="icon-muted" />
                  <span>Earned: ₹{parseFloat(emp.total_earned).toLocaleString()}</span>
                </div>
                <div className="action-hint">
                  <span>View Ledger</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : !loading && (
        <div className="empty-state-full animate-in">
          <ClipboardList size={64} className="icon-muted" />
          <div className="empty-content">
            <h3>No Workers Found</h3>
            <p>We couldn't find any workers matching your current filters</p>
            <button className="btn btn-primary" onClick={() => {setSearchQuery(''); setStatusFilter('ALL');}}>
              Reset All Filters
            </button>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .dashboard-container {
          padding-bottom: 4rem;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          gap: 2rem;
        }
        
        .header-title h1 { font-size: 2.25rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.25rem; }
        .header-title .subtitle { color: var(--text-muted); font-size: 1rem; }

        .summary-card {
          flex: 0 0 350px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 2rem;
          background: linear-gradient(135deg, white 0%, #f8fafc 100%);
          border-left: 4px solid var(--primary);
        }
        .summary-card .label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em; }
        .summary-card .value { font-size: 1.75rem; font-weight: 800; color: var(--text-main); line-height: 1.2; margin-top: 0.25rem; }
        .stat-icon-bg { width: 48px; height: 48px; background: var(--primary-glow); color: var(--primary); border-radius: 12px; display: flex; align-items: center; justify-content: center; }

        .main-actions {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }
        
        .search-group, .filter-group {
          display: flex;
          align-items: center;
          padding: 0 1rem;
          height: 3.5rem;
          border-radius: 1rem;
        }
        
        .search-group { flex: 1; }
        .search-group input { border: none; background: transparent; padding: 0 1rem; font-size: 1rem; width: 100%; color: var(--text-main); }
        .search-group input:focus { outline: none; }
        
        .filter-group select { border: none; background: transparent; padding: 0 1rem 0 0.75rem; font-size: 0.9375rem; color: var(--text-main); cursor: pointer; font-weight: 500; font-family: inherit; }
        .filter-group select:focus { outline: none; }

        .search-icon, .filter-icon { color: var(--text-muted); }

        .worker-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
        }

        .worker-card {
          text-decoration: none;
          padding: 1.5rem;
          border-radius: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .worker-card-header { display: flex; gap: 1rem; align-items: flex-start; }
        .worker-avatar { width: 52px; height: 52px; background: var(--bg-page); color: var(--text-muted); border-radius: 14px; display: flex; align-items: center; justify-content: center; }
        .worker-main-info h3 { font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem; }

        .status-chip { font-size: 0.75rem; font-weight: 600; padding: 0.25rem 0.75rem; border-radius: 100px; display: inline-block; }
        .chip-red { background: #fee2e2; color: #991b1b; }
        .chip-yellow { background: #fef3c7; color: #92400e; }
        .chip-green { background: #dcfce7; color: #166534; }

        .worker-stats { background: var(--bg-page); padding: 1rem; border-radius: 1rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .stat-item { display: flex; justify-content: space-between; }
        .stat-label { font-size: 0.8125rem; color: var(--text-muted); }
        .stat-value { font-size: 0.875rem; font-weight: 600; color: var(--text-main); }
        .stat-item.highlight .stat-value { color: var(--primary); font-size: 1rem; font-weight: 800; }

        .worker-card-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; border-top: 1px solid var(--border-color); }
        .performance-hint { display: flex; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: var(--text-muted); }
        .action-hint { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; font-weight: 700; color: var(--primary); }
        .icon-muted { opacity: 0.6; }

        .empty-state-full { 
          grid-column: 1 / -1;
          text-align: center; 
          padding: 10rem 1.5rem; 
          color: var(--text-muted); 
          display: flex; 
          flex-direction: column; 
          align-items: center; 
          justify-content: center;
          gap: 1.5rem; 
          width: 100%;
          margin: 0 auto;
        }
        .empty-content { 
          display: flex; 
          flex-direction: column; 
          align-items: center; 
          gap: 1rem; 
          max-width: 400px;
        }
        .empty-state-full h3 { color: var(--text-main); font-size: 1.75rem; margin: 0; font-weight: 800; }
        .empty-state-full p { margin: 0; font-size: 1rem; }

        @media (max-width: 768px) {
          .dashboard-header { flex-direction: column; align-items: flex-start; }
          .summary-card { flex: none; width: 100%; }
          .main-actions { flex-direction: column; }
          .worker-grid { grid-template-columns: 1fr; }
        }

        .hover-up:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -8px rgba(0,0,0,0.15) !important; border-color: var(--primary-glow); }
        .animate-in { animation: cardIn 0.4s ease-out backwards; }
        @keyframes cardIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}} />
    </div>
  );
};

export default Dashboard;
