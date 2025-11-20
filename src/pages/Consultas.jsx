import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/Consultas.css';

const Consultas = () => {
  const [consultasData, setConsultasData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarConsultas = async () => {
      try {
        setLoading(true);
        const utenteId = currentUser?.utenteId || currentUser?.id;
        
        if (!utenteId) {
          throw new Error('ID do utente não encontrado');
        }

        console.log('Carregando consultas para utente:', utenteId);
        const response = await utenteAPI.getConsultas(utenteId);
        console.log('Dados das consultas:', response.data);
        
        setConsultasData(response.data);
      } catch (error) {
        console.error('Erro ao carregar consultas:', error);
        setError(error.response?.data?.message || 'Erro ao carregar consultas');
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      carregarConsultas();
    }
  }, [currentUser]);

  const formatarData = (dataString) => {
    return new Date(dataString).toLocaleString('pt-MZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTipoLabel = (tipo) => {
    const tipos = {
      'presencial': 'Presencial',
      'teleconsulta': 'Teleconsulta',
      'triagem': 'Triagem'
    };
    return tipos[tipo] || tipo;
  };

  if (loading) {
    return <LoadingSpinner message="Carregando suas consultas..." />;
  }

  if (error) {
    return (
      <div className="consultas-container">
        <div className="page-header">
          <h1>Minhas Consultas</h1>
        </div>
        <div className="error-message">
          <Icon name="error" className="icon-error" /> {error}
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="btn btn-primary"
          style={{ marginTop: '20px' }}
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  if (!consultasData) {
    return (
      <div className="consultas-container">
        <div className="page-header">
          <h1>Minhas Consultas</h1>
        </div>
        <p className="no-data">Nenhum dado de consultas disponível</p>
      </div>
    );
  }

  const { utente, totalConsultas, consultas } = consultasData;

  // Separar consultas futuras e passadas
  const consultasFuturas = consultas
    .filter(consulta => new Date(consulta.data) > new Date())
    .sort((a, b) => new Date(a.data) - new Date(b.data));

  const consultasPassadas = consultas
    .filter(consulta => new Date(consulta.data) <= new Date())
    .sort((a, b) => new Date(b.data) - new Date(a.data));

  return (
    <div className="consultas-container">
      <div className="page-header">
        <h1>Minhas Consultas</h1>
        <p>Olá, {utente?.nome}! Você tem {totalConsultas} consultas no total.</p>
      </div>

      {/* Consultas Futuras */}
      <section className="consultas-section">
        <h2 className="section-title">
          <Icon name="event_available" className="icon-section future" /> 
          Próximas Consultas ({consultasFuturas.length})
        </h2>
        {consultasFuturas.length > 0 ? (
          <div className="consultas-list">
            {consultasFuturas.map(consulta => (
              <div key={consulta.id} className="consulta-card future">
                <div className="consulta-header">
                  <h3>{getTipoLabel(consulta.tipo)}</h3>
                  <span className="consulta-status agendada">Agendada</span>
                </div>
                <div className="consulta-details">
                  <div className="detail-item">
                    <Icon name="calendar_today" className="icon-detail" />
                    <strong>Data:</strong> {formatarData(consulta.data)}
                  </div>
                  <div className="detail-item">
                    <Icon name="medical_services" className="icon-detail" />
                    <strong>Tipo:</strong> {getTipoLabel(consulta.tipo)}
                  </div>
                  {consulta.profissionalId && (
                    <div className="detail-item">
                      <Icon name="person" className="icon-detail" />
                      <strong>Profissional:</strong> {consulta.profissionalId}
                    </div>
                  )}
                  {consulta.resumo && (
                    <div className="detail-item">
                      <Icon name="description" className="icon-detail" />
                      <strong>Resumo:</strong> {consulta.resumo}
                    </div>
                  )}
                </div>
                {consulta.prescricao && (
                  <div className="consulta-prescricao">
                    <span className="prescricao-badge">
                      <Icon name="medication" className="icon-prescricao" /> 
                      Com prescrição
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">Nenhuma consulta futura agendada</p>
        )}
      </section>

      {/* Consultas Passadas */}
      <section className="consultas-section">
        <h2 className="section-title">
          <Icon name="history" className="icon-section past" /> 
          Consultas Anteriores ({consultasPassadas.length})
        </h2>
        {consultasPassadas.length > 0 ? (
          <div className="consultas-list">
            {consultasPassadas.map(consulta => (
              <div key={consulta.id} className="consulta-card past">
                <div className="consulta-header">
                  <h3>{getTipoLabel(consulta.tipo)}</h3>
                  <span className="consulta-status realizada">Realizada</span>
                </div>
                <div className="consulta-details">
                  <div className="detail-item">
                    <Icon name="calendar_today" className="icon-detail" />
                    <strong>Data:</strong> {formatarData(consulta.data)}
                  </div>
                  <div className="detail-item">
                    <Icon name="medical_services" className="icon-detail" />
                    <strong>Tipo:</strong> {getTipoLabel(consulta.tipo)}
                  </div>
                  {consulta.profissionalId && (
                    <div className="detail-item">
                      <Icon name="person" className="icon-detail" />
                      <strong>Profissional</strong> 
                    </div>
                  )}
                  {consulta.resumo && (
                    <div className="detail-item">
                      <Icon name="description" className="icon-detail" />
                      <strong>Resumo:</strong> {consulta.resumo}
                    </div>
                  )}
                </div>
                {consulta.prescricao && (
                  <div className="consulta-prescricao">
                    <span className="prescricao-badge">
                      <Icon name="medication" className="icon-prescricao" /> 
                      Com prescrição
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">Nenhuma consulta anterior registrada</p>
        )}
      </section>

      {/* Resumo */}
      <div className="consultas-resumo">
        <h3 className="section-title">
          <Icon name="analytics" className="icon-section resumo" /> 
          Resumo
        </h3>
        <div className="resumo-grid">
          <div className="resumo-item">
            <span className="resumo-number">
              <Icon name="event_note" className="icon-resumo total" /> 
              {totalConsultas}
            </span>
            <span className="resumo-label">Total de Consultas</span>
          </div>
          <div className="resumo-item">
            <span className="resumo-number">
              <Icon name="upcoming" className="icon-resumo futuras" /> 
              {consultasFuturas.length}
            </span>
            <span className="resumo-label">Próximas</span>
          </div>
          <div className="resumo-item">
            <span className="resumo-number">
              <Icon name="check_circle" className="icon-resumo realizadas" /> 
              {consultasPassadas.length}
            </span>
            <span className="resumo-label">Realizadas</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Consultas;