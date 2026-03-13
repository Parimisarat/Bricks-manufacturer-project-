import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, User, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminData.username === 'admin@gmail.com' && adminData.password === 'admin123') {
      localStorage.setItem('isAuthenticated', 'true');
      navigate('/');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="login-container fade-in">
      <div className="login-card card shadow-lg">
        <div className="login-header">
          <div className="logo-icon">
            <Box size={32} />
          </div>
          <h1>Brick Factory Manager</h1>
          <p className="subtitle">Secure access to worker records and accounts</p>
        </div>

        <form onSubmit={handleAdminLogin} className="admin-login-form">
          <div className="form-group">
            <div className="input-with-icon">
              <User size={18} className="icon" />
              <input 
                type="text" 
                placeholder="Username (admin@gmail.com)" 
                required 
                value={adminData.username}
                onChange={e => { setAdminData({...adminData, username: e.target.value}); setError(''); }}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-with-icon">
              <Lock size={18} className="icon" />
              <input 
                type="password" 
                placeholder="Password (admin123)" 
                required 
                value={adminData.password}
                onChange={e => { setAdminData({...adminData, password: e.target.value}); setError(''); }}
              />
            </div>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block">
            <span>Sign In</span>
            <ArrowRight size={18} />
          </button>
        </form>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-page);
          padding: 1.5rem;
        }
        .login-card {
          width: 100%;
          max-width: 420px;
          text-align: center;
          padding: 3rem 2rem;
          border-radius: 1.5rem;
        }
        .login-header {
          margin-bottom: 2rem;
        }
        .logo-icon {
          width: 64px;
          height: 64px;
          background: var(--primary);
          color: white;
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 8px 16px -4px rgba(0,0,0,0.2);
        }
        .login-header h1 {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-main);
          margin-bottom: 0.5rem;
        }
        .admin-login-form {
          margin-bottom: 1.5rem;
          text-align: left;
        }
        .input-with-icon { position: relative; }
        .input-with-icon .icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .input-with-icon input { padding-left: 2.75rem; }
        .btn-block { width: 100%; justify-content: center; gap: 0.75rem; margin-top: 0.5rem; }
        .error-msg { color: var(--danger); font-size: 0.8125rem; font-weight: 600; margin: -0.5rem 0 1rem; text-align: center; }
        
        .login-footer {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}} />
    </div>
  );
};

export default Login;
