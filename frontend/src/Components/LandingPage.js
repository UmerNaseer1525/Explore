import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Compass, Shield, Wallet, Sparkles } from 'lucide-react';
import './LandingPage.css';

const highlights = [
  {
    icon: Compass,
    title: 'Personalized Routes',
    text: 'Complete a quick interest quiz and get destination picks tailored to mountains, culture, food, or adventure.',
  },
  {
    icon: Wallet,
    title: 'Smart Budget Planning',
    text: 'Estimate daily costs, build a travel cart, and save plans to your account history.',
  },
  {
    icon: MapPin,
    title: 'Explore All Regions',
    text: 'Browse Punjab, Gilgit-Baltistan, KPK, Sindh, and more with filters by region and travel style.',
  },
  {
    icon: Shield,
    title: 'Travel With Confidence',
    text: 'Access safety guidelines, emergency contacts, and practical tips before you go.',
  },
];

const destinations = [
  { name: 'Hunza Valley', region: 'Gilgit-Baltistan', tag: 'Mountains & lakes' },
  { name: 'Lahore', region: 'Punjab', tag: 'Culture & food' },
  { name: 'Swat Valley', region: 'KPK', tag: 'Nature retreats' },
  { name: 'Islamabad', region: 'Capital', tag: 'City & greenery' },
];

const steps = [
  'Create your free account',
  'Take the 10-question interest survey',
  'Get recommendations and plan your budget',
  'Save trips and track your travel history',
];

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-nav__brand">
          <Sparkles size={20} />
          <span>Explore Pakistan</span>
        </div>
        <div className="landing-nav__actions">
          <button type="button" className="landing-nav__link" onClick={() => navigate('/login')}>
            Sign In
          </button>
          <button type="button" className="landing-nav__cta" onClick={() => navigate('/signup')}>
            Get Started
          </button>
        </div>
      </header>

      <section
        className="landing-hero"
        style={{ backgroundImage: "url('/background.jpg')" }}
      >
        <div className="landing-hero__overlay" />
        <div className="landing-hero__content">
          <p className="landing-hero__eyebrow">Discover the beauty of Pakistan</p>
          <h1>Plan unforgettable journeys from Minar-e-Pakistan to the peaks of Hunza</h1>
          <p className="landing-hero__lead">
            Your all-in-one travel companion for destinations, budgets, souvenirs, safety tips,
            and interest-based recommendations for every kind of traveler.
          </p>
          <div className="landing-hero__actions">
            <button type="button" className="landing-btn landing-btn--primary" onClick={() => navigate('/signup')}>
              Start Planning Free
            </button>
            <button type="button" className="landing-btn landing-btn--ghost" onClick={() => navigate('/login')}>
              I already have an account
            </button>
          </div>
          <div className="landing-hero__stats">
            <div><strong>12+</strong><span>Featured destinations</span></div>
            <div><strong>10</strong><span>Question interest quiz</span></div>
            <div><strong>1</strong><span>Unified travel dashboard</span></div>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-section__header">
          <h2>Everything you need for your next trip</h2>
          <p>From inspiration to itinerary — Explore Pakistan keeps your travel planning in one place.</p>
        </div>
        <div className="landing-features">
          {highlights.map(({ icon: Icon, title, text }) => (
            <article key={title} className="landing-feature-card">
              <div className="landing-feature-card__icon"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section landing-section--soft">
        <div className="landing-section__header">
          <h2>Popular places to start</h2>
          <p>Hand-picked regions that showcase Pakistan&apos;s diversity.</p>
        </div>
        <div className="landing-destinations">
          {destinations.map((place) => (
            <article key={place.name} className="landing-destination-card">
              <span className="landing-destination-card__tag">{place.tag}</span>
              <h3>{place.name}</h3>
              <p>{place.region}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-steps">
          <div className="landing-steps__intro">
            <h2>How it works</h2>
            <p>Sign up in minutes and let the app learn what kind of traveler you are.</p>
          </div>
          <ol className="landing-steps__list">
            {steps.map((step, index) => (
              <li key={step}>
                <span>{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="landing-cta-band">
        <div>
          <h2>Ready to explore?</h2>
          <p>Join Explore Pakistan and plan your next adventure with confidence.</p>
        </div>
        <button type="button" className="landing-btn landing-btn--primary" onClick={() => navigate('/signup')}>
          Create Free Account
        </button>
      </section>
    </div>
  );
};

export default LandingPage;
