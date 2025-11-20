import React from 'react';
import Icon from './Icon';
import './../styles/NotificationCard.css';

const NotificationCard = ({ notification }) => {
  const getNotificationIcon = (tipo) => {
    const icons = {
      'alerta': 'warning',
      'lembrete': 'schedule',
      'consulta': 'event_available',
      'prescricao': 'medication',
      'geral': 'info'
    };
    return icons[tipo] || 'notifications';
  };

  const getIconColor = (tipo) => {
    const colors = {
      'alerta': 'danger',
      'lembrete': 'warning',
      'consulta': 'success',
      'prescricao': 'primary',
      'geral': 'muted'
    };
    return colors[tipo] || 'muted';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-MZ');
  };

  return (
    <div className={`notification-card ${notification.tipo} ${notification.status === 'nao_lida' ? 'unread' : ''}`}>
      <div className="notification-header">
        <div className="notification-icon">
          <Icon 
            name={getNotificationIcon(notification.tipo)} 
            className={`icon-${getIconColor(notification.tipo)}`}
          />
        </div>
        <span className="notification-date">
          {formatDate(notification.enviadoEm)}
        </span>
      </div>
      <div className="notification-message">
        {notification.mensagem}
      </div>
      {notification.status && (
        <div className="notification-status">
          Status: {notification.status}
        </div>
      )}
    </div>
  );
};

export default NotificationCard;