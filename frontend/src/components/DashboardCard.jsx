import React from 'react';

const DashboardCard = ({ title, value, icon, type, description }) => {
  return (
    <div className={`card-stats glass ${type}`}>
      <div className="card-stats-body">
        <div className="card-stats-info">
          <p className="card-stats-title">{title}</p>
          <h3 className="card-stats-value">{value}</h3>
          {description && <p className="card-stats-desc">{description}</p>}
        </div>
        <div className="card-stats-icon-wrapper">
          <span className="card-stats-icon">{icon}</span>
        </div>
      </div>
      <div className="card-stats-footer-bar" />
    </div>
  );
};

export default DashboardCard;
