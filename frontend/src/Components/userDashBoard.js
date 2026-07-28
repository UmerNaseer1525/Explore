import React, { useState, useEffect } from 'react';
import { getStoredUser, API_BASE_URL, checkQuizStatus } from '../services/authService';
import './userDashBoard.css';
import { BarChart, ShoppingCart, Shield, Home, Clock, Heart, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ExplorePakistan = () => {
  const navigate = useNavigate();
  const currentPath = window.location.pathname.toLowerCase();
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
      <div className="sidebar">
        <div className="nav-items">
          <button className={`sidebar-button ${currentPath === '/dashboard' ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
            <Home className="icon" /><span className="label">Dashboard</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/history' ? 'active' : ''}`} onClick={() => navigate('/history')}>
            <Clock className="icon" /><span className="label">History</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/budget' ? 'active' : ''}`} onClick={() => navigate('/budget')}>
            <ShoppingCart className="icon" /><span className="label">Budget</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/destinations' ? 'active' : ''}`} onClick={() => navigate('/destinations')}>
            <Heart className="icon" /><span className="label">Destinations</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/souvenirs' ? 'active' : ''}`} onClick={() => navigate('/souvenirs')}>
            <Gift className="icon" /><span className="label">Souvenirs</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/reports' ? 'active' : ''}`} onClick={() => navigate('/reports')}>
            <BarChart className="icon" /><span className="label">Reports</span>
          </button>
          <button className={`sidebar-button ${currentPath === '/safety-guidelines' ? 'active' : ''}`} onClick={() => navigate('/safety-guidelines')}>
            <Shield className="icon" /><span className="label">Safety</span>
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="header">
          <h1 className="title">EXPLORE PAKISTAN</h1>
          <div className="cart-container">
            <button className="cart-button" onClick={() => navigate('/budget')}>
              <ShoppingCart className="icon" />
              {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
            </button>
          </div>
        </div>

        <div className="recommendation-section">
          <div className="recommendation-box">
            <h2 className="section-title">RECOMMENDATIONS FOR YOU</h2>
            <p style={{ color: '#666', marginBottom: '16px', fontSize: '0.9rem' }}>
              Based on your travel interests
            </p>

            <div className="cards">
              {loading ? (
                <p>Loading your personalized recommendations...</p>
              ) : error ? (
                <p>Error loading recommendations. Please try again later.</p>
              ) : recommendations.length === 0 ? (
                <div>
                  <p>You haven't completed the interest survey yet.</p>
                  <button className="explore-button" onClick={() => navigate('/interest-quiz')}>
                    Take Interest Survey
                  </button>
                </div>
              ) : (
                recommendations.map(recommendation => (
                  <div key={recommendation.id} className="city-card">
                    <div className="card-content">
                      <h3 className="city-name">{recommendation.name}</h3>
                      {recommendation.region && (
                        <span style={{ color: '#40916c', fontSize: '0.85rem' }}>{recommendation.region}</span>
                      )}
                      <p className="description">{recommendation.description}</p>
                      {recommendation.matchedInterests?.length > 0 && (
                        <div className="history-tags">
                          {recommendation.matchedInterests.map(tag => (
                            <span key={tag} className="history-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      <button className="explore-button" onClick={() => navigate('/destinations')}>
                        Explore Destinations
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="about-us-section recommendation-box">
          <h2 className="section-title">ABOUT US</h2>
          <div className="about-content">
            <p className="description">
              It is created by a group of students from FAST-NUCES, Lahore, Pakistan.
              We are passionate about travel and want to share our love for Pakistan with the world.
              It is our 4th semester project for the course of Software Design and Architecture.
            </p>
            <div className="team-container">
              <h3 className="team-title">The group members are:</h3>
              <div className="team-grid">
                <div className="team-member"><span className="member-name">Hadi Ali Akbar</span><span className="member-id">23L-3023</span></div>
                <div className="team-member"><span className="member-name">Hassaan bin Saqib</span><span className="member-id">23L-3039</span></div>
                <div className="team-member"><span className="member-name">Umer Naseer</span><span className="member-id">23L-3040</span></div>
                <div className="team-member"><span className="member-name">Wzeea Sajid</span><span className="member-id">23L-3046</span></div>
                <div className="team-member"><span className="member-name">Maryam Irshad</span><span className="member-id">23L-3093</span></div>
                <div className="team-member"><span className="member-name">Abdul Hannan</span><span className="member-id">23L-3106</span></div>
              </div>
            </div>
            <p className="description">
              We have made this app to help people plan their trip to Pakistan's famous and beautiful locations.
              Explore the cultural richness, breathtaking landscapes, and vibrant cities of Pakistan with ease.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorePakistan;
