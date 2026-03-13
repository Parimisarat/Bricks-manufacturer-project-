import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, History, LogOut, BrickWall } from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  return (
    <nav className="navbar card">
      <div className="navbar-brand">
        <div className="logo-box">
          <BrickWall size={20} />
        </div>
        <h2 className="brand-text">BRICK<span>FLOW</span></h2>
      </div>
      
      <div className="navbar-links">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/add-employee" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <PlusCircle size={18} />
          <span>New Worker</span>
        </NavLink>
        <NavLink to="/log-entry" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <History size={18} />
          <span>Log Entry</span>
        </NavLink>
      </div>

      <button onClick={handleLogout} className="logout-btn">
        <LogOut size={18} />
        <span>Logout</span>
      </button>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .navbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1.5rem;
          margin-bottom: 1rem;
          border-radius: 1rem;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .logo-box {
          background: #000;
          color: white;
          padding: 0.4rem;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
        }
        .brand-text {
          font-size: 1.25rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--text-main);
        }
        .brand-text span {
          color: var(--text-muted);
        }
        .navbar-links {
          display: flex;
          gap: 0.5rem;
        }
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          color: var(--text-muted);
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          transition: var(--transition);
        }
        .nav-link:hover {
          background: #f1f5f9;
          color: var(--text-main);
        }
        .nav-link.active {
          background: #000;
          color: #fff;
        }
        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border: none;
          background: none;
          color: var(--danger);
          cursor: pointer;
          font-size: 0.875rem;
          font-weight: 500;
          border-radius: 0.5rem;
          transition: var(--transition);
        }
        .logout-btn:hover {
          background: #fef2f2;
        }

        @media (max-width: 768px) {
          .navbar { flex-direction: column; gap: 1rem; }
          .navbar-links { width: 100%; justify-content: center; }
        }
      `}} />
    </nav>
  );
};

export default Sidebar;
