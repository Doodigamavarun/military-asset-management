import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="navbar-brand">⚔ MILITARY ASSET MGMT</span>
      <div className="navbar-links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        {['Admin', 'Logistics Officer'].includes(user?.role) && (
          <>
            <NavLink to="/purchases">Purchases</NavLink>
            <NavLink to="/transfers">Transfers</NavLink>
          </>
        )}
        <NavLink to="/assignments">Assignments</NavLink>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span className="navbar-user">
          {user?.username} ({user?.role}{user?.base ? ` – ${user.base}` : ''})
        </span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
