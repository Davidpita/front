import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Funções de API diretas
const apiRequest = {
  post: (url, data, config = {}) => 
    axios.post(`${API_BASE_URL}${url}`, data, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers
      },
      ...config
    }),
  get: (url, config = {}) => 
    axios.get(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers
      },
      ...config
    }),
};

export const authService = {
  async login(contacto, senha) {
    try {
      console.log('🔐 Tentando login com:', { contacto, senha });
      console.log('🌐 URL:', `${API_BASE_URL}/utentes/login`);

      // Use o endpoint correto do seu backend - SEM /api
      const response = await apiRequest.post('/utentes/login', {
        contacto: contacto,
        senha: senha
      });

      console.log('✅ Resposta do login:', response.data);

      if (response.data.token) {
        // Salvar token e informações do usuário
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.utente));
        localStorage.setItem('utente', JSON.stringify(response.data.utente));
        
        console.log('💾 Dados salvos no localStorage');
      }

      return response.data;

    } catch (error) {
      console.error('❌ Erro no login:', error);
      console.error('📊 Detalhes do erro:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      if (error.response?.status === 401) {
        throw new Error('Contacto ou senha incorretos');
      }
      if (error.response?.status === 404) {
        throw new Error('Endpoint não encontrado. Verifique a URL.');
      }
      throw new Error(error.response?.data?.message || 'Erro ao fazer login');
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('utente');
    console.log('🚪 Logout realizado');
  },

  getToken() {
    try {
      return localStorage.getItem('token');
    } catch (error) {
      console.error('Erro ao obter token:', error);
      return null;
    }
  },

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr || userStr === 'undefined') {
        return null;
      }
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Erro ao obter usuário:', error);
      this.logout();
      return null;
    }
  },

  getCurrentUtente() {
    try {
      const utenteStr = localStorage.getItem('utente');
      if (!utenteStr || utenteStr === 'undefined') {
        return null;
      }
      return JSON.parse(utenteStr);
    } catch (error) {
      console.error('Erro ao obter utente:', error);
      return null;
    }
  },

  isAuthenticated() {
    const token = this.getToken();
    return !!token;
  }
};