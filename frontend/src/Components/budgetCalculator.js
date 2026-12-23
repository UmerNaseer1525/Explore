import React, { useState, useEffect, useCallback } from 'react';
import './budgetCalculator.css';
import { Trash2, Plus, Minus, Star, X, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../services/authService';
import UserSidebar from './layout/UserSidebar';
import PageHeader from './layout/PageHeader';

const API_BASE_URL = `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/budget-calculations`;
const CART_KEY = 'travelCart';

const normalizeCartItem = (item) => {
  const pricePerDay = Number(item.pricePerDay) || 0;
  const duration = Math.max(1, Number(item.duration) || 1);

  return {
    ...item,
    id: item.id,
    destination: item.destination || item.name || 'Destination',
    duration,
    pricePerDay,
    accommodation: item.accommodation || 'Standard Hotel',
    transportType: item.transportType || 'Local Transport',
    activities: Array.isArray(item.activities) && item.activities.length
      ? item.activities
      : ['Sightseeing'],
    accommodationCost: item.accommodationCost ?? Math.round(pricePerDay * 0.35),
    transportCost: item.transportCost ?? Math.round(pricePerDay * 0.45),
    activityCosts: item.activityCosts ?? Math.round(pricePerDay * 0.15),
  };
};

const BudgetCalculator = () => {
  const navigate = useNavigate();
  const [showThankYou, setShowThankYou] = useState(false);
  const [showRatingPopup, setShowRatingPopup] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [savedCalculations, setSavedCalculations] = useState([]);

  useEffect(() => {
    const user = getStoredUser();
    if (user?.uid) {
      setUserId(user.uid);
    } else {
      setError('Please log in to use the budget calculator.');
    }
  }, []);

  useEffect(() => {
    const savedCart = localStorage.getItem(CART_KEY);
    if (!savedCart) return;

    try {
      const parsedCart = JSON.parse(savedCart);
      setCartItems(Array.isArray(parsedCart) ? parsedCart.map(normalizeCartItem) : []);
    } catch (err) {
      console.error('Failed to parse cart data:', err);
      localStorage.removeItem(CART_KEY);
    }
  }, []);

  useEffect(() => {
    if (cartItems.length === 0) {
      localStorage.removeItem(CART_KEY);
    } else {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems]);

  const fetchUserCalculations = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/user/${userId}`);
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      const data = await response.json();
      setSavedCalculations(data);
    } catch (err) {
      console.error('Failed to fetch user calculations:', err);
      setError('Failed to load saved calculations. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) fetchUserCalculations();
  }, [userId, fetchUserCalculations]);

  const calculateItemTotal = (item) => {
    const dailyCost = item.pricePerDay * item.duration;
    return dailyCost + item.accommodationCost + item.transportCost + item.activityCosts;
  };

  const calculateCartTotal = () =>
    cartItems.reduce((total, item) => total + calculateItemTotal(item), 0);

  const updateCart = (updater) => {
    setCartItems((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next.map(normalizeCartItem);
    });
  };

  const handleDurationChange = (id, increment) => {
    updateCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, duration: Math.max(1, item.duration + increment) }
          : item
      )
    );
  };

  const removeItem = (id) => {
    updateCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem(CART_KEY);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);

  const saveBudgetCalculation = async () => {
    if (!userId || cartItems.length === 0) return null;

    try {
      const destinationIds = cartItems.map((item) => item.destination);
      const totalDailyExpenses = cartItems.reduce((sum, item) => sum + item.pricePerDay, 0);
      const budgetData = {
        userId,
        destinationIds,
        dailyAllowance: totalDailyExpenses / cartItems.length,
        tripDurationDays: cartItems.reduce((sum, item) => sum + item.duration, 0),
        accommodationCost: cartItems.reduce((sum, item) => sum + item.accommodationCost, 0),
        transportCost: cartItems.reduce((sum, item) => sum + item.transportCost, 0),
        activityCosts: cartItems.reduce((sum, item) => sum + item.activityCosts, 0),
        notes: `Trip to ${destinationIds.join(', ')}`,
      };

      setLoading(true);
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(budgetData),
      });

      if (!response.ok) throw new Error(`Error: ${response.status}`);

      const savedCalculation = await response.json();
      setSavedCalculations((prev) => [savedCalculation, ...prev]);
      return savedCalculation;
    } catch (err) {
      console.error('Failed to save budget calculation:', err);
      setError('Failed to save budget calculation. Please try again.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteSavedCalculation = async (calculatorId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/${calculatorId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(`Error: ${response.status}`);
      setSavedCalculations((prev) => prev.filter((calc) => calc.calculatorId !== calculatorId));
    } catch (err) {
      console.error('Failed to delete calculation:', err);
      setError('Failed to delete calculation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      const savedCalculation = await saveBudgetCalculation();
      if (!savedCalculation) return;

      alert('Your budget has been saved successfully!');
      setShowThankYou(true);
      setTimeout(() => setShowRatingPopup(true), 2000);
    } catch (err) {
      console.error('Error during checkout:', err);
      setError('Failed to complete checkout. Please try again.');
    }
  };

  const subtotal = calculateCartTotal();
  const tax = subtotal * 0.05;
  const serviceFee = cartItems.length > 0 ? 50 : 0;
  const grandTotal = subtotal + tax + serviceFee;

  return (
    <div className="main-container budget-page">
      <UserSidebar />

      <div className="main-content">
        <PageHeader
          title="Budget Calculator"
          subtitle="Build your trip plan and estimate total travel costs"
          showCart
          cartCount={cartItems.length}
        />

        {error && (
          <div className="budget-alert budget-alert--error">
            {error}
            <button type="button" onClick={() => setError(null)} className="budget-alert__close">×</button>
          </div>
        )}

        {loading && <div className="budget-alert budget-alert--info">Processing your request...</div>}

        <div className="budget-layout">
          <section className="budget-main">
            <div className="budget-panel__header">
              <h2>Your Trip Plan</h2>
              {cartItems.length > 0 && (
                <button type="button" className="budget-link-btn" onClick={clearCart}>
                  Clear all
                </button>
              )}
            </div>

            {cartItems.length === 0 ? (
              <div className="budget-empty">
                <p>Your travel plan is empty.</p>
                <button type="button" className="budget-btn budget-btn--primary" onClick={() => navigate('/destinations')}>
                  Browse Destinations
                </button>
              </div>
            ) : (
              <div className="trip-cards">
                {cartItems.map((item) => (
                  <article key={item.id} className="trip-card">
                    <div className="trip-card__top">
                      <div>
                        <h3>{item.destination}</h3>
                        <p className="trip-card__meta">
                          <MapPin size={14} />
                          {item.region || 'Pakistan'} · {item.activities.slice(0, 2).join(', ')}
                        </p>
                      </div>
                      <button type="button" className="trip-card__remove" onClick={() => removeItem(item.id)} aria-label="Remove">
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="trip-card__grid">
                      <div className="trip-card__field">
                        <span className="trip-card__label">Duration</span>
                        <div className="duration-controls">
                          <button type="button" onClick={() => handleDurationChange(item.id, -1)} disabled={item.duration <= 1} className="duration-btn">
                            <Minus size={14} />
                          </button>
                          <span>{item.duration} days</span>
                          <button type="button" onClick={() => handleDurationChange(item.id, 1)} className="duration-btn">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="trip-card__field">
                        <span className="trip-card__label">Daily rate</span>
                        <strong>{formatCurrency(item.pricePerDay)}</strong>
                      </div>

                      <div className="trip-card__field">
                        <span className="trip-card__label">Accommodation</span>
                        <span>{item.accommodation}</span>
                      </div>

                      <div className="trip-card__field">
                        <span className="trip-card__label">Transport</span>
                        <span>{item.transportType}</span>
                      </div>
                    </div>

                    <div className="trip-card__breakdown">
                      <div><span>Daily × {item.duration}</span><span>{formatCurrency(item.pricePerDay * item.duration)}</span></div>
                      <div><span>Stay + travel + activities</span><span>{formatCurrency(item.accommodationCost + item.transportCost + item.activityCosts)}</span></div>
                      <div className="trip-card__total"><span>Item total</span><span>{formatCurrency(calculateItemTotal(item))}</span></div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="budget-summary">
            <h2>Trip Summary</h2>
            <div className="budget-summary__rows">
              <div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              <div><span>Tax (5%)</span><span>{formatCurrency(tax)}</span></div>
              <div><span>Service fee</span><span>{formatCurrency(serviceFee)}</span></div>
              <div className="budget-summary__grand"><span>Estimated total</span><span>{formatCurrency(grandTotal)}</span></div>
            </div>

            <button type="button" className="budget-btn budget-btn--primary" onClick={handleCheckout} disabled={loading || cartItems.length === 0}>
              {loading ? 'Processing...' : 'Save & Checkout'}
            </button>
            <button type="button" className="budget-btn budget-btn--outline" onClick={() => navigate('/destinations')}>
              Add Destinations
            </button>
            <button type="button" className="budget-btn budget-btn--muted" onClick={saveBudgetCalculation} disabled={loading || cartItems.length === 0}>
              Save Calculation
            </button>
          </aside>
        </div>

        {savedCalculations.length > 0 && (
          <section className="budget-saved">
            <h2>Saved Calculations</h2>
            <div className="budget-saved__grid">
              {savedCalculations.map((calc) => (
                <article key={calc.calculatorId} className="budget-saved__card">
                  <div className="budget-saved__head">
                    <h3>{calc.notes || `Trip ${calc.calculatorId.slice(0, 8)}`}</h3>
                    <button type="button" onClick={() => deleteSavedCalculation(calc.calculatorId)} className="trip-card__remove">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p>{calc.destinationIds?.join(', ')}</p>
                  <p>{calc.tripDurationDays} days · {formatCurrency(calc.totalBudget)}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {showThankYou && (
        <div className="modal-overlay">
          <div className="thank-you-modal">
            <h2>Thank You!</h2>
            <p>Your trip budget has been saved successfully.</p>
          </div>
        </div>
      )}

      {showRatingPopup && (
        <div className="modal-overlay">
          <div className="rating-modal">
            <div className="rating-header">
              <h2>Rate Our App</h2>
              <button type="button" className="close-button" onClick={() => { setShowThankYou(false); setShowRatingPopup(false); }}>
                <X size={24} />
              </button>
            </div>
            <p>How would you rate your budget planning experience?</p>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={32}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  fill={(hoverRating || rating) >= star ? '#FFD700' : 'none'}
                  stroke={(hoverRating || rating) >= star ? '#FFD700' : '#6B7280'}
                  className="star-icon"
                />
              ))}
            </div>
            <button
              type="button"
              className="submit-rating-button"
              onClick={() => { setShowThankYou(false); setShowRatingPopup(false); }}
              disabled={rating === 0}
            >
              Submit Rating
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetCalculator;
