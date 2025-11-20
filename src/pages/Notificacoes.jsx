import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { utenteAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import NotificationCard from '../components/NotificationCard';
import './../styles/Notificacoes.css';

const Notificacoes = () => {
  const [notificacoes, setNotificacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const carregarNotificacoes = async () => {
      try {
        const utenteId = currentUser.utenteId;
        const response = await utenteAPI.getNotificacoes(utenteId);
        setNotificacoes(response.data);
      } catch (error) {
        console.error('Erro ao carregar notificações:', error);
      } finally {
        setLoading(false);
      }
    };

    carregarNotificacoes();
  }, [currentUser]);

  const notificacoesNaoLidas = notificacoes.filter(n => n.status !== 'lida');
  const notificacoesLidas = notificacoes.filter(n => n.status === 'lida');

  if (loading) {
    return <LoadingSpinner message="Carregando notificações..." />;
  }

  return (
    <div className="notificacoes-container">
      <div className="page-header">
        <h1>Notificações</h1>
        <p>Suas mensagens e alertas de saúde</p>
      </div>

      {/* Notificações Não Lidas */}
      <section className="notificacoes-section">
        <h2>Novas Notificações ({notificacoesNaoLidas.length})</h2>
        {notificacoesNaoLidas.length > 0 ? (
          <div className="notificacoes-list">
            {notificacoesNaoLidas
              .sort((a, b) => new Date(b.enviadoEm) - new Date(a.enviadoEm))
              .map(notificacao => (
                <NotificationCard 
                  key={notificacao.id} 
                  notification={notificacao} 
                />
              ))
            }
          </div>
        ) : (
          <p className="no-data">Nenhuma notificação nova</p>
        )}
      </section>

      {/* Notificações Lidas */}
      <section className="notificacoes-section">
        <h2>Notificações Anteriores</h2>
        {notificacoesLidas.length > 0 ? (
          <div className="notificacoes-list">
            {notificacoesLidas
              .sort((a, b) => new Date(b.enviadoEm) - new Date(a.enviadoEm))
              .map(notificacao => (
                <NotificationCard 
                  key={notificacao.id} 
                  notification={notificacao} 
                />
              ))
            }
          </div>
        ) : (
          <p className="no-data">Nenhuma notificação anterior</p>
        )}
      </section>
    </div>
  );
};

export default Notificacoes;