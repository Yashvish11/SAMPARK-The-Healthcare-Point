import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to SAMPARK</h1>
          <p className="hero-subtitle">Your Trusted Healthcare Companion</p>
          <p className="hero-description">
            Find nearby hospitals, book appointments, get AI-powered first-aid guidance,
            and access emergency services - all in one place.
          </p>
          <div className="hero-buttons">
            <Link to="/search" className="btn btn-primary">
              Find Hospitals
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-secondary">
                Get Started
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Our Services</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3>Find Nearby Hospitals</h3>
              <p>Search for hospitals and clinics by category (human, veterinary, neurology, cardiology, etc.) based on your location.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Book Appointments</h3>
              <p>Skip in-hospital paperwork. Register and book appointments online to receive direct treatment.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>AI First-Aid Guidance</h3>
              <p>Get immediate medical advice from our AI chatbot for first-aid situations.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🚨</div>
              <h3>Emergency Services</h3>
              <p>High-priority cases receive immediate attention with our emergency prioritization system.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Online Consultation</h3>
              <p>Chat with doctors online before booking an appointment for initial consultation.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Fast & Reliable</h3>
              <p>Quick access to healthcare services with real-time updates and notifications.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of users who trust SAMPARK for their healthcare needs.</p>
          {!isAuthenticated && (
            <Link to="/register" className="btn btn-primary">
              Create Free Account
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;




