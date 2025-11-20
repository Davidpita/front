import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/Historico.css';

const HistoricoClinico = () => {
  const [dadosUtente, setDadosUtente] = useState(null);
  const [consultas, setConsultas] = useState([]);
  const [leituras, setLeituras] = useState([]);
  const [prescricoes, setPrescricoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarHistoricoCompleto = async () => {
      try {
        setLoading(true);
        const utenteId = currentUser?.utenteId || currentUser?.id;
        
        if (!utenteId) {
          throw new Error('ID do utente não encontrado');
        }

        console.log('Carregando histórico completo...');

        // Carrega todos os dados em paralelo
        const [dadosResponse, consultasResponse, leiturasResponse] = await Promise.all([
          utenteAPI.getMe(),                    // Dados pessoais
          utenteAPI.getConsultas(utenteId),     // Consultas
          utenteAPI.getLeiturasClinicas(),      // Leituras clínicas
        ]);

        console.log('Dados carregados:', {
          dados: dadosResponse.data,
          consultas: consultasResponse.data,
          leituras: leiturasResponse.data
        });

        setDadosUtente(dadosResponse.data);
        setConsultas(consultasResponse.data.consultas || []);
        setLeituras(leiturasResponse.data || []);

        // Carrega prescrições para cada consulta que tem prescricaoId
        const consultasComPrescricao = consultasResponse.data.consultas?.filter(consulta => 
          consulta.prescricaoId
        ) || [];

        const prescricoesCarregadas = [];
        for (const consulta of consultasComPrescricao) {
          try {
            const prescricaoResponse = await utenteAPI.getPrescricaoPorConsulta(consulta.id);
            if (prescricaoResponse.data.prescricao) {
              prescricoesCarregadas.push(prescricaoResponse.data.prescricao);
            }
          } catch (error) {
            console.warn(`Não foi possível carregar prescrição para consulta ${consulta.id}:`, error);
          }
        }

        setPrescricoes(prescricoesCarregadas);

      } catch (error) {
        console.error('Erro ao carregar histórico completo:', error);
        setError(error.response?.data?.message || 'Erro ao carregar histórico clínico');
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      carregarHistoricoCompleto();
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

  const formatarDataSimples = (dataString) => {
    return new Date(dataString).toLocaleDateString('pt-MZ');
  };

  const getTipoLabel = (tipo) => {
    const tipos = {
      'presencial': 'Presencial',
      'teleconsulta': 'Teleconsulta',
      'triagem': 'Triagem',
      'peso': 'Peso',
      'pressao_arterial': 'Pressão Arterial',
      'glicemia': 'Glicemia',
      'temperatura': 'Temperatura',
      'frequencia_cardiaca': 'Frequência Cardíaca'
    };
    return tipos[tipo] || tipo;
  };

  const formatarValorLeitura = (tipo, valor) => {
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
      default:
        return valor;
    }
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

  if (loading) {
    return <LoadingSpinner message="Carregando histórico clínico completo..." />;
  }

  if (error) {
    return (
      <div className="historico-container">
        <div className="page-header">
          <h1>Histórico Clínico</h1>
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
    <div className="historico-container">
      <div className="page-header">
        <h1 className="page-title">
          <Icon name="medical_services" className="icon-page-title" />
          Histórico Clínico Completo
        </h1>
        <p>Seu registro médico completo em um só lugar</p>
      </div>

      {/* Estatísticas Rápidas */}
      <div className="historico-stats">
        <div className="stat-card">
          <div className="stat-number">
            <Icon name="event_note" className="icon-stat consultas" />
            {consultas.length}
          </div>
          <div className="stat-label">Consultas</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            <Icon name="medication" className="icon-stat prescricoes" />
            {prescricoes.length}
          </div>
          <div className="stat-label">Prescrições</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            <Icon name="monitor_heart" className="icon-stat leituras" />
            {leituras.length}
          </div>
          <div className="stat-label">Leituras</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            <Icon name="calendar_today" className="icon-stat ultima-consulta" />
            {consultas.length > 0 ? 
              new Date(consultas[0].data).toLocaleDateString('pt-MZ', { day: '2-digit', month: '2-digit' }) 
              : '--'
            }
          </div>
          <div className="stat-label">Última Consulta</div>
        </div>
      </div>

      <div className="historico-sections">
        {/* Informações Pessoais */}
        <section className="historico-section">
          <h2 className="section-title">
            <Icon name="person" className="icon-section informacoes" />
            Informações Pessoais
          </h2>
          <div className="info-grid">
            <div className="info-item">
              <Icon name="badge" className="icon-info" />
              <label>Nome Completo:</label>
              <span>{dadosUtente?.nome || 'N/A'}</span>
            </div>
            <div className="info-item">
              <Icon name="cake" className="icon-info" />
              <label>Idade:</label>
              <span>{calcularIdade(dadosUtente?.dataNascimento)}</span>
            </div>
            <div className="info-item">
              <Icon name="event" className="icon-info" />
              <label>Data de Nascimento:</label>
              <span>
                {dadosUtente?.dataNascimento ? 
                  formatarDataSimples(dadosUtente.dataNascimento) : 'N/A'}
              </span>
            </div>
            <div className="info-item">
              <Icon name="female" className="icon-info" />
              <label>Sexo:</label>
              <span>{dadosUtente?.sexo || 'N/A'}</span>
            </div>
            <div className="info-item">
              <Icon name="phone" className="icon-info" />
              <label>Contacto:</label>
              <span>{dadosUtente?.contacto || 'N/A'}</span>
            </div>
            <div className="info-item">
              <Icon name="location_on" className="icon-info" />
              <label>Localização:</label>
              <span>{dadosUtente?.localizacao || 'N/A'}</span>
            </div>
            <div className="info-item">
              <Icon name="local_hospital" className="icon-info" />
              <label>Zona de Saúde:</label>
              <span>{dadosUtente?.zona?.nome || 'N/A'}</span>
            </div>
          
          </div>
        </section>

        {/* Consultas */}
        <section className="historico-section">
          <div className="section-header">
            <h2 className="section-title">
              <Icon name="history" className="icon-section consultas" />
              Histórico de Consultas ({consultas.length})
            </h2>
            <span className="section-subtitle">Ordenado da mais recente para a mais antiga</span>
          </div>
          
          {consultas.length > 0 ? (
            <div className="consultas-list">
              {consultas
                .sort((a, b) => new Date(b.data) - new Date(a.data))
                .map(consulta => (
                  <div key={consulta.id} className="consulta-item">
                    <div className="consulta-header">
                      <div className="consulta-title">
                        <h3>{getTipoLabel(consulta.tipo)}</h3>
                        <span className={`consulta-status ${new Date(consulta.data) > new Date() ? 'agendada' : 'realizada'}`}>
                          <Icon 
                            name={new Date(consulta.data) > new Date() ? 'schedule' : 'check_circle'} 
                            className="icon-status" 
                          />
                          {new Date(consulta.data) > new Date() ? 'Agendada' : 'Realizada'}
                        </span>
                      </div>
                      <span className="consulta-date">
                        <Icon name="access_time" className="icon-time" />
                        {formatarData(consulta.data)}
                      </span>
                    </div>
                    
                    <div className="consulta-details">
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
                      {consulta.prescricaoId && (
                        <div className="has-prescription">
                          <Icon name="medication" className="icon-prescricao" />
                          Esta consulta possui prescrição médica
                        </div>
                      )}
                    </div>
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="no-data">
              <p>Nenhuma consulta registrada</p>
            </div>
          )}
        </section>

        {/* Leituras Clínicas */}
        <section className="historico-section">
          <div className="section-header">
            <h2 className="section-title">
              <Icon name="monitor_heart" className="icon-section leituras" />
              Leituras Clínicas ({leituras.length})
            </h2>
            <span className="section-subtitle">Registros de medições e exames</span>
          </div>
          
          {leituras.length > 0 ? (
            <div className="leituras-container">
              <div className="leituras-grid">
                {leituras
                  .sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
                  .map(leitura => (
                    <div key={leitura.id} className="leitura-item">
                      <div className="leitura-header">
                        <div className="leitura-type">
                          <Icon name="favorite" className="icon-leitura" />
                          {getTipoLabel(leitura.tipo)}
                        </div>
                        <span className="leitura-date">
                          <Icon name="access_time" className="icon-time" />
                          {formatarData(leitura.dataHora)}
                        </span>
                      </div>
                      <div className="leitura-value">
                        {formatarValorLeitura(leitura.tipo, leitura.valor)}
                      </div>
                      {leitura.inseridoPor && (
                        <div className="leitura-profissional">
                          <Icon name="person" className="icon-detail" />
                          <strong>Registrado por:</strong> {leitura.inseridoPor}
                        </div>
                      )}
                      <div className="leitura-id">
                        <Icon name="tag" className="icon-id" />
                        <small>ID: {leitura.id}</small>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          ) : (
            <div className="no-data">
              <p>Nenhuma leitura clínica registrada</p>
            </div>
          )}
        </section>

        {/* Prescrições */}
        <section className="historico-section">
          <div className="section-header">
            <h2 className="section-title">
              <Icon name="medication" className="icon-section prescricoes" />
              Prescrições Médicas ({prescricoes.length})
            </h2>
            <span className="section-subtitle">Medicamentos e tratamentos prescritos</span>
          </div>
          
          {prescricoes.length > 0 ? (
            <div className="prescricoes-list">
              {prescricoes
                .sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao))
                .map(prescricao => (
                  <div key={prescricao.id} className="prescricao-item">
                    <div className="prescricao-header">
                      <div className="prescricao-title">
                        <h3>{prescricao.medicamento}</h3>
                        <span className="prescricao-status ativa">
                          <Icon name="verified" className="icon-status" />
                          Ativa
                        </span>
                      </div>
                      <span className="prescricao-date">
                        <Icon name="event" className="icon-time" />
                        Prescrita em {formatarDataSimples(prescricao.dataCriacao)}
                      </span>
                    </div>
                    
                    <div className="prescricao-details">
                      <div className="detail-row">
                        <div className="detail-item">
                          <Icon name="science" className="icon-detail" />
                          <strong>Dosagem:</strong>
                          <span>{prescricao.dosagem}</span>
                        </div>
                        <div className="detail-item">
                          <Icon name="schedule" className="icon-detail" />
                          <strong>Duração:</strong>
                          <span>{prescricao.duracao || 'Não especificada'}</span>
                        </div>
                      </div>
                      
                      {prescricao.observacoes && (
                        <div className="detail-item full-width">
                          <Icon name="notes" className="icon-detail" />
                          <strong>Observações:</strong>
                          <span className="observacoes-text">{prescricao.observacoes}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="prescricao-meta">
                      <div className="meta-item">
                        <Icon name="fingerprint" className="icon-id" />
                        <strong>ID da Prescrição:</strong>
                        <span className="prescricao-id">{prescricao.id}</span>
                      </div>
                      <div className="meta-item">
                        <Icon name="event_note" className="icon-id" />
                        <strong>ID da Consulta:</strong>
                        <span className="consulta-id">{prescricao.consultaId}</span>
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="no-data">
              <p>Nenhuma prescrição médica registrada</p>
            </div>
          )}
        </section>

        {/* Resumo do Período */}
        {consultas.length > 0 && (
          <section className="historico-section resumo-periodo">
            <h2 className="section-title">
              <Icon name="analytics" className="icon-section resumo" />
              Resumo do Período
            </h2>
            <div className="resumo-content">
              <div className="resumo-item">
                <Icon name="calendar_today" className="icon-resumo" />
                <strong>Período Monitorado:</strong>
                <span>
                  {consultas.length > 1 ? 
                    `Desde ${formatarDataSimples(consultas[consultas.length - 1].data)}` 
                    : '1 consulta registrada'
                  }
                </span>
              </div>
              <div className="resumo-item">
                <Icon name="trending_up" className="icon-resumo" />
                <strong>Taxa de Consultas/Mês:</strong>
                <span>
                  {consultas.length > 1 ? 
                    `${(consultas.length / Math.max(1, (new Date() - new Date(consultas[consultas.length - 1].data)) / (1000 * 60 * 60 * 24 * 30))).toFixed(1)} consultas por mês` 
                    : '1 consulta'
                  }
                </span>
              </div>
              <div className="resumo-item">
                <Icon name="update" className="icon-resumo" />
                <strong>Última Atualização:</strong>
                <span>{formatarData(new Date().toISOString())}</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default HistoricoClinico;