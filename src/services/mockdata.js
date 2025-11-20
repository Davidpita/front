// Dados mockados para notificações (até o backend estar pronto)
export const mockNotificacoes = [
  {
    id: '1',
    tipo: 'lembrete',
    mensagem: 'Lembrete: Sua próxima consulta está agendada para 15 de Novembro às 10:00',
    enviadoEm: new Date().toISOString(),
    status: 'nao_lida'
  },
  {
    id: '2', 
    tipo: 'alerta',
    mensagem: 'Alerta: Sua última leitura de pressão arterial está elevada',
    enviadoEm: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 horas atrás
    status: 'lida'
  },
  {
    id: '3',
    tipo: 'consulta',
    mensagem: 'Confirmação: Consulta com Dr. João Silva confirmada para amanhã',
    enviadoEm: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 dia atrás
    status: 'lida'
  }
];