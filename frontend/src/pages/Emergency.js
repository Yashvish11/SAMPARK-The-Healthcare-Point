import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './Emergency.css';

const Emergency = () => {
  const [formData, setFormData] = useState({
    description: '',
    priority: 'medium',
    location: {
      latitude: null,
      longitude: null
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [myEmergencies, setMyEmergencies] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const getLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            location: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            }
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
          setError('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  }, []);

  const fetchMyEmergencies = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/emergency/my-emergencies`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setMyEmergencies(response.data);
    } catch (error) {
      console.error('Error fetching emergencies:', error);
    }
  }, [API_URL]);

  useEffect(() => {
    getLocation();
    fetchMyEmergencies();
  }, [getLocation, fetchMyEmergencies]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.location.latitude || !formData.location.longitude) {
      setError('Please allow location access to submit an emergency request.');
      setLoading(false);
      return;
    }

    if (!formData.description.trim()) {
      setError('Please describe the emergency situation.');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/emergency`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      setSuccess(response.data.message || 'Emergency request submitted successfully!');
      setFormData({
        description: '',
        priority: 'medium',
        location: formData.location
      });
      fetchMyEmergencies();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit emergency request');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return '#28a745';
      case 'in-progress': return '#007bff';
      case 'assigned': return '#17a2b8';
      case 'pending': return '#ffc107';
      default: return '#6c757d';
    }
  };

  return (
    <div className="emergency-container">
      <div className="container">
        <h1>Emergency Services</h1>
        <p className="emergency-subtitle">
          For immediate medical emergencies, please call emergency services (911/112) first, then submit a request here.
        </p>

        <div className="emergency-alert">
          <p>🚨 <strong>Call Emergency Services First:</strong> If this is a life-threatening emergency, call 911 or your local emergency number immediately.</p>
        </div>

        <div className="emergency-form-section">
          <h2>Submit Emergency Request</h2>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="emergency-form">
            <div className="form-group">
              <label htmlFor="description">Emergency Description *</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                rows="5"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the emergency situation in detail..."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority Level *</label>
              <select
                id="priority"
                name="priority"
                className="form-control"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label>Location</label>
              <div className="location-info">
                {formData.location.latitude && formData.location.longitude ? (
                  <p className="location-success">
                    ✅ Location captured: {formData.location.latitude.toFixed(6)}, {formData.location.longitude.toFixed(6)}
                  </p>
                ) : (
                  <p className="location-warning">⚠️ Location not available</p>
                )}
                <button
                  type="button"
                  onClick={getLocation}
                  className="btn btn-secondary"
                >
                  📍 Update Location
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Emergency Request'}
            </button>
          </form>
        </div>

        {myEmergencies.length > 0 && (
          <div className="my-emergencies-section">
            <h2>My Emergency Requests</h2>
            <div className="emergencies-list">
              {myEmergencies.map(emergency => (
                <div key={emergency._id} className="emergency-card">
                  <div className="emergency-header">
                    <span
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(emergency.priority) }}
                    >
                      {emergency.priority.toUpperCase()}
                    </span>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(emergency.status) }}
                    >
                      {emergency.status}
                    </span>
                  </div>
                  <p className="emergency-description">{emergency.description}</p>
                  <p className="emergency-date">
                    Submitted: {new Date(emergency.createdAt).toLocaleString()}
                  </p>
                  {emergency.assignedHospital && (
                    <p className="assigned-hospital">
                      🏥 Assigned to: {emergency.assignedHospital.name}
                    </p>
                  )}
                  {emergency.status === 'resolved' && emergency.resolvedAt && (
                    <p className="resolved-date">
                      ✅ Resolved: {new Date(emergency.resolvedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Emergency;




