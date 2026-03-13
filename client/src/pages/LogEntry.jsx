import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, User, Calendar, IndianRupee, Hash, FileText, ArrowLeft, Loader2, Info } from 'lucide-react';
import { supabase } from '../supabaseClient';

const LogEntry = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    transaction_date: new Date().toISOString().split('T')[0],
    transaction_type: 'WAGE',
    bricks_produced: '',
    rate: '',
    amount: '',
    notes: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const { data, error } = await supabase
      .from('employees')
      .select('id, name')
      .eq('is_active', true);
    
    if (error) {
      console.error('Error fetching employees:', error);
    } else {
      setEmployees(data || []);
    }
    setLoading(false);
  };

  const handleEmployeeChange = (e) => {
    const empId = e.target.value;
    const emp = employees.find(emp => emp.id === parseInt(empId));
    setFormData({
      ...formData,
      employee_id: empId,
      rate: emp ? emp.default_rate : ''
    });
  };

  const calculateAmount = (bricks, rate) => {
    if (bricks && rate) {
      return (parseInt(bricks) / 1000) * parseFloat(rate);
    }
    return '';
  };

  useEffect(() => {
    if (formData.transaction_type === 'WAGE') {
      const calculated = calculateAmount(formData.bricks_produced, formData.rate);
      if (calculated !== '' && parseFloat(formData.amount) !== parseFloat(calculated)) {
        setFormData(prev => ({ ...prev, amount: calculated.toFixed(2) }));
      } else if (calculated === '' && formData.amount !== '') {
        setFormData(prev => ({ ...prev, amount: '' }));
      }
    }
  }, [formData.bricks_produced, formData.rate, formData.transaction_type, formData.amount]);

  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      transaction_type: type,
      bricks_produced: type === 'WAGE' ? prev.bricks_produced : '',
      rate: type === 'WAGE' ? prev.rate : '',
      amount: type === 'WAGE' ? prev.amount : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const { error } = await supabase
      .from('transactions')
      .insert([formData]);

    if (error) {
      console.error('Error logging transaction:', error);
      alert('Error: ' + error.message);
    } else {
      alert('Transaction logged successfully!');
      navigate('/');
    }
    setSubmitting(false);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <button onClick={() => navigate('/')} className="back-btn">
          <ArrowLeft size={18} />
          <span>Back to Dashboard</span>
        </button>
        <h1>Log Transaction</h1>
        <p className="subtitle">Record wages, advances, or deductions for workers</p>
      </div>

      <div className="card container-md shadow-lg">
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Select Worker</label>
            <div className="input-with-icon">
              <User size={18} className="icon" />
              <select required value={formData.employee_id} onChange={handleEmployeeChange}>
                <option value="">-- Choose Worker --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Transaction Date</label>
              <div className="input-with-icon">
                <Calendar size={18} className="icon" />
                <input 
                  type="date" 
                  required 
                  value={formData.transaction_date}
                  onChange={e => setFormData({...formData, transaction_date: e.target.value})}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Transaction Type</label>
              <select 
                value={formData.transaction_type}
                onChange={e => setFormData({...formData, transaction_type: e.target.value, bricks_produced: '', amount: ''})}
              >
                <option value="WAGE">Weekly Wage (Production)</option>
                <option value="ADVANCE">Additional Advance</option>
                <option value="DEDUCTION">Deduction (Supplies/Fine)</option>
              </select>
            </div>
          </div>

          {formData.transaction_type === 'WAGE' ? (
            <div className="wage-section">
              <div className="grid-3 animate-slide">
                <div className="form-group">
                  <label>Bricks Produced</label>
                  <input 
                    type="number" 
                    placeholder="0" 
                    required 
                    value={formData.bricks_produced}
                    onChange={e => setFormData({...formData, bricks_produced: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Rate (per 1000)</label>
                  <input 
                    type="number" 
                    placeholder="120" 
                    required 
                    value={formData.rate}
                    onChange={e => setFormData({...formData, rate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Calculated Wage</label>
                  <div className="input-with-icon">
                    <IndianRupee size={16} className="icon active-icon" />
                    <input 
                      type="text" 
                      readOnly 
                      className="input-readonly"
                      value={formData.amount ? `₹${formData.amount}` : ''}
                      placeholder="₹0.00"
                    />
                  </div>
                </div>
              </div>
              <div className="info-box">
                <Info size={16} />
                <span>Wage is automatically calculated as: (Bricks / 1000) × Rate</span>
              </div>
            </div>
          ) : (
            <div className="form-group animate-slide">
              <label>Amount (₹)</label>
              <div className="input-with-icon">
                <IndianRupee size={18} className="icon" />
                <input 
                  type="number" 
                  placeholder="0" 
                  required 
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Notes (Optional)</label>
            <textarea 
              rows="3" 
              placeholder="e.g. Food bill, Extra advance for festival"
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            ></textarea>
          </div>

          <div className="form-actions mt-4">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary">Log Transaction</button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .container-md { max-width: 700px; margin: 0 auto; }
        .page-header { text-align: center; margin-bottom: 3rem; }
        .page-header h1 { font-size: 2.25rem; font-weight: 800; color: #000; margin: 1rem 0 0.5rem; }
        .back-btn { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); border: none; background: none; cursor: pointer; font-weight: 500; margin: 0 auto; transition: var(--transition); }
        .back-btn:hover { color: #000; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; }
        .input-with-icon { position: relative; }
        .input-with-icon .icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .input-with-icon input, .input-with-icon select { padding-left: 2.75rem; }
        .active-icon { color: var(--success) !important; }
        .input-readonly { background: #f8fafc !important; color: var(--success) !important; font-weight: 700 !important; cursor: not-allowed; border-color: #d1fae5 !important; }
        .info-box { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; background: #f1f5f9; border-radius: 0.5rem; margin-top: 1rem; font-size: 0.8125rem; color: var(--text-muted); }
        .mt-4 { margin-top: 1rem; }
        .btn-secondary { background: #f1f5f9; color: var(--text-main); padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; font-weight: 600; transition: var(--transition); }
        .btn-secondary:hover { background: #e2e8f0; }
        .form-actions { display: flex; justify-content: flex-end; gap: 1rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem; }
        .animate-slide { animation: slideIn 0.3s ease-out; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
      `}} />
    </div>
  );
};

export default LogEntry;
