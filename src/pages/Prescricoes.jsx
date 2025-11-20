// pages/Prescricoes/index.jsx - SIMPLIFICADO
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/Prescricoes.css';

const Prescricoes = () => {
  const [consultas, setConsultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [baixandoPDF, setBaixandoPDF] = useState({});
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarDados = async () => {
      try {
        setLoading(true);
        const utenteId = currentUser?.utenteId || currentUser?.id;
        
        if (!utenteId) {
          throw new Error('ID do utente não encontrado');
        }

        console.log('🔄 Carregando consultas do utente:', utenteId);
        
        // As prescrições já vêm incluídas nas consultas!
        const response = await utenteAPI.getConsultas(utenteId);
        
        // A resposta pode vir em diferentes formatos
        let todasConsultas = [];
        if (response.data.consultas && Array.isArray(response.data.consultas)) {
          todasConsultas = response.data.consultas;
        } else if (Array.isArray(response.data)) {
          todasConsultas = response.data;
        } else {
          todasConsultas = [];
        }
        
        console.log('📋 Consultas carregadas:', todasConsultas);
        setConsultas(todasConsultas);

      } catch (error) {
        console.error('❌ Erro ao carregar prescrições:', error);
        setError(error.response?.data?.message || 'Erro ao carregar prescrições');
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      carregarDados();
    }
  }, [currentUser]);

  // FUNÇÃO PARA BAIXAR PDF - MANTIDA
  const baixarPDF = async (prescricaoId, consultaId) => {
    try {
      setBaixandoPDF(prev => ({ ...prev, [prescricaoId]: true }));
      
      console.log(`📥 Baixando PDF da prescrição: ${prescricaoId}`);
      
      const response = await utenteAPI.downloadPrescricaoPDF(prescricaoId);
      
      const blob = new Blob([response.data], { 
        type: response.headers['content-type'] || 'application/pdf' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const consulta = consultas.find(c => c.id === consultaId);
      const nomePaciente = consulta?.utente?.nome || 'prescricao';
      const nomeArquivo = `prescricao_${nomePaciente.replace(/\s/g, '_')}.pdf`;
      
      link.download = nomeArquivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);
      
      console.log('✅ PDF baixado com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao baixar PDF:', error);
      alert('Erro ao baixar o PDF. Tente novamente mais tarde.');
    } finally {
      setBaixandoPDF(prev => ({ ...prev, [prescricaoId]: false }));
    }
  };

  const formatarData = (dataString) => {
    return new Date(dataString).toLocaleString('pt-MZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatarDataPrescricao = (dataString) => {
    return new Date(dataString).toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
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

  // Consultas COM prescrição (já vem no objeto)
  const consultasComPrescricao = consultas.filter(consulta => 
    consulta.prescricao && consulta.prescricao.id
  );

  // Consultas SEM prescrição
  const consultasSemPrescricao = consultas.filter(consulta => 
    !consulta.prescricao || !consulta.prescricao.id
  );

  console.log('🔍 Estado atual:', {
    totalConsultas: consultas.length,
    comPrescricao: consultasComPrescricao.length,
    semPrescricao: consultasSemPrescricao.length
  });

  if (loading) {
    return <LoadingSpinner message="Carregando suas prescrições..." />;
  }

  if (error) {
    return (
      <div className="prescricoes-container">
        <div className="page-header">
          <h1>Minhas Prescrições</h1>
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
    <div className="prescricoes-container">
      <div className="page-header">
        <h1 className="page-title">
          <Icon name="medication" className="icon-page-title" />
          Minhas Prescrições
        </h1>
        <p>Medicamentos e tratamentos prescritos nas suas consultas</p>
      </div>

      {/* Estatísticas */}
      <div className="prescricoes-stats">
        <div className="stat-card">
          <div className="stat-content">
            <Icon name="description" className="icon-stat icon-primary" />
            <div className="stat-number">{consultasComPrescricao.length}</div>
            <div className="stat-label">Prescrições</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <Icon name="event_note" className="icon-stat icon-primary" />
            <div className="stat-number">{consultas.length}</div>
            <div className="stat-label">Consultas Totais</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <Icon name="event_busy" className="icon-stat icon-muted" />
            <div className="stat-number">{consultasSemPrescricao.length}</div>
            <div className="stat-label">Sem Prescrição</div>
          </div>
        </div>
      </div>

      {/* Prescrições */}
      <section className="prescricoes-section">
        <h2 className="section-title">
          <Icon name="list_alt" className="icon-section icon-primary" />
          Prescrições Médicas ({consultasComPrescricao.length})
        </h2>
        
        {consultasComPrescricao.length > 0 ? (
          <div className="prescricoes-list">
            {consultasComPrescricao.map((consulta) => {
              const prescricao = consulta.prescricao;
              
              return (
                <div key={consulta.id} className="prescricao-card">
                  <div className="prescricao-header">
                    <div className="prescricao-title">
                      <h3>{prescricao.medicamento}</h3>
                      <span className="prescricao-date">
                        <Icon name="event" className="icon-date icon-muted" />
                        {formatarDataPrescricao(prescricao.dataCriacao)}
                      </span>
                    </div>
                    <span className="consulta-type">
                      <Icon name="local_hospital" className="icon-consulta-type icon-white" />
                      {getTipoLabel(consulta.tipo)}
                    </span>
                  </div>

                  <div className="prescricao-details">
                    <div className="detail-row">
                      <div className="detail-item">
                        <strong>
                          <Icon name="medication" className="icon-detail icon-primary" />
                          Medicamento:
                        </strong>
                        <span>{prescricao.medicamento}</span>
                      </div>
                    </div>

                    <div className="detail-row">
                      <div className="detail-item">
                        <strong>
                          <Icon name="science" className="icon-detail icon-primary" />
                          Dosagem:
                        </strong>
                        <span>{prescricao.dosagem}</span>
                      </div>
                      <div className="detail-item">
                        <strong>
                          <Icon name="schedule" className="icon-detail icon-primary" />
                          Duração:
                        </strong>
                        <span>{prescricao.duracao}</span>
                      </div>
                    </div>

                    {prescricao.observacoes && (
                      <div className="detail-row">
                        <div className="detail-item full-width">
                          <strong>
                            <Icon name="notes" className="icon-detail icon-primary" />
                            Observações:
                          </strong>
                          <span className="observacoes-text">{prescricao.observacoes}</span>
                        </div>
                      </div>
                    )}

                    <div className="prescricao-meta">
                      <div className="meta-item">
                        <strong>
                          <Icon name="" className="icon-meta icon-muted" />
                          Data da Consulta:
                        </strong>
                        <span>{formatarData(consulta.data)}</span>
                      </div>
                      <div className="meta-item">
                      </div>
                    </div>
                  </div>

                  <div className="prescricao-footer">
                    <div className="status-badge ativa">
                      <Icon name="check_circle" className="icon-status icon-success" />
                      Prescrição Ativa
                    </div>
                    
                    {/* BOTÃO PARA BAIXAR PDF */}
                    <button 
                      className="btn-download-pdf"
                      onClick={() => baixarPDF(prescricao.id, consulta.id)}
                      disabled={baixandoPDF[prescricao.id]}
                    >
                      {baixandoPDF[prescricao.id] ? (
                        <>
                          <Icon name="hourglass_empty" className="icon-download" />
                          Baixando...
                        </>
                      ) : (
                        <>
                          <Icon name="picture_as_pdf" className="icon-download" />
                          Baixar PDF
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="no-prescricoes">
            <Icon name="medication" className="no-prescricoes-icon icon-muted" />
            <h3>Nenhuma Prescrição Encontrada</h3>
            <p>Você ainda não tem prescrições médicas associadas às suas consultas.</p>
            {consultas.length > 0 && (
              <div className="debug-info" style={{
                marginTop: '20px', 
                padding: '15px', 
                background: '#f8f9fa', 
                borderRadius: '8px', 
                fontSize: '14px',
                border: '1px solid #dee2e6'
              }}>
                <strong>ℹ️ Informações:</strong><br/>
                - Total de consultas: {consultas.length}<br/>
                - Consultas com prescrição: {consultasComPrescricao.length}<br/>
                - Consultas sem prescrição: {consultasSemPrescricao.length}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Consultas sem prescrição */}
      {consultasSemPrescricao.length > 0 && (
        <section className="consultas-sem-prescricao">
          <h2 className="section-title">
            <Icon name="event_note" className="icon-section icon-muted" />
            Consultas Sem Prescrição ({consultasSemPrescricao.length})
          </h2>
          <div className="consultas-list">
            {consultasSemPrescricao.slice(0, 5).map(consulta => (
              <div key={consulta.id} className="consulta-sem-prescricao-card">
                <div className="consulta-info">
                  <h4>{getTipoLabel(consulta.tipo)}</h4>
                  <span className="consulta-date">
                    <Icon name="access_time" className="icon-time icon-muted" />
                    {formatarData(consulta.data)}
                  </span>
                  {consulta.realizada ? (
                    <span className="consulta-status realizada">✓ Realizada</span>
                  ) : (
                    <span className="consulta-status pendente">⏳ Pendente</span>
                  )}
                </div>
                <div className="sem-prescricao-badge">
                  <Icon name="close" className="icon-no-prescricao" />
                  Sem prescrição
                </div>
              </div>
            ))}
          </div>
          {consultasSemPrescricao.length > 5 && (
            <p className="more-consultas">
              + {consultasSemPrescricao.length - 5} outras consultas sem prescrição
            </p>
          )}
        </section>
      )}
    </div>
  );
};

export default Prescricoes;