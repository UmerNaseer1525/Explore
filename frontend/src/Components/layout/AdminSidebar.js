import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, Map, Gift, Shield, LogOut } from 'lucide-react';
import { logout } from '../../services/authService';
import './AppLayout.css';

const NAV_ITEMS = [
  { path: '/adminDashBoard', icon: Home, label: 'Dashboard' },
  { path: '/adminUsers', icon: Users, label: 'Users' },
  { path: '/adminDestinations', icon: Map, label: 'Destinations' },
  { path: '/adminSouvenirs', icon: Gift, label: 'Souvenirs' },
  { path: '/adminSafetyGuidelines', icon: Shield, label: 'Safety' },
];

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname.toLowerCase();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar-brand">
        <span>ADMIN PANEL</span>
      </div>
      <nav className="app-sidebar-nav">
        {NAV_ITEMS.map(({ path, icon: Icon, label }) => (
          <button
            key={path}
            type="button"
            className={`app-nav-button ${currentPath === path ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <Icon className="icon" />
            <span className="label">{label}</span>
          </button>
        ))}
      </nav>
      <div className="app-sidebar-footer">
        <button type="button" className="logout-button" onClick={handleLogout}>
          <LogOut className="icon" />
          <span className="label">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
