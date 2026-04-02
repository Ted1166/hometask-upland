import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo-container">
          <img 
            src="/logo.png" 
            alt="Blockchain Explorer Logo" 
            className="header-logo"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              e.target.parentElement.querySelector('.fallback-icon').style.display = 'inline-block';
            }}
          />
          <span className="fallback-icon" style={{ display: 'none' }}>⛓️</span>
        </div>
        <h1 className="header-title">
          Blockchain Explorer
        </h1>
        <p className="header-subtitle">Real-time blockchain visualization and interaction</p>
      </div>
    </header>
  );
};

export default Header;