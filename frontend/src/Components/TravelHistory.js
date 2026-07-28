import React, { useState, useEffect } from 'react';
import './TravelHistory.css';
import './InterestQuiz.css';
import { ShoppingCart, Shield, Home, Clock, Heart, Gift, BarChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser, API_BASE_URL } from '../services/authService';

const formatDate = (timestamp) => {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleDateString('en-PK', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

const TravelHistory = () => {
  const navigate = useNavigate();
  const currentPath = window.location.pathname.toLowerCase();
  const [cart, setCart] = useState([]);
  const [travelHistories, setTravelHistories] = useState([]);
  const [recommendationHistory, setRecommendationHistory] = useState([]);
  const [savedTravelPlans, setSavedTravelPlans] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const user = getStoredUser();
  const userId = user?.uid;

  useEffect(() => {
    const savedCart = localStorage.getItem('travelCart');
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch (err) { console.error(err); }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) {
        setError('Please log in to view your history.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [historyRes, plansRes, recHistoryRes, destRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/travel-histories/user/${userId}`),
          fetch(`${API_BASE_URL}/api/saved-travel-plans?userId=${userId}`),
          fetch(`${API_BASE_URL}/api/recommendations/history/${userId}`),
          fetch(`${API_BASE_URL}/api/destinations`),
        ]);

        if (historyRes.ok) setTravelHistories(await historyRes.json());
        if (plansRes.ok) setSavedTravelPlans(await plansRes.json());
        if (recHistoryRes.ok) setRecommendationHistory(await recHistoryRes.json());
        if (destRes.ok) setDestinations(await destRes.json());
      } catch (err) {
        setError('Error fetching history: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const Sidebar = () => (
    <div className="sidebar">
      <div className="nav-items">
        {[
          { path: '/dashboard', icon: Home, label: 'Dashboard' },
          { path: '/history', icon: Clock, label: 'History' },
          { path: '/budget', icon: ShoppingCart, label: 'Budget' },
          { path: '/destinations', icon: Heart, label: 'Destinations' },
          { path: '/souvenirs', icon: Gift, label: 'Souvenirs' },
          { path: '/reports', icon: BarChart, label: 'Reports' },
          { path: '/safety-guidelines', icon: Shield, label: 'Safety' },
        ].map(({ path, icon: Icon, label }) => (
          <button key={path} className={`sidebar-button ${currentPath === path ? 'active' : ''}`} onClick={() => navigate(path)}>
            <Icon className="icon" /><span className="label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="main-container">
      <Sidebar />

      <div className="main-content">
        <div className="header">
          <h1 className="title">YOUR HISTORY</h1>
          <div className="cart-container">
            <button className="cart-button" onClick={() => navigate('/budget')}>
              <ShoppingCart className="icon" />
              {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
            </button>
          </div>
        </div>

        {loading && <p>Loading your history...</p>}
        {error && <p className="error-text">{error}</p>}

        {/* Recommendation History */}
        <div className="history-section recommendation-history-section">
          <div className="history-box">
            <h2 className="section-title">YOUR RECOMMENDATION HISTORY</h2>
            <div className="history-items">
              {recommendationHistory.length === 0 ? (
                <p>No recommendations yet. <button className="explore-button" style={{ display: 'inline', marginLeft: 8 }} onClick={() => navigate('/interest-quiz')}>Take the interest survey</button></p>
              ) : (
                recommendationHistory.map((rec) => (
                  <div key={rec.id} className="history-card">
                    <div className="card-details">
                      <h3 className="trip-city">{rec.name}</h3>
                      <span className="quiz-region">{rec.region}</span>
                      <p className="trip-highlights">{rec.description}</p>
                      {rec.matchedInterests?.length > 0 && (
                        <div className="history-tags">
                          {rec.matchedInterests.map(tag => (
                            <span key={tag} className="history-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      <p className="history-date">Recommended on {formatDate(rec.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Saved Travel Plans */}
        <div className="history-section">
          <div className="history-box">
            <h2 className="section-title">SAVED TRAVEL PLANS</h2>
            <div className="history-items">
              {savedTravelPlans.length === 0 ? (
                <p>No saved travel plans yet. Use the Budget Calculator to create one.</p>
              ) : (
                savedTravelPlans.map((plan) => (
                  <div key={plan.calculatorId} className="history-card">
                    <div className="card-details">
                      <h3 className="trip-city">
                        {(plan.destinationIds || []).join(', ') || `Plan #${plan.calculatorId?.slice(0, 8)}`}
                      </h3>
                      <p className="trip-date">Duration: {plan.tripDurationDays} days</p>
                      <p className="trip-highlights">Total: PKR {plan.totalBudget?.toLocaleString()}</p>
                      {plan.rating > 0 && <p className="trip-date">Rating: {'★'.repeat(plan.rating)}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Travel History */}
        <div className="history-section">
          <div className="history-box">
            <h2 className="section-title">TRAVEL HISTORY</h2>
            <div className="history-items">
              {travelHistories.length === 0 ? (
                <p>No travel history yet. Save a budget plan to get started.</p>
              ) : (
                travelHistories.map((history) => (
                  <div key={history.id} className="history-card">
                    <div className="card-details">
                      <h3 className="trip-city">
                        {history.destination || (history.destinationIds || []).join(', ') || 'Travel Plan'}
                      </h3>
                      <p className="trip-date">Duration: {history.tripDurationDays || history.durationDays} days</p>
                      {history.subtotal > 0 && (
                        <p className="trip-highlights">Total: PKR {history.subtotal?.toLocaleString()}</p>
                      )}
                      {history.startDate && (
                        <p className="history-date">{formatDate(history.startDate)}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {destinations.length > 0 && (
          <div className="history-section">
            <div className="history-box">
              <h2 className="section-title">ALL DESTINATIONS</h2>
              <div className="destinations-grid">
                {destinations.map((destination) => (
                  <div key={destination.id} className="destination-box">
                    <h3>{destination.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#666' }}>{destination.region}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelHistory;
