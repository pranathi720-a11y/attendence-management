import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        <NavLink 
          to="/" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="link-icon">📈</span>
          <span className="link-text">Dashboard</span>
        </NavLink>

        <NavLink 
          to="/profile" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="link-icon">👤</span>
          <span className="link-text">My Profile</span>
        </NavLink>

        <NavLink 
          to="/attendance" 
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="link-icon">📝</span>
          <span className="link-text">Attendance</span>
        </NavLink>
      </div>
      
      <div className="sidebar-footer">
        <p className="footer-title">College Mini Project</p>
        <p className="footer-subtitle">MERN Stack © 2026</p>
      </div>
    </aside>
  );
};

export default Sidebar;
