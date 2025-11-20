export const APP_CONFIG = {
  name: 'eSaúde Local - Portal do Utente',
  version: '1.0.0',
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api'
};

export const USER_ROLES = {
  UTENTE: 'utente',
  AGENTE: 'agente',
  ENFERMEIRO: 'enfermeiro',
  MEDICO: 'medico',
  GESTOR: 'gestor'
};

export const NOTIFICATION_TYPES = {
  ALERTA: 'alerta',
  LEMBRETE: 'lembrete',
  CONSULTA: 'consulta',
  PRESCRICAO: 'prescricao',
  GERAL: 'geral'
};

export const CONSULTA_TYPES = {
  TRIAGEM: 'triagem',
  TELECONSULTA: 'teleconsulta',
  PRESENCIAL: 'presencial'
};