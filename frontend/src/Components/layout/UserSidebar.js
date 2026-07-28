import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Clock, ShoppingCart, Heart, Gift, BarChart, Shield, LogOut,
} from 'lucide-react';
import { logout } from '../../services/authService';
import './AppLayout.css';

const NAV_ITEMS = [
  { path: '/dashboard', icon: Home, label: 'Dashboard' },
  { path: '/history', icon: Clock, label: 'History' },
  { path: '/budget', icon: ShoppingCart, label: 'Budget' },
  { path: '/destinations', icon: Heart, label: 'Destinations' },
  { path: '/souvenirs', icon: Gift, label: 'Souvenirs' },
  { path: '/reports', icon: BarChart, label: 'Reports' },
  { path: '/safety-guidelines', icon: Shield, label: 'Safety' },
];

const UserSidebar = () => {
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
        <span>EXPLORE PAKISTAN</span>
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

export default UserSidebar;
