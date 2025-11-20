import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/auth';
import { utenteAPI } from '../services/api'; // ADICIONE ESTA IMPORTACAO

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = authService.getToken();
        const user = authService.getCurrentUser();
        
        console.log('🔐 Inicializando autenticação:', { 
          hasToken: !!token, 
          hasUser: !!user 
        });
        
        if (token && user) {
          setCurrentUser(user);
          console.log('✅ Usuário autenticado:', user);
        } else {
          console.log('ℹ️  Nenhum usuário autenticado encontrado');
        }
      } catch (error) {
        console.error('❌ Erro ao inicializar autenticação:', error);
        setError('Erro ao carregar sessão do usuário');
        // Limpa dados corrompidos
        authService.logout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (contacto, senha) => {
    try {
      setError(null);
      setLoading(true);
      console.log('🔐 Iniciando processo de login...');
      
      const response = await authService.login(contacto, senha);
      
      // Carrega dados completos do utente após login
      const meResponse = await utenteAPI.getMe();
      const userData = meResponse.data;
      
      // Atualiza o localStorage com os dados completos
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('utente', JSON.stringify(userData));
      
      setCurrentUser(userData);
      
      console.log('✅ Login realizado com sucesso:', userData);
      return response;
      
    } catch (error) {
      console.error('❌ Erro no login:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('🚪 Executando logout...');
    authService.logout();
    setCurrentUser(null);
    setError(null);
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    currentUser,
    login,
    logout,
    loading,
    error,
    clearError,
    isAuthenticated: !!currentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};