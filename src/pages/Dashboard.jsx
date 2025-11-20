import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import NotificationCard from '../components/NotificationCard';
import Icon from '../components/Icon';
import './../styles/Dashboard.css';

const Dashboard = () => {
  const [dadosUtente, setDadosUtente] = useState(null);
  const [ultimasNotificacoes, setUltimasNotificacoes] = useState([]);
  const [proximaConsulta, setProximaConsulta] = useState(null);
  const [totalConsultas, setTotalConsultas] = useState(0);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const utenteId = currentUser?.utenteId || currentUser?.id;
        
        if (!utenteId) {
          throw new Error('ID do utente não encontrado');
        }

        // Carrega dados pessoais do utente
        const [meResponse, consultasResponse] = await Promise.all([
          utenteAPI.getMe(),
          utenteAPI.getConsultas(utenteId)
        ]);

        setDadosUtente(meResponse.data);
        setTotalConsultas(consultasResponse.data.totalConsultas || 0);
        
        // Encontrar próxima consulta
        const consultasFuturas = consultasResponse.data.consultas
          .filter(consulta => new Date(consulta.data) > new Date())
          .sort((a, b) => new Date(a.data) - new Date(b.data));
        
        if (consultasFuturas.length > 0) {
          setProximaConsulta(consultasFuturas[0]);
        }

        // Usa notificações mockadas
        setUltimasNotificacoes([]); // Sem notificações por enquanto

      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      carregarDados();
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

  const formatarDataNascimento = (dataString) => {
    return new Date(dataString).toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const calcularIdade = (dataNascimento) => {
    if (!dataNascimento) return 'N/A';
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    
    return `${idade} anos`;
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
    return <LoadingSpinner message="Carregando dashboard..." />;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>
          <Icon name="person" size="large" className="icon-white" />
          Bem-vindo, {dadosUtente?.nome || 'Utente'}!
        </h1>
        <p>Seu portal de saúde pessoal - {dadosUtente?.zona?.nome || 'Moçambique'}</p>
      </div>

      <div className="dashboard-grid">
        {/* Cartão de Resumo Pessoal */}
        <div className="dashboard-card summary-card">
          <h2>
            <Icon name="badge" className="icon-primary" />
            Seus Dados Pessoais
          </h2>
          <div className="summary-content">
            <div className="summary-item">
              <span className="label">Nome Completo:</span>
              <span className="value">{dadosUtente?.nome || 'N/A'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Idade:</span>
              <span className="value">{calcularIdade(dadosUtente?.dataNascimento)}</span>
            </div>
            <div className="summary-item">
              <span className="label">Sexo:</span>
              <span className="value">{dadosUtente?.sexo || 'N/A'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Contacto:</span>
              <span className="value">{dadosUtente?.contacto || 'N/A'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Localização:</span>
              <span className="value">{dadosUtente?.localizacao || 'N/A'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Zona de Saúde:</span>
              <span className="value">{dadosUtente?.zona?.nome || 'N/A'}</span>
            </div>
            <div className="summary-item">
              <span className="label">Data de Nascimento:</span>
              <span className="value">
                {dadosUtente?.dataNascimento ? 
                  formatarDataNascimento(dadosUtente.dataNascimento) : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Próxima Consulta */}
        {proximaConsulta ? (
          <div className="dashboard-card appointment-card">
            <h2>
              <Icon name="event_available" className="icon-white" />
              Próxima Consulta
            </h2>
            <div className="appointment-details">
              <p>
                <Icon name="schedule" className="icon-white" />
                <strong>Data:</strong> {formatarData(proximaConsulta.data)}
              </p>
              <p>
                <Icon name="medical_services" className="icon-white" />
                <strong>Tipo:</strong> {getTipoLabel(proximaConsulta.tipo)}
              </p>
              {proximaConsulta.resumo && (
                <p>
                  <Icon name="description" className="icon-white" />
                  <strong>Resumo:</strong> {proximaConsulta.resumo}
                </p>
              )}
            </div>
            <div className="appointment-actions">
              <Link to="/consultas" className="btn btn-outline btn-white">
                <Icon name="list_alt" />
                Ver Todas as Consultas
              </Link>
            </div>
          </div>
        ) : (
          <div className="dashboard-card no-appointment-card">
            <h2>
              <Icon name="event_available" className="icon-primary" />
              Próximas Consultas
            </h2>
            <div className="no-appointment-message">
              <p>Nenhuma consulta futura agendada</p>
              <Link to="/consultas" className="btn btn-primary">
                <Icon name="history" />
                Ver Consultas Anteriores
              </Link>
            </div>
          </div>
        )}

        {/* Ações Rápidas */}
        <div className="dashboard-card quick-actions-card">
          <h2>
            <Icon name="flash_on" className="icon-primary" />
            Ações Rápidas
          </h2>
          <div className="action-buttons">
            <Link to="/consultas" className="action-btn primary">
              <Icon name="event_note" className="icon-white" />
              <span className="action-text">Minhas Consultas</span>
              <span className="action-badge">{totalConsultas}</span>
            </Link>
            <Link to="/prescricoes" className="action-btn">
              <Icon name="medication" className="icon-primary" />
              <span className="action-text">Prescrições</span>
            </Link>
            <Link to="/leituras" className="action-btn">
              <Icon name="monitor_heart" className="icon-primary" />
              <span className="action-text">Leituras Clínicas</span>
            </Link>
            <Link to="/historico" className="action-btn">
              <Icon name="history" className="icon-primary" />
              <span className="action-text">Histórico Completo</span>
            </Link>
          </div>
        </div>

        {/* Novo card para Triagem */}
        <div className="dashboard-card" onClick={() => navigate('/triagem')}>
          <div className="card-icon">
            <Icon name="medical_services" className="icon-card" />
          </div>
          <h3>Auto-Triagem</h3>
          <p>Faça uma avaliação inicial de saúde</p>
          <div className="card-badge new">NOVO</div>
        </div>

        {/* Últimas Notificações */}
        <div className="dashboard-card notifications-card">
          <div className="notifications-header">
            <h2>
              <Icon name="notifications" className="icon-primary" />
              Notificações
            </h2>
            <span className="notifications-badge">{ultimasNotificacoes.length}</span>
          </div>
          <div className="notifications-list">
            {ultimasNotificacoes.length > 0 ? (
              ultimasNotificacoes.map(notificacao => (
                <NotificationCard 
                  key={notificacao.id} 
                  notification={notificacao} 
                />
              ))
            ) : (
              <div className="no-notifications">
                <Icon name="notifications_off" className="icon-muted" size="large" />
                <p>Nenhuma notificação recente</p>
              </div>
            )}
          </div>
          <div className="notifications-footer">
            <Link to="/notificacoes" className="view-all-link">
              Ver todas as notificações
              <Icon name="arrow_forward" size="small" />
            </Link>
          </div>
        </div>
      </div>

      {/* Estatísticas Rápidas */}
      <div className="stats-section">
        <h3>
          <Icon name="analytics" className="icon-primary" />
          Resumo da Sua Saúde
        </h3>
        <div className="stats-grid">
          <div className="stat-card consultation-stat">
            <Icon name="event_note" className="icon-white" size="xlarge" />
            <div className="stat-content">
              <div className="stat-number">{totalConsultas}</div>
              <div className="stat-label">Consultas Totais</div>
            </div>
          </div>
          <div className="stat-card prescription-stat">
            <Icon name="medication" className="icon-white" size="xlarge" />
            <div className="stat-content">
              <div className="stat-number">0</div>
              <div className="stat-label">Prescrições Ativas</div>
            </div>
          </div>
          <div className="stat-card reading-stat">
            <Icon name="monitor_heart" className="icon-white" size="xlarge" />
            <div className="stat-content">
              <div className="stat-number">0</div>
              <div className="stat-label">Leituras Recentes</div>
            </div>
          </div>
          <div className="stat-card notification-stat">
            <Icon name="notifications" className="icon-white" size="xlarge" />
            <div className="stat-content">
              <div className="stat-number">{ultimasNotificacoes.filter(n => n.status === 'nao_lida').length}</div>
              <div className="stat-label">Notificações Não Lidas</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;