import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const fetchAppointments = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/appointments`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/appointments/${appointmentId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('Failed to cancel appointment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return '#28a745';
      case 'pending': return '#ffc107';
      case 'completed': return '#17a2b8';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div className="dashboard-container">
      <div className="container">
        <h1>Welcome, {user?.name}!</h1>
        <p className="dashboard-subtitle">Manage your appointments and healthcare services</p>

        <div className="dashboard-actions">
          <Link to="/search" className="action-card">
            <div className="action-icon">📍</div>
            <h3>Find Hospitals</h3>
            <p>Search for nearby healthcare facilities</p>
          </Link>

          <Link to="/book-appointment" className="action-card">
            <div className="action-icon">📅</div>
            <h3>Book Appointment</h3>
            <p>Schedule a new appointment</p>
          </Link>

          <Link to="/chat" className="action-card">
            <div className="action-icon">🤖</div>
            <h3>AI Chat</h3>
            <p>Get first-aid guidance</p>
          </Link>

          <Link to="/emergency" className="action-card">
            <div className="action-icon">🚨</div>
            <h3>Emergency</h3>
            <p>Request emergency services</p>
          </Link>
        </div>

        <div className="appointments-section">
          <h2>My Appointments</h2>
          {loading ? (
            <div className="spinner"></div>
          ) : appointments.length === 0 ? (
            <div className="no-appointments">
              <p>You don't have any appointments yet.</p>
              <Link to="/search" className="btn btn-primary">
                Book Your First Appointment
              </Link>
            </div>
          ) : (
            <div className="appointments-list">
              {appointments.map(appointment => (
                <div key={appointment._id} className="appointment-card">
                  <div className="appointment-header">
                    <div>
                      <h3>{appointment.hospital?.name || 'Hospital'}</h3>
                      <p className="doctor-name">
                        Dr. {appointment.doctor?.name || 'Doctor'} - {appointment.doctor?.specialization}
                      </p>
                    </div>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(appointment.status) }}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="appointment-details">
                    <p>
                      <strong>Date:</strong>{' '}
                      {new Date(appointment.appointmentDate).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Time:</strong> {appointment.appointmentTime}
                    </p>
                    <p>
                      <strong>Type:</strong> {appointment.consultationType}
                    </p>
                    {appointment.reason && (
                      <p>
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                    )}
                    {appointment.isEmergency && (
                      <p className="emergency-tag">🚨 Emergency</p>
                    )}
                  </div>

                  {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                    <div className="appointment-actions">
                      <button
                        onClick={() => cancelAppointment(appointment._id)}
                        className="btn btn-danger"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;




