import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './BookAppointment.css';

const BookAppointment = () => {
  const { hospitalId, doctorId } = useParams();
  const navigate = useNavigate();
  const [hospital, setHospital] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState(hospitalId || '');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(doctorId || '');
  const [formData, setFormData] = useState({
    appointmentDate: '',
    appointmentTime: '',
    consultationType: 'in-person',
    reason: '',
    isEmergency: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const fetchHospitals = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/hospitals`);
      setHospitals(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      setHospitals([]);
    }
  }, [API_URL]);

  const fetchHospital = useCallback(async () => {
    const id = selectedHospitalId || hospitalId;
    if (!id) return;
    try {
      const response = await axios.get(`${API_URL}/hospitals/${id}`);
      setHospital(response.data);
    } catch (error) {
      console.error('Error fetching hospital:', error);
    }
  }, [API_URL, selectedHospitalId, hospitalId]);

  const fetchDoctors = useCallback(async () => {
    const id = selectedHospitalId || hospitalId;
    if (!id) return;
    try {
      const response = await axios.get(`${API_URL}/hospitals/${id}/doctors`);
      const list = Array.isArray(response.data) ? response.data : [];
      setDoctors(list);

      if (doctorId) {
        setSelectedDoctor(doctorId);
        return;
      }

      setSelectedDoctor((prev) => (list.some((d) => d?._id === prev) ? prev : ''));
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctors([]);
    }
  }, [API_URL, selectedHospitalId, hospitalId, doctorId]);

  useEffect(() => {
    if (!hospitalId) {
      fetchHospitals();
    }
  }, [hospitalId, fetchHospitals]);

  useEffect(() => {
    if (selectedHospitalId || hospitalId) {
      fetchHospital();
      fetchDoctors();
    }
  }, [selectedHospitalId, hospitalId, fetchHospital, fetchDoctors]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const effectiveHospitalId = selectedHospitalId || hospitalId || hospital?._id || '';

    if (!effectiveHospitalId) {
      setError('Please select a hospital');
      setLoading(false);
      return;
    }

    if (!selectedDoctor) {
      setError('Please select a doctor');
      setLoading(false);
      return;
    }

    try {
      const appointmentData = {
        doctor: selectedDoctor,
        hospital: effectiveHospitalId,
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        consultationType: formData.consultationType,
        reason: formData.reason,
        isEmergency: formData.isEmergency
      };

      await axios.post(`${API_URL}/appointments`, appointmentData);
      setSuccess('Appointment booked successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-appointment-container">
      <div className="container">
        <h1>Book Appointment</h1>

        {hospital && (
          <div className="hospital-info-card">
            <h3>{hospital.name}</h3>
            <p>{hospital.address?.fullAddress}</p>
            <p>📞 {hospital.phone}</p>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="appointment-form">
          {!hospitalId && (
            <div className="form-group">
              <label htmlFor="hospital">Select Hospital *</label>
              <select
                id="hospital"
                name="hospital"
                className="form-control"
                value={selectedHospitalId}
                onChange={(e) => {
                  setSelectedHospitalId(e.target.value);
                  setSelectedDoctor('');
                }}
                required
              >
                <option value="">Select a hospital</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="doctor">Select Doctor *</label>
            <select
              id="doctor"
              name="doctor"
              className="form-control"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              required
              disabled={!((selectedHospitalId || hospitalId) && doctors.length)}
            >
              <option value="">
                {selectedHospitalId || hospitalId ? 'Select a doctor' : 'Select a hospital first'}
              </option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} - {doctor.specialization} (₹{doctor.consultationFee || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="appointmentDate">Appointment Date *</label>
            <input
              type="date"
              id="appointmentDate"
              name="appointmentDate"
              className="form-control"
              value={formData.appointmentDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="appointmentTime">Appointment Time *</label>
            <input
              type="time"
              id="appointmentTime"
              name="appointmentTime"
              className="form-control"
              value={formData.appointmentTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="consultationType">Consultation Type *</label>
            <select
              id="consultationType"
              name="consultationType"
              className="form-control"
              value={formData.consultationType}
              onChange={handleChange}
              required
            >
              <option value="in-person">In-Person</option>
              <option value="online">Online</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Reason for Visit</label>
            <textarea
              id="reason"
              name="reason"
              className="form-control"
              rows="4"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Describe your symptoms or reason for the appointment..."
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isEmergency"
                checked={formData.isEmergency}
                onChange={handleChange}
              />
              <span>This is an emergency</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;




