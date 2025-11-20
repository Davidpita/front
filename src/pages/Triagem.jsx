import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import './../styles/Triagem.css';

const Triagem = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  // Perguntas da triagem com opções padronizadas
  const perguntas = [
    {
      id: 'febre',
      pergunta: 'Você está com febre?',
      tipo: 'opcoes',
      opcoes: [
        { valor: 'alta', label: ' Febre Alta (acima de 38°C)', icon: 'whatshot' },
        { valor: 'baixa', label: ' Febre Baixa (37-38°C)', icon: 'device_thermostat' },
        { valor: 'nao', label: ' Sem febre', icon: 'check' }
      ]
    },
    {
      id: 'tosse',
      pergunta: 'Você está com tosse?',
      tipo: 'sim_nao',
      opcoes: [
        { valor: 'sim', label: 'Sim', icon: 'check' },
        { valor: 'nao', label: 'Não', icon: 'close' }
      ]
    },
    {
      id: 'dor_peito',
      pergunta: 'Sente dor ou desconforto no peito?',
      tipo: 'sim_nao',
      opcoes: [
        { valor: 'sim', label: 'Sim', icon: 'favorite' },
        { valor: 'nao', label: 'Não', icon: 'favorite_border' }
      ]
    },
    {
      id: 'fadiga',
      pergunta: 'Como você descreve seu nível de cansaço/fadiga?',
      tipo: 'opcoes',
      opcoes: [
        { valor: 'intensa', label: '😫 Intenso (dificuldade para atividades diárias)', icon: 'sentiment_very_dissatisfied' },
        { valor: 'moderada', label: '😐 Moderado (cansaço perceptível)', icon: 'sentiment_neutral' },
        { valor: 'leve', label: '🙂 Leve (pouco cansado)', icon: 'sentiment_satisfied' },
        { valor: 'nenhum', label: '😊 Sem cansaço', icon: 'sentiment_very_satisfied' }
      ]
    },
    {
      id: 'dificuldade_respirar',
      pergunta: 'Está com dificuldade para respirar?',
      tipo: 'sim_nao',
      opcoes: [
        { valor: 'sim', label: 'Sim', icon: 'respiratory' },
        { valor: 'nao', label: 'Não', icon: 'air' }
      ]
    },
    {
      id: 'dor_garganta',
      pergunta: 'Sente dor de garganta?',
      tipo: 'sim_nao',
      opcoes: [
        { valor: 'sim', label: 'Sim', icon: 'sick' },
        { valor: 'nao', label: 'Não', icon: 'check' }
      ]
    },
    {
      id: 'perda_olfato_paladar',
      pergunta: 'Tens tido apetite para alimentar-se?',
      tipo: 'sim_nao',
      opcoes: [
        { valor: 'sim', label: 'Sim', icon: 'no_food' },
        { valor: 'nao', label: 'Não', icon: 'restaurant' }
      ]
    }
  ];

  const handleResposta = (perguntaId, resposta) => {
    setRespostas(prev => ({
      ...prev,
      [perguntaId]: resposta
    }));
    
    // Avança para próxima pergunta automaticamente
    if (currentStep < perguntas.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    }
  };

  const handleVoltar = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleEnviarTriagem = async () => {
    try {
      setLoading(true);
      setError(null);

      const utenteId = currentUser?.utenteId || currentUser?.id;
      
      if (!utenteId) {
        throw new Error('ID do utente não encontrado');
      }

      console.log('Enviando triagem:', { utenteId, respostasJson: respostas });

      const response = await utenteAPI.enviarTriagem(utenteId, respostas);
      console.log('Triagem enviada com sucesso:', response.data);
      
      setResultado(response.data.triagem);

    } catch (error) {
      console.error('Erro ao enviar triagem:', error);
      setError(error.response?.data?.message || 'Erro ao processar triagem');
    } finally {
      setLoading(false);
    }
  };

  const reiniciarTriagem = () => {
    setCurrentStep(0);
    setRespostas({});
    setResultado(null);
    setError(null);
  };

  const perguntaAtual = perguntas[currentStep];
  const progresso = ((currentStep + 1) / perguntas.length) * 100;

  if (loading) {
    return <LoadingSpinner message="Processando sua triagem..." />;
  }

  if (resultado) {
    return (
      <div className="triagem-container">
        <div className="triagem-card resultado">
          <div className="resultado-header">
            <Icon 
              name={
                resultado.resultado === 'Risco Alto' ? 'warning' :
                resultado.resultado === 'Risco Moderado' ? 'info' : 'check_circle'
              } 
              className={`icon-resultado ${
                resultado.resultado === 'Risco Alto' ? 'alto' :
                resultado.resultado === 'Risco Moderado' ? 'moderado' : 'baixo'
              }`}
            />
            <h1>Resultado da Triagem</h1>
          </div>

          <div className="resultado-content">
            <div className={`nivel-risco ${resultado.resultado.toLowerCase().replace(' ', '-')}`}>
              <h2>{resultado.resultado}</h2>
            </div>
            
            <div className="recomendacao">
              <h3> Recomendação:</h3>
              <p>{resultado.recomendacao}</p>
            </div>

            <div className="detalhes-triagem">
              <h4> Resumo das Respostas:</h4>
              <div className="respostas-list">
                {Object.entries(respostas).map(([perguntaId, resposta]) => {
                  const pergunta = perguntas.find(p => p.id === perguntaId);
                  const opcao = pergunta?.opcoes.find(o => o.valor === resposta);
                  return (
                    <div key={perguntaId} className="resposta-item">
                      <span className="pergunta">{pergunta?.pergunta}</span>
                      <span className="resposta">
                        <Icon name={opcao?.icon} className="icon-resposta" />
                        {opcao?.label || resposta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="resultado-actions">
              <button onClick={reiniciarTriagem} className="btn btn-primary">
                <Icon name="refresh" className="btn-icon" />
                Nova Triagem
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="triagem-container">
      <div className="triagem-card">
        <div className="triagem-header">
          <Icon name="medical_services" className="header-icon" />
          <h1>Triagem de Saúde</h1>
          <p>Responda as perguntas para receber uma avaliação inicial</p>
        </div>

        {error && (
          <div className="error-message">
            <Icon name="error" className="error-icon" />
            {error}
          </div>
        )}

        {/* Barra de Progresso */}
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progresso}%` }}
            ></div>
          </div>
          <div className="progress-text">
            Pergunta {currentStep + 1} de {perguntas.length}
          </div>
        </div>

        {/* Pergunta Atual */}
        <div className="pergunta-container">
          <h2 className="pergunta-texto">{perguntaAtual.pergunta}</h2>
          
          <div className={`opcoes-container ${perguntaAtual.tipo}`}>
            {perguntaAtual.opcoes.map((opcao) => (
              <button
                key={opcao.valor}
                onClick={() => handleResposta(perguntaAtual.id, opcao.valor)}
                className={`opcao-btn ${respostas[perguntaAtual.id] === opcao.valor ? 'selecionada' : ''}`}
              >
                <Icon name={opcao.icon} className="opcao-icon" />
                <span className="opcao-label">{opcao.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navegação */}
        <div className="navegacao-container">
          {currentStep > 0 && (
            <button onClick={handleVoltar} className="btn btn-secondary">
              <Icon name="arrow_back" className="btn-icon" />
              Voltar
            </button>
          )}
          
          {currentStep === perguntas.length - 1 && Object.keys(respostas).length === perguntas.length && (
            <button onClick={handleEnviarTriagem} className="btn btn-primary">
              <Icon name="send" className="btn-icon" />
              Finalizar Triagem
            </button>
          )}
        </div>

        {/* Indicador de Perguntas Respondidas */}
        <div className="resumo-rapido">
          <h4>Perguntas Respondidas: {Object.keys(respostas).length}/{perguntas.length}</h4>
          <div className="indicadores">
            {perguntas.map((_, index) => (
              <div
                key={index}
                className={`indicador ${index < currentStep ? 'respondida' : ''} ${index === currentStep ? 'atual' : ''}`}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Triagem;