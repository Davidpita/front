import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import './../styles/Header.css';

const Header = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <div className="logo-icon-container">
            <div className="logo-circle">
              <Icon name="medical_services" className="logo-icon" />
            </div>
            <div className="logo-text">
              <h1>eSaúde Local</h1>
              <span>Portal do Utente</span>
            </div>
          </div>
        </Link>
        
        {currentUser && (
          <nav className="nav">
            <Link to="/" className="nav-link">Dashboard</Link>
            <Link to="/historico" className="nav-link">Histórico</Link>
            <Link to="/consultas" className="nav-link">Consultas</Link>
            <Link to="/prescricoes" className="nav-link">Prescrições</Link>
            <Link to="/leituras" className="nav-link">Leituras</Link>
            <Link to="/triagem" className="nav-link">Triagem</Link>
            <Link to="/notificacoes" className="nav-link">Notificações</Link>
            <button onClick={handleLogout} className="logout-btn">
              Sair
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;