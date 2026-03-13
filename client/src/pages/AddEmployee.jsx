import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Calendar, IndianRupee, Percent, ArrowLeft } from 'lucide-react';

const AddEmployee = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    employee_id: '',
    join_date: new Date().toISOString().split('T')[0],
    initial_advance: '',
    default_rate: '120'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        alert('Worker profile created successfully!');
        navigate('/');
      } else {
        const errData = await res.json();
        alert('Error: ' + (errData.error || 'Failed to create profile'));
      }
    } catch (err) {
      console.error(err);
      alert('Could not connect to server.');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <button onClick={() => navigate('/')} className="back-btn">
          <ArrowLeft size={18} />
          <span>Back to Dashboard</span>
        </button>
        <h1>Onboard New Worker</h1>
        <p className="subtitle">Fill in the details to create a new worker profile</p>
      </div>

      <div className="card container-sm shadow-lg">
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Worker Full Name</label>
            <div className="input-with-icon">
              <UserPlus size={18} className="icon" />
              <input 
                type="text" 
                placeholder="e.g. Rahul Sharma" 
                required 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Employee ID (Optional)</label>
            <input 
              type="text" 
              placeholder="EMP-001" 
              value={formData.employee_id}
              onChange={e => setFormData({...formData, employee_id: e.target.value})}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Date of Joining</label>
              <div className="input-with-icon">
                <Calendar size={18} className="icon" />
                <input 
                  type="date" 
                  required 
                  value={formData.join_date}
                  onChange={e => setFormData({...formData, join_date: e.target.value})}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Default Rate (per 1000 bricks)</label>
              <div className="input-with-icon">
                <Percent size={18} className="icon" />
                <input 
                  type="number" 
                  placeholder="120" 
                  required 
                  value={formData.default_rate}
                  onChange={e => setFormData({...formData, default_rate: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Initial Advance (₹)</label>
            <div className="input-with-icon">
              <IndianRupee size={18} className="icon" />
              <input 
                type="number" 
                placeholder="50000" 
                required 
                value={formData.initial_advance}
                onChange={e => setFormData({...formData, initial_advance: e.target.value})}
              />
            </div>
            <p className="form-hint">This amount will be added as the starting debit for the worker.</p>
          </div>

          <div className="form-actions mt-6">
            <button type="button" onClick={() => navigate('/')} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary">Create Worker Profile</button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .container-sm { max-width: 600px; margin: 0 auto; }
        .page-header { text-align: center; margin-bottom: 3rem; }
        .page-header h1 { font-size: 2.25rem; font-weight: 800; color: #000; margin: 1rem 0 0.5rem; }
        .back-btn { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); border: none; background: none; cursor: pointer; font-weight: 500; margin: 0 auto; transition: var(--transition); }
        .back-btn:hover { color: #000; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .input-with-icon { position: relative; }
        .input-with-icon .icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .input-with-icon input { padding-left: 2.75rem; }
        .form-hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; }
        .mt-6 { margin-top: 1.5rem; }
        .btn-secondary { background: #f1f5f9; color: var(--text-main); padding: 0.75rem 1.5rem; border-radius: 0.5rem; border: none; cursor: pointer; font-weight: 600; transition: var(--transition); }
        .btn-secondary:hover { background: #e2e8f0; }
        .form-actions { display: flex; justify-content: flex-end; gap: 1rem; }
      `}} />
    </div>
  );
};

export default AddEmployee;
