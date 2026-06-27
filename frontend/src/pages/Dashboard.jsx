import React, { useState, useEffect } from 'react';
import API from '../services/api';
import DashboardCard from '../components/DashboardCard';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await API.get('/attendance/stats');
      setStats(res.data.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to fetch personal dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return <div className="dashboard-loading">Loading Personal Metrics...</div>;
  }

  const {
    totalDays = 0,
    presentStudents = 0, // Maps to personal present count
    absentStudents = 0,  // Maps to personal absent count
    attendancePercentage = '0.0',
    trends = [],
  } = stats || {};

  return (
    <div className="dashboard-page">
      <div className="dashboard-header mb-4">
        <h1 className="page-title">My Dashboard</h1>
        <p className="page-subtitle">Track your personal attendance statistics and daily trends</p>
      </div>

      {error && <div className="auth-alert error mb-4">{error}</div>}

      {/* Stats Cards Grid */}
      <div className="dashboard-grid">
        <DashboardCard
          title="Total Days Logged"
          value={totalDays}
          icon="📅"
          type="primary"
          description="Total marked attendance days"
        />
        <DashboardCard
          title="Days Present"
          value={presentStudents}
          icon="✅"
          type="success"
          description={`${totalDays > 0 ? ((presentStudents / totalDays) * 100).toFixed(0) : 0}% of logged classes`}
        />
        <DashboardCard
          title="Days Absent"
          value={absentStudents}
          icon="❌"
          type="danger"
          description={`${totalDays > 0 ? ((absentStudents / totalDays) * 100).toFixed(0) : 0}% of logged classes`}
        />
        <DashboardCard
          title="My Attendance Rate"
          value={`${attendancePercentage}%`}
          icon="📈"
          type="warning"
          description={parseFloat(attendancePercentage) >= 75 ? "Meeting requirement (>=75%)" : "Below requirement (<75%)"}
        />
      </div>

      {/* Detailed Analysis Section */}
      <div className="dashboard-charts-section">
        {/* Progress Circular Gauge Card */}
        <div className="chart-card glass">
          <h3 className="chart-card-title">Attendance Percentage</h3>
          <div className="flex flex-col items-center justify-center h-full py-4">
            <div className="progress-ring-container">
              <svg className="progress-ring" width="160" height="160">
                <circle
                  className="progress-ring-bg"
                  strokeWidth="12"
                  fill="transparent"
                  r="70"
                  cx="80"
                  cy="80"
                />
                <circle
                  className="progress-ring-fill"
                  strokeWidth="12"
                  strokeDasharray={`${2 * Math.PI * 70}`}
                  strokeDashoffset={`${
                    2 * Math.PI * 70 - (parseFloat(attendancePercentage) / 100) * (2 * Math.PI * 70)
                  }`}
                  strokeLinecap="round"
                  fill="transparent"
                  r="70"
                  cx="80"
                  cy="80"
                  style={{
                    stroke: parseFloat(attendancePercentage) >= 75 ? 'var(--color-success)' : 'var(--color-danger)',
                  }}
                />
              </svg>
              <div className="progress-ring-text">
                <span 
                  className="percentage"
                  style={{
                    color: parseFloat(attendancePercentage) >= 75 ? 'var(--color-success)' : 'var(--color-danger)',
                  }}
                >
                  {Math.round(parseFloat(attendancePercentage))}%
                </span>
                <span className="label">Present</span>
              </div>
            </div>
            <p className="text-center text-sm text-dim mt-4">
              Minimum college requirement is 75%
            </p>
          </div>
        </div>

        {/* Weekly Trend Bar Graph */}
        <div className="chart-card glass">
          <h3 className="chart-card-title">Last 7 Days Ledger</h3>
          <p className="chart-card-subtitle">Personal daily presence tracking timeline</p>
          <div className="trend-bar-chart">
            {trends.length > 0 ? (
              trends.map((item, idx) => (
                <div key={idx} className="trend-bar-col">
                  <div className="trend-bar-wrapper">
                    <div 
                      className="trend-bar" 
                      style={{ 
                        height: item.status === 'Not Marked' ? '5%' : '100%',
                        background: item.status === 'Present' 
                          ? 'var(--gradient-success)' 
                          : item.status === 'Absent' 
                          ? 'var(--gradient-danger)' 
                          : 'rgba(255,255,255,0.05)'
                      }}
                    >
                      <span className="trend-bar-tooltip">{item.status}</span>
                    </div>
                  </div>
                  <span className="trend-bar-label">{item.date}</span>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center h-full w-full text-dim">
                No attendance history logs available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
