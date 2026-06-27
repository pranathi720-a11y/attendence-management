import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Profile = ({ onProfileUpdate, onLogout }) => {
  const [formData, setFormData] = useState({
    studentId: '',
    name: '',
    email: '',
    department: '',
    year: '1st Year',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const { studentId, name, email, department, year, password } = formData;

  useEffect(() => {
    fetchProfileDetails();
  }, []);

  const fetchProfileDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get('/students/profile');
      const student = res.data.data;
      setFormData({
        studentId: student.studentId || '',
        name: student.name || '',
        email: student.email || '',
        department: student.department || '',
        year: student.year || '1st Year',
        password: '', // Keep blank unless updating
      });
    } catch (err) {
      console.error(err);
      setError('Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentId || !name || !email || !department || !year) {
      setError('All fields except password are required');
      return;
    }

    try {
      setLoading(true);
      // Remove empty password from submission payload
      const payload = { ...formData };
      if (!payload.password) delete payload.password;

      const res = await API.put('/students/profile', payload);
      setSuccess('Profile updated successfully!');
      
      // Update local storage values
      localStorage.setItem('user', JSON.stringify(res.data.data));
      
      // Update profile info in root App component
      if (onProfileUpdate) onProfileUpdate(res.data.data);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        'WARNING: Are you sure you want to delete your profile? This will permanently delete your account, credentials, and entire attendance history. This action cannot be undone.'
      )
    ) {
      try {
        setLoading(true);
        await API.delete('/students/profile');
        alert('Your account has been deleted.');
        
        // Log out user
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (onLogout) onLogout();
        navigate('/login');
      } catch (err) {
        console.error(err);
        setError('Failed to delete account.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="profile-page">
      <div className="page-header mb-4">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">View and update your student account credentials</p>
      </div>

      {success && <div className="auth-alert success mb-4">{success}</div>}
      {error && <div className="auth-alert error mb-4">{error}</div>}

      <div className="glass p-6" style={{ padding: '2.5rem', maxWidth: '600px' }}>
        {loading && !name ? (
          <div>Loading profile details...</div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="form-group">
              <label htmlFor="studentId">Student ID / Roll No</label>
              <input
                type="text"
                id="studentId"
                name="studentId"
                value={studentId}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="department">Department</label>
              <input
                type="text"
                id="department"
                name="department"
                value={department}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="year">Academic Year</label>
              <select
                id="year"
                name="year"
                value={year}
                onChange={handleInputChange}
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="password">New Password (leave blank to keep current)</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter a new password"
                value={password}
                onChange={handleInputChange}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: '1rem' }}
            >
              {loading ? 'Updating Profile...' : 'Save Profile Changes'}
            </button>
          </form>
        )}
      </div>

      {/* Danger Zone (Account Deletion) */}
      <div className="glass p-6" style={{ padding: '2rem', maxWidth: '600px', marginTop: '2rem', border: '1px solid rgba(255, 65, 108, 0.25)' }}>
        <h3 className="chart-card-title" style={{ color: 'var(--color-danger)' }}>⚠️ Danger Zone</h3>
        <p className="text-sm text-dim mb-4" style={{ marginTop: '0.5rem' }}>
          Deleting your profile is permanent and will delete all your attendance entries from the system.
        </p>
        <button 
          type="button" 
          className="btn btn-danger"
          onClick={handleDeleteAccount}
          disabled={loading}
        >
          Delete Account
        </button>
      </div>
    </div>
  );
};

export default Profile;
