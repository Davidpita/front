import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/LeiturasClinicas.css';

const LeiturasClinicas = () => {
  const [leituras, setLeituras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarLeituras = async () => {
      try {
        setLoading(true);
        
        console.log('Carregando leituras clínicas...');
        const response = await utenteAPI.getLeiturasClinicas();
        console.log('Leituras carregadas:', response.data);
        
        setLeituras(response.data);

      } catch (error) {
        console.error('Erro ao carregar leituras:', error);
        setError(error.response?.data?.message || 'Erro ao carregar leituras clínicas');
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      carregarLeituras();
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
      'peso': 'Peso',
      'pressao_arterial': 'Pressão Arterial',
      'glicemia': 'Glicemia',
      'temperatura': 'Temperatura',
      'frequencia_cardiaca': 'Frequência Cardíaca',
      'saturacao_oxigenio': 'Saturação de Oxigénio'
    };
    return tipos[tipo] || tipo;
  };

  const getTipoIcon = (tipo) => {
    const icones = {
      'peso': 'monitor_weight',
      'pressao_arterial': 'favorite',
      'glicemia': 'science',
      'temperatura': 'device_thermostat',
      'frequencia_cardiaca': 'ecg_heart',
      'saturacao_oxigenio': 'oxygen_saturation'
    };
    return icones[tipo] || 'monitor_heart';
  };

  const formatarValor = (tipo, valor) => {
    switch (tipo) {
      case 'peso':
        return `${valor} kg`;
      case 'pressao_arterial':
        return `${valor} mmHg`;
      case 'glicemia':
        return `${valor} mg/dL`;
      case 'temperatura':
        return `${valor} °C`;
      case 'frequencia_cardiaca':
        return `${valor} bpm`;
      case 'saturacao_oxigenio':
        return `${valor}%`;
      default:
        return valor;
    }
  };

  const getValorStatus = (tipo, valor) => {
    // Lógica simples para determinar status (pode ser expandida)
    switch (tipo) {
      case 'pressao_arterial':
        const pressao = parseInt(valor);
        if (pressao < 90) return 'baixa';
        if (pressao > 140) return 'alta';
        return 'normal';
      
      case 'glicemia':
        const glicemia = parseInt(valor);
        if (glicemia < 70) return 'baixa';
        if (glicemia > 180) return 'alta';
        return 'normal';
      
      case 'temperatura':
        const temp = parseFloat(valor);
        if (temp < 36) return 'baixa';
        if (temp > 37.5) return 'alta';
        return 'normal';
      
      default:
        return 'normal';
    }
  };

  // Agrupar leituras por tipo
  const leiturasPorTipo = leituras.reduce((acc, leitura) => {
    if (!acc[leitura.tipo]) {
      acc[leitura.tipo] = [];
    }
    acc[leitura.tipo].push(leitura);
    return acc;
  }, {});

  // Ordenar tipos por quantidade de leituras
  const tiposOrdenados = Object.keys(leiturasPorTipo).sort((a, b) => 
    leiturasPorTipo[b].length - leiturasPorTipo[a].length
  );

  if (loading) {
    return <LoadingSpinner message="Carregando suas leituras clínicas..." />;
  }

  if (error) {
    return (
      <div className="leituras-container">
        <div className="page-header">
          <h1>Leituras Clínicas</h1>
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

  return (
    <div className="leituras-container">
      <div className="page-header">
        <h1 className="page-title">
          <Icon name="monitor_heart" className="icon-page-title" />
          Leituras Clínicas
        </h1>
        <p>Seus registros de medições e exames de saúde</p>
      </div>

      {/* Estatísticas */}
      <div className="leituras-stats">
        <div className="stat-card total-leituras">
          <div className="stat-icon">
            <Icon name="analytics" className="icon-stat total" />
          </div>
          <div className="stat-content">
            <div className="stat-number">{leituras.length}</div>
            <div className="stat-label">Total de Leituras</div>
          </div>
        </div>
        <div className="stat-card tipos-leituras">
          <div className="stat-icon">
            <Icon name="format_list_bulleted" className="icon-stat tipos" />
          </div>
          <div className="stat-content">
            <div className="stat-number">{tiposOrdenados.length}</div>
            <div className="stat-label">Tipos de Medição</div>
          </div>
        </div>
        <div className="stat-card ultima-leitura">
          <div className="stat-icon">
            <Icon name="schedule" className="icon-stat ultima" />
          </div>
          <div className="stat-content">
            <div className="stat-number">
              {leituras.length > 0 ? 
                new Date(leituras[0].dataHora).toLocaleDateString('pt-MZ', { day: '2-digit', month: '2-digit' }) 
                : '--'
              }
            </div>
            <div className="stat-label">Última Leitura</div>
          </div>
        </div>
      </div>

      {/* Lista de Leituras por Tipo */}
      {tiposOrdenados.length > 0 ? (
        <div className="leituras-por-tipo">
          {tiposOrdenados.map(tipo => (
            <section key={tipo} className="tipo-section">
              <div className="tipo-header">
                <div className="tipo-title">
                  <Icon name={getTipoIcon(tipo)} className="tipo-icon" />
                  <h2>{getTipoLabel(tipo)}</h2>
                  <span className="leitura-count">({leiturasPorTipo[tipo].length})</span>
                </div>
              </div>

              <div className="leituras-grid">
                {leiturasPorTipo[tipo]
                  .sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
                  .map(leitura => {
                    const status = getValorStatus(tipo, leitura.valor);
                    
                    return (
                      <div key={leitura.id} className={`leitura-card ${status}`}>
                        <div className="leitura-value">
                          {formatarValor(leitura.tipo, leitura.valor)}
                        </div>
                        <div className="leitura-meta">
                          <div className="leitura-date">
                            <Icon name="access_time" className="icon-time" />
                            {formatarData(leitura.dataHora)}
                          </div>
                          {leitura.inseridoPor && (
                            <div className="leitura-profissional">
                              <Icon name="person" className="icon-person" />
                              Registrado por: {leitura.inseridoPor}
                            </div>
                          )}
                        </div>
                        <div className="leitura-status">
                          <span className={`status-badge ${status}`}>
                            <Icon 
                              name={
                                status === 'normal' ? 'check_circle' : 
                                status === 'alta' ? 'warning' : 
                                'arrow_downward'
                              } 
                              className="icon-status" 
                            />
                            {status === 'normal' ? 'Normal' : 
                             status === 'alta' ? 'Alta' : 
                             status === 'baixa' ? 'Baixa' : 'Indefinido'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="no-leituras">
          <Icon name="monitor_heart" className="no-leituras-icon" />
          <h3>Nenhuma Leitura Clínica Encontrada</h3>
          <p>Você ainda não tem registros de leituras clínicas no sistema.</p>
          <p className="no-leituras-help">
            As leituras são registradas pelos profissionais de saúde durante suas consultas.
          </p>
        </div>
      )}

      {/* Resumo Geral */}
      {leituras.length > 0 && (
        <div className="resumo-geral">
          <h3 className="resumo-title">
            <Icon name="insights" className="icon-resumo-title" />
            Resumo das Suas Leituras
          </h3>
          <div className="resumo-content">
            <div className="resumo-item">
              <Icon name="start" className="icon-resumo" />
              <div className="resumo-text">
                <strong>Primeira leitura:</strong>
                <span>
                  {formatarData(leituras[leituras.length - 1]?.dataHora)}
                </span>
              </div>
            </div>
            <div className="resumo-item">
              <Icon name="update" className="icon-resumo" />
              <div className="resumo-text">
                <strong>Última leitura:</strong>
                <span>
                  {formatarData(leituras[0]?.dataHora)}
                </span>
              </div>
            </div>
            <div className="resumo-item">
              <Icon name="calendar_today" className="icon-resumo" />
              <div className="resumo-text">
                <strong>Período monitorado:</strong>
                <span>
                  {leituras.length > 1 ? 
                    `${Math.ceil((new Date(leituras[0].dataHora) - new Date(leituras[leituras.length - 1].dataHora)) / (1000 * 60 * 60 * 24))} dias` 
                    : '1 dia'
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeiturasClinicas;