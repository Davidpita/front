import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Certifique-se que Link está importado
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/Login.css';

const Login = () => {
  const [contacto, setContacto] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const { login, error, clearError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearError();

    // Formata o contacto (remove espaços e caracteres especiais)
    const contactoFormatado = contacto.replace(/\D/g, '');

    try {
      console.log('Tentando login com:', { contacto: contactoFormatado });
      await login(contactoFormatado, senha);
      navigate('/');
    } catch (err) {
      console.error('Erro no handleSubmit:', err);
      // O erro já é tratado no AuthContext
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Autenticando..." />;
  }

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo-circle">
            <Icon name="medical_services" className="logo-icon" />
          </div>
          <h1 className="welcome-text">WELCOME</h1>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              <Icon name="error" className="error-icon" />
              {error}
            </div>
          )}

          <div className="form-group">
            <div className="input-with-icon">
              <Icon name="person" className="input-icon" />
              <input
                type="tel"
                id="contacto"
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
                placeholder="Número de Contacto"
                required
                disabled={loading}
                className="login-input"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-with-icon">
              <Icon name="lock" className="input-icon" />
              <input
                type="password"
                id="senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Password"
                required
                disabled={loading}
                className="login-input"
              />
            </div>
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="checkbox"
              />
              <span className="checkmark"></span>
              Lembrar-me
            </label>
          </div>

          <button 
            type="submit" 
            className="login-btn" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Icon name="hourglass_empty" className="btn-spinner" />
                A ENTRAR...
              </>
            ) : (
              <>
                ENTRAR
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <div className="register-link">
            <span>Não tem uma conta? </span>
            <Link to="/registro" className="register-btn">
              <Icon name="person_add" className="register-icon" />
              Criar Conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;