import React, { useState, useEffect } from 'react';
import API from '../services/api';

const AttendanceManagement = () => {
  const [history, setHistory] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('Present');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAttendanceHistory();
  }, []);

  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      const res = await API.get('/attendance');
      setHistory(res.data.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch personal attendance history.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!date || !status) {
      setError('Please select a date and specify status');
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await API.post('/attendance', { date, status });
      setSuccess(res.data.message || 'Attendance logged successfully!');
      setError('');
      
      // Reload history
      fetchAttendanceHistory();
      
      // Reset form variables to default
      setDate(new Date().toISOString().split('T')[0]);
      setStatus('Present');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to log attendance.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteRecord = async (targetDate) => {
    if (window.confirm(`Are you sure you want to remove your attendance log for ${targetDate}?`)) {
      try {
        setLoading(true);
        await API.delete(`/attendance?date=${targetDate}`);
        setSuccess('Attendance record deleted successfully');
        setHistory(history.filter(record => record.date !== targetDate));
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete attendance log.');
        setTimeout(() => setError(''), 4000);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditRecord = (record) => {
    setDate(record.date);
    setStatus(record.status);
    // Scroll to form smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="attendance-page">
      <div className="page-header mb-4">
        <h1 className="page-title">Attendance Tracker</h1>
        <p className="page-subtitle">Mark and manage your daily attendance logs</p>
      </div>

      {success && <div className="auth-alert success mb-4">{success}</div>}
      {error && <div className="auth-alert error mb-4">{error}</div>}

      {/* Attendance Marking Form */}
      <div className="glass p-6 mb-8" style={{ padding: '2rem' }}>
        <h3 className="chart-card-title mb-4">✍️ Log Attendance</h3>
        <form onSubmit={handleMarkAttendance} className="flex gap-4 items-end flex-wrap">
          <div className="form-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="log-date">Select Date</label>
            <input
              type="date"
              id="log-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="form-group" style={{ flex: '1 1 240px' }}>
            <label>Choose Status</label>
            <div className="attendance-toggle-buttons" style={{ maxWidth: '100%' }}>
              <button
                type="button"
                className={`btn-toggle present ${status === 'Present' ? 'active' : ''}`}
                onClick={() => setStatus('Present')}
              >
                Present
              </button>
              <button
                type="button"
                className={`btn-toggle absent ${status === 'Absent' ? 'active' : ''}`}
                onClick={() => setStatus('Absent')}
              >
                Absent
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ height: '46px', padding: '0 2rem' }}
            disabled={submitLoading}
          >
            {submitLoading ? 'Saving...' : '💾 Submit Log'}
          </button>
        </form>
      </div>

      {/* Attendance History list */}
      <h3 className="chart-card-title mb-4">📝 Attendance Log History</h3>
      {loading && history.length === 0 ? (
        <div className="loading-container text-center py-8">Loading attendance logs...</div>
      ) : history.length === 0 ? (
        <div className="empty-state glass text-center py-12">
          <span className="empty-icon">📅</span>
          <h3>No Logged Attendance</h3>
          <p>Use the form above to record your attendance for today or past dates.</p>
        </div>
      ) : (
        <div className="table-responsive glass">
          <table className="students-table">
            <thead>
              <tr>
                <th>Logged Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record._id}>
                  <td className="font-semibold">
                    {new Date(record.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </td>
                  <td>
                    <span 
                      className={`badge ${
                        record.status === 'Present' ? 'badge-dept' : 'badge-year'
                      }`}
                      style={{
                        background: record.status === 'Present' ? 'var(--color-success-glow)' : 'var(--color-danger-glow)',
                        color: record.status === 'Present' ? 'var(--color-success)' : 'var(--color-danger)',
                        border: `1px solid ${
                          record.status === 'Present' ? 'rgba(0,245,160,0.15)' : 'rgba(255,65,108,0.15)'
                        }`
                      }}
                    >
                      {record.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        type="button"
                        className="btn btn-outline btn-sm" 
                        onClick={() => handleEditRecord(record)}
                      >
                        ✏️ Edit Log
                      </button>
                      <button 
                        type="button"
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDeleteRecord(record.date)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceManagement;
