import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './SearchHospitals.css';

const SearchHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    category: '',
    search: '',
    latitude: null,
    longitude: null,
    radius: 10
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'human', label: 'Human' },
    { value: 'veterinary', label: 'Veterinary' },
    { value: 'neurology', label: 'Neurology' },
    { value: 'cardiology', label: 'Cardiology' },
    { value: 'general', label: 'General' },
    { value: 'pediatric', label: 'Pediatric' },
    { value: 'orthopedic', label: 'Orthopedic' },
    { value: 'dental', label: 'Dental' },
    { value: 'ophthalmology', label: 'Ophthalmology' },
    { value: 'psychiatry', label: 'Psychiatry' }
  ];

  const getLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSearchParams((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);

  const searchHospitals = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchParams.category) params.append('category', searchParams.category);
      if (searchParams.search) params.append('search', searchParams.search);
      if (searchParams.latitude) params.append('latitude', searchParams.latitude);
      if (searchParams.longitude) params.append('longitude', searchParams.longitude);
      params.append('radius', searchParams.radius);

      const response = await axios.get(`${API_URL}/hospitals?${params.toString()}`);
      setHospitals(response.data);
    } catch (error) {
      console.error('Error searching hospitals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const handleChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    searchHospitals();
  };

  useEffect(() => {
    void searchHospitals();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only; Search button uses current params
  }, []);

  return (
    <div className="search-container">
      <div className="container">
        <h1>Find Nearby Hospitals & Clinics</h1>

        <form onSubmit={handleSubmit} className="search-form">
          <div className="search-row">
            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                className="form-control"
                value={searchParams.category}
                onChange={handleChange}
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Search</label>
              <input
                type="text"
                name="search"
                className="form-control"
                placeholder="Search by name or description..."
                value={searchParams.search}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Radius (km)</label>
              <input
                type="number"
                name="radius"
                className="form-control"
                min="1"
                max="100"
                value={searchParams.radius}
                onChange={handleChange}
              />
            </div>

            <button type="button" onClick={getLocation} className="btn btn-secondary">
              📍 Use Location
            </button>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {loading && <div className="spinner"></div>}

        <div className="hospitals-grid">
          {hospitals.map(hospital => (
            <div key={hospital._id} className="hospital-card">
              <div className="hospital-header">
                <h3>{hospital.name}</h3>
                <span className="category-badge">{hospital.category}</span>
              </div>
              <p className="hospital-address">{hospital.address?.fullAddress || hospital.address?.street}</p>
              <p className="hospital-phone">📞 {hospital.phone}</p>
              {hospital.description && (
                <p className="hospital-description">{hospital.description}</p>
              )}
              <div className="hospital-info">
                {hospital.rating > 0 && (
                  <span className="rating">⭐ {hospital.rating.toFixed(1)}</span>
                )}
                {hospital.isEmergencyAvailable && (
                  <span className="emergency-badge">🚨 Emergency Available</span>
                )}
              </div>
              <div className="hospital-actions">
                <Link
                  to={`/book-appointment/${hospital._id}`}
                  className="btn btn-primary"
                >
                  Book Appointment
                </Link>
                <Link
                  to={`/hospitals/${hospital._id}`}
                  className="btn btn-secondary"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>

        {!loading && hospitals.length === 0 && (
          <div className="no-results">
            <p>No hospitals found. Try adjusting your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchHospitals;




