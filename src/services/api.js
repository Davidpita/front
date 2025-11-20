// services/api.js - SIMPLIFICADO
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor para adicionar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('utente');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API específica para utentes
export const utenteAPI = {

  // Dados pessoais do utente logado
  getMe: () => api.get('/utentes/me'),

  // Consultas do utente (JÁ INCLUI PRESCRIÇÕES)
  getConsultas: (utenteId) => api.get(`/utentes/${utenteId}/consultas`),
  
  // Histórico completo
  getHistorico: (utenteId) => api.get(`/utentes/${utenteId}/historico`),
  
  // Prescrições
  getPrescricoes: (utenteId) => api.get(`/utentes/${utenteId}/prescricoes`),
  
  // Leituras clínicas
  getLeiturasClinicas: (utenteId) => api.get(`/utentes/${utenteId}/leituras`),
  
  // Notificações
  getNotificacoes: (utenteId) => api.get(`/utentes/${utenteId}/notificacoes`),
  
  // Perfil do utente
  getPerfil: (utenteId) => api.get(`/utentes/${utenteId}`),

  // ✅ Download do PDF da prescrição
  downloadPrescricaoPDF: (prescricaoId) => {
    return api.get(`/prescricoes/${prescricaoId}/pdf`, {
      responseType: 'blob',
      headers: {
        'Accept': 'application/pdf',
        'Content-Type': 'application/pdf'
      },
      timeout: 15000
    });
  },

  // Leituras clínicas do utente
  getLeiturasClinicas: () => api.get('/utentes/leituras'),

  // Listar zonas
  getZonas: () => api.get('/zonas'),

  // Nova função para enviar triagem
  enviarTriagem: (utenteId, respostasJson) => 
    api.post('/triagens', {
      utenteId,
      respostasJson
    }),
};

export default api;