import React, { useState, useEffect } from 'react';
import { getStoredUser, API_BASE_URL, checkQuizStatus } from '../services/authService';
import './userDashBoard.css';
import { useNavigate } from 'react-router-dom';
import UserSidebar from './layout/UserSidebar';
import PageHeader from './layout/PageHeader';

const ExplorePakistan = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRecommendations = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/recommendations/user/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      const data = await response.json();
      setRecommendations(data.slice(0, 4));
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const user = getStoredUser();
      if (!user) {
        navigate('/login');
        return;
      }

      if (user.role !== 'admin') {
        const status = await checkQuizStatus(user.uid);
        if (!status.quizCompleted && !user.quizCompleted) {
          navigate('/interest-quiz');
          return;
        }
      }

      loadRecommendations(user.uid);

      const savedCart = localStorage.getItem('travelCart');
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch (e) {
          console.error("Failed to parse cart data:", e);
        }
      }
    };
    init();
  }, [navigate]);

  return (
    <div className="main-container">
      <UserSidebar />

      <div className="main-content">
        <PageHeader
          title="Dashboard"
          subtitle="Personalized recommendations based on your travel interests"
          showCart
          cartCount={cart.length}
        />

        <div className="recommendation-section">
          <div className="recommendation-box content-panel">
            <h2 className="section-title">Recommendations For You</h2>

            <div className="cards">
              {loading ? (
                <div className="loading"><div className="loading-spinner" /></div>
              ) : error ? (
                <p className="empty-state">Error loading recommendations. Please try again later.</p>
              ) : recommendations.length === 0 ? (
                <div className="empty-state">
                  <p>You haven&apos;t completed the interest survey yet.</p>
                  <button type="button" className="explore-button" onClick={() => navigate('/interest-quiz')}>
                    Take Interest Survey
                  </button>
                </div>
              ) : (
                recommendations.map(recommendation => (
                  <div key={recommendation.id} className="city-card">
                    <div className="card-content">
                      <h3 className="city-name">{recommendation.name}</h3>
                      {recommendation.region && (
                        <span className="region-badge">{recommendation.region}</span>
                      )}
                      <p className="description">{recommendation.description}</p>
                      {recommendation.matchedInterests?.length > 0 && (
                        <div className="history-tags">
                          {recommendation.matchedInterests.map(tag => (
                            <span key={tag} className="history-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      <button type="button" className="explore-button" onClick={() => navigate('/destinations')}>
                        Explore Destinations
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorePakistan;
