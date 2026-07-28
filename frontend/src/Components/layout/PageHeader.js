import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut } from 'lucide-react';
import { getStoredUser, logout } from '../../services/authService';
import './AppLayout.css';

const PageHeader = ({
  title,
  subtitle,
  showCart = false,
  cartCount = 0,
  showUser = true,
  showHeaderLogout = true,
  actions,
}) => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="page-header">
      <div className="page-header-left">
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      <div className="page-header-right">
        {showUser && user?.name && (
          <div className="user-chip">
            Signed in as <strong>{user.name}</strong>
          </div>
        )}
        {showCart && (
          <div className="cart-container">
            <button type="button" className="cart-button" onClick={() => navigate('/budget')}>
              <ShoppingCart className="icon" size={20} />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </button>
          </div>
        )}
        {actions}
        {showHeaderLogout && (
          <button type="button" className="header-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default PageHeader;
