import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Registro from './pages/Registro';
import HistoricoClinico from './pages/HistoricoClinico';
import Consultas from './pages/Consultas';
import Prescricoes from './pages/Prescricoes';
import LeiturasClinicas from './pages/LeiturasClinicas';
import Notificacoes from './pages/Notificacoes';
import Triagem from './pages/Triagem'; 
import Header from './components/Header';
import Footer from './components/Footer';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/historico" element={
                <ProtectedRoute>
                  <HistoricoClinico />
                </ProtectedRoute>
              } />
              <Route path="/consultas" element={
                <ProtectedRoute>
                  <Consultas />
                </ProtectedRoute>
              } />
              <Route path="/prescricoes" element={
                <ProtectedRoute>
                  <Prescricoes />
                </ProtectedRoute>
              } />
              <Route path="/leituras" element={
                <ProtectedRoute>
                  <LeiturasClinicas />
                </ProtectedRoute>
              } />
              <Route path="/triagem" element={
                <ProtectedRoute>
                  <Triagem />
                </ProtectedRoute>
              } />
              
              <Route path="/registro" element={
                  <Registro />
                } />
              <Route path="/notificacoes" element={
                <ProtectedRoute>
                  <Notificacoes />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;