import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import Icon from '../components/Icon';
import { utenteAPI } from '../services/api';
import './../styles/Registro.css';

const Registro = () => {
  const [formData, setFormData] = useState({
    nome: '',
    dataNascimento: '',
    sexo: '',
    contacto: '',
    localizacao: '',
    idLocal: '', // Agora será o ID da zona selecionada
    senha: '',
    confirmarSenha: ''
  });
  const [zonas, setZonas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingZonas, setLoadingZonas] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  // Carregar zonas do banco de dados
  useEffect(() => {
    const carregarZonas = async () => {
      try {
        setLoadingZonas(true);
        const response = await utenteAPI.getZonas();
        setZonas(response.data);
      } catch (err) {
        console.error('Erro ao carregar zonas:', err);
        setError('Erro ao carregar lista de zonas. Tente novamente.');
      } finally {
        setLoadingZonas(false);
      }
    };

    carregarZonas();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validações
    if (formData.senha !== formData.confirmarSenha) {
      setError('As senhas não coincidem');
      setLoading(false);
      return;
    }

    if (formData.senha.length < 4) {
      setError('A senha deve ter pelo menos 4 caracteres');
      setLoading(false);
      return;
    }

    if (!formData.idLocal) {
      setError('Por favor, selecione a sua zona de saúde');
      setLoading(false);
      return;
    }

    try {
      const contactoFormatado = formData.contacto.replace(/\D/g, '');
      
      const dadosRegistro = {
        nome: formData.nome,
        dataNascimento: formData.dataNascimento,
        sexo: formData.sexo,
        contacto: contactoFormatado,
        localizacao: formData.localizacao,
        idLocal: formData.idLocal,
        senha: formData.senha
      };

      console.log('Enviando dados de registro:', dadosRegistro);

      const response = await fetch('http://localhost:3000/utentes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dadosRegistro),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao criar conta');
      }

      const data = await response.json();
      console.log('Conta criada com sucesso:', data);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (err) {
      console.error('Erro no registro:', err);
      setError(err.message || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Criando sua conta..." />;
  }

  if (success) {
    return (
      <div className="registro-container">
        <div className="registro-card success">
          <div className="success-icon">
            <Icon name="check_circle" className="icon-success" />
          </div>
          <h1>Conta Criada com Sucesso!</h1>
          <p>Sua conta foi criada com sucesso. Redirecionando para o login...</p>
          <Link to="/login" className="btn btn-primary">
            Ir para Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="registro-container">
      <div className="registro-card">
        {/* Logo Section */}
        <div className="logo-section">
          <div className="logo-circle">
            <Icon name="medical_services" className="logo-icon" />
          </div>
          <h1 className="welcome-text">CRIAR CONTA</h1>
          <p>Preencha os dados para criar sua conta</p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="registro-form">
          {error && (
            <div className="error-message">
              <Icon name="error" className="error-icon" />
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nome">Nome Completo *</label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Seu nome completo"
                required
                disabled={loading}
                className="registro-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dataNascimento">Data de Nascimento *</label>
              <input
                type="date"
                id="dataNascimento"
                name="dataNascimento"
                value={formData.dataNascimento}
                onChange={handleChange}
                required
                disabled={loading}
                className="registro-input"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sexo">Sexo *</label>
              <select
                id="sexo"
                name="sexo"
                value={formData.sexo}
                onChange={handleChange}
                required
                disabled={loading}
                className="registro-input"
              >
                <option value="">Selecione</option>
                <option value="Femenino">Feminino</option>
                <option value="Masculino">Masculino</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="contacto">Contacto *</label>
              <input
                type="tel"
                id="contacto"
                name="contacto"
                value={formData.contacto}
                onChange={handleChange}
                placeholder="84XXXXXXX"
                required
                disabled={loading}
                className="registro-input"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="localizacao">Localização *</label>
              <input
                type="text"
                id="localizacao"
                name="localizacao"
                value={formData.localizacao}
                onChange={handleChange}
                placeholder="Ex: Bairro, Rua, Número da Casa"
                required
                disabled={loading}
                className="registro-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="idLocal">Zona de Saúde *</label>
              <select
                id="idLocal"
                name="idLocal"
                value={formData.idLocal}
                onChange={handleChange}
                required
                disabled={loading || loadingZonas}
                className="registro-input"
              >
                <option value="">{loadingZonas ? 'Carregando zonas...' : 'Selecione sua zona'}</option>
                {zonas.map((zona) => (
                  <option key={zona.id} value={zona.id}>
                    {zona.nome}
                  </option>
                ))}
              </select>
              {loadingZonas && (
                <div className="loading-zonas">
                  <Icon name="hourglass_empty" className="loading-icon" />
                  Carregando zonas...
                </div>
              )}

               <div className="zona-info">
                Selecione a zona de saúde onde você está registrado
              </div>
              
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="senha">Senha *</label>
              <input
                type="password"
                id="senha"
                name="senha"
                value={formData.senha}
                onChange={handleChange}
                placeholder="Mínimo 4 caracteres"
                required
                disabled={loading}
                className="registro-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmarSenha">Confirmar Senha *</label>
              <input
                type="password"
                id="confirmarSenha"
                name="confirmarSenha"
                value={formData.confirmarSenha}
                onChange={handleChange}
                placeholder="Digite novamente a senha"
                required
                disabled={loading}
                className="registro-input"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="registro-btn" 
            disabled={loading || loadingZonas}
          >
            {loading ? (
              <>
                <Icon name="hourglass_empty" className="btn-spinner" />
                CRIANDO CONTA...
              </>
            ) : (
              <>
                <Icon name="person_add" className="btn-icon" />
                CRIAR CONTA
              </>
            )}
          </button>
        </form>

        <div className="registro-footer">
          <p>Já tem uma conta? <Link to="/login" className="login-link">Faça login aqui</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Registro;