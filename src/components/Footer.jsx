import React from 'react';
import Icon from '../components/Icon';
import './../styles/Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          {/* Logo e Descrição */}
          <div className="footer-section">
            <div className="footer-logo">
              <div className="footer-logo-circle">
                <Icon name="medical_services" className="footer-logo-icon" />
              </div>
              <div className="footer-logo-text">
                <h3>eSaúde Local</h3>
                <p>Sistema de Saúde Digital para Moçambique</p>
              </div>
            </div>
            <p className="footer-description">
              Conectando comunidades aos cuidados de saúde através da tecnologia.
            </p>
          </div>

          {/* Contactos de Emergência */}
          <div className="footer-section">
            <h4>Contactos de Emergência</h4>
            <div className="emergency-contacts">
              <div className="emergency-item">
                <Icon name="local_hospital" className="emergency-icon" />
                <div>
                  <strong>Emergência Médica</strong>
                  <span>119</span>
                </div>
              </div>
              <div className="emergency-item">
                <Icon name="phone" className="emergency-icon" />
                <div>
                  <strong>Linha de Apoio</strong>
                  <span>84 20 20 20 20</span>
                </div>
              </div>
            </div>
          </div>

          {/* Links Rápidos */}
          <div className="footer-section">
            <h4>Links Rápidos</h4>
            <div className="footer-links">
              <a href="/consultas" className="footer-link">Minhas Consultas</a>
              <a href="/prescricoes" className="footer-link">Prescrições</a>
              <a href="/leituras" className="footer-link">Leituras Clínicas</a>
              <a href="/triagem" className="footer-link">Auto-Triagem</a>
            </div>
          </div>

          {/* Informações do Sistema */}
          <div className="footer-section">
            <h4>Suporte</h4>
            <div className="support-info">
              <div className="support-item">
                <Icon name="schedule" className="support-icon" />
                <span>Disponível 24/7</span>
              </div>
              <div className="support-item">
                <Icon name="language" className="support-icon" />
                <span>Português / Emakhuwa</span>
              </div>
              <div className="support-item">
                <Icon name="security" className="support-icon" />
                <span>Dados Protegidos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            <Icon name="copyright" className="copyright-icon" />
            <span>{currentYear} eSaúde Local. Todos os direitos reservados.</span>
          </div>
          <div className="footer-version">
            <span>v2.1.0 | Ministério da Saúde</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;