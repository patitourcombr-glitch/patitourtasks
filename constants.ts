import { TaskTemplate, User } from './types';

export const USERS: User[] = [
  { name: 'Pati', role: 'Pati', label: 'Comercial', password: '1306' },
  { name: 'Giceli', role: 'Giceli', label: 'Operacional', password: '1306' },
  { name: 'Talita', role: 'Talita', label: 'Assistente' }, // No password required
];

export const SUPPLIER_CATEGORIES = [
  'Transporte',
  'Guia',
  'Alimentação',
  'Hospedagem',
  'Monitoria local',
  'Local visitado',
  'Seguro viagem',
  'Bombeiros',
  'Outros'
];

export const SUPPLIER_COLORS: Record<string, string> = {
  'Transporte': 'bg-blue-100 text-blue-800 border-blue-200',
  'Guia': 'bg-purple-100 text-purple-800 border-purple-200',
  'Alimentação': 'bg-orange-100 text-orange-800 border-orange-200',
  'Hospedagem': 'bg-green-100 text-green-800 border-green-200',
  'Monitoria local': 'bg-sky-100 text-sky-800 border-sky-200',
  'Local visitado': 'bg-rose-100 text-rose-800 border-rose-200',
  'Seguro viagem': 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
  'Bombeiros': 'bg-red-100 text-red-800 border-red-200',
  'Outros': 'bg-yellow-100 text-yellow-800 border-yellow-200'
};

// Special Codes for daysBeforeTrip:
// 9999 = Dia da Venda (Hoje)
// 9998 = 1 Dia após a Venda (Amanhã)

export const TASK_TEMPLATES: TaskTemplate[] = [
  // --- TAREFAS PATI (Comercial e Financeiro) ---
  { title: 'Reservar Ônibus', daysBeforeTrip: 9999, defaultAssignee: 'Pati', category: 'Logística' },
  { title: 'Reservar Locais (Visitas/Restaurantes)', daysBeforeTrip: 9999, defaultAssignee: 'Pati', category: 'Logística' },
  { title: 'Gerar contrato, QR code e link para pais', daysBeforeTrip: 9999, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Contrato para coordenação da escola', daysBeforeTrip: 9998, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Enviar mensagem para escola (pesquisa adesao)', daysBeforeTrip: 9998, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Enviar mensagem para escola (bilhete para os pais link da viagem)', daysBeforeTrip: 9998, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Enviar mensagem para pais caloteiros', daysBeforeTrip: 13, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Enviar mensagem para pais que preencheram form sem pagamento', daysBeforeTrip: 43, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Conferir se autorizações estão OK', daysBeforeTrip: 10, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Mensagem para pais de alunos PCD (preencher formulário)', daysBeforeTrip: 10, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Solicitar ofícios necessários à escola', daysBeforeTrip: 10, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'E-mail para pais (informativo geral)', daysBeforeTrip: 7, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Enviar lista de pagantes/seguro/docs do bus para a escola', daysBeforeTrip: 7, defaultAssignee: 'Pati', category: 'Operacional' },
  { title: 'E-mail para escola com informações "O que levar"', daysBeforeTrip: 7, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Conferir ofícios impressos (via foto)', daysBeforeTrip: 7, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Pagar ônibus', daysBeforeTrip: 5, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Mensagem de WhatsApp para os pais (lembrete final)', daysBeforeTrip: 3, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Criar grupo do WhatsApp da excursão', daysBeforeTrip: 15, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Solicitar lista professores', daysBeforeTrip: 30, defaultAssignee: 'Pati', category: 'Comercial' },
  { title: 'Pagar guias', daysBeforeTrip: 0, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Pagar fornecedores', daysBeforeTrip: 0, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Pagamentos extras (dia e local)', daysBeforeTrip: 0, defaultAssignee: 'Pati', category: 'Financeiro' },
  { title: 'Colocar fotos no Google Drive', daysBeforeTrip: -1, defaultAssignee: 'Pati', category: 'Pós-Venda' },
  { title: 'Enviar e-mail pós-viagem (link das fotos)', daysBeforeTrip: -1, defaultAssignee: 'Pati', category: 'Pós-Venda' },
  { title: 'Pagar seguro viagem', daysBeforeTrip: -7, defaultAssignee: 'Pati', category: 'Financeiro' },

  // --- TAREFAS GICELI (GI) ---
  { title: 'Agendamento/Reserva locais', daysBeforeTrip: 9999, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Lista pais pagamentos atrasados (p/ Pati)', daysBeforeTrip: 13, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Lista de pais com formulário sem pagamento (para a Pati)', daysBeforeTrip: 43, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Fechar lista de pagantes (enviar para Pati)', daysBeforeTrip: 20, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Enviar lista de alunos PCD para a Pati', daysBeforeTrip: 20, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Enviar mensagem do roteiro no WhatsApp', daysBeforeTrip: 15, defaultAssignee: 'Giceli', category: 'Comercial' },
  { title: 'Uniforme monitores novos', daysBeforeTrip: 1, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Contratos monitores', daysBeforeTrip: 30, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Confirmar reservas', daysBeforeTrip: 30, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Conferir previsão do tempo (1ª checagem)', daysBeforeTrip: 7, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Fechar lista de passageiros e emissão de seguro', daysBeforeTrip: 7, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Enviar lista de passageiros para a empresa de ônibus', daysBeforeTrip: 7, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Conferir previsão do tempo (Checagem Final)', daysBeforeTrip: 3, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Solicitar contato dos motoristas', daysBeforeTrip: 1, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Imprimir lista de passageiros (pax)', daysBeforeTrip: 1, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Fechamento financeiro (Cálculo do Líquido)', daysBeforeTrip: 1, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Checklist de Materiais (Microfone, kit 1º socorros, rádios, etc.)', daysBeforeTrip: 0, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Fechar 1° lista de pagantes', daysBeforeTrip: 43, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Reconfirmar equipe monitores', daysBeforeTrip: 15, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Confirmar com a escola n° de acompanhantes necessário', daysBeforeTrip: 43, defaultAssignee: 'Giceli', category: 'Operacional' },
  { title: 'Quantidade de vagas remanescentes', daysBeforeTrip: 42, defaultAssignee: 'Giceli', category: 'Comercial' },
  { title: 'Alterar quantidade parcelas link de pagamento', daysBeforeTrip: 30, defaultAssignee: 'Giceli', category: 'Financeiro' },
  { title: 'Fechar link de pagamento', daysBeforeTrip: 40, defaultAssignee: 'Giceli', category: 'Financeiro' },

  // --- TAREFAS TALITA (Assistente) ---
  { title: 'Preparar roteiro para enviar no WhatsApp', daysBeforeTrip: 30, defaultAssignee: 'Talita', category: 'Operacional' },
  { title: 'Conferir CPFs para emissão do seguro viagem', daysBeforeTrip: 30, defaultAssignee: 'Talita', category: 'Administrativo' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  'Financeiro': 'bg-green-100 text-green-800 border-green-200',
  'Logística': 'bg-blue-100 text-blue-800 border-blue-200',
  'Operacional': 'bg-sky-100 text-sky-800 border-sky-200',
  'Pedagógico': 'bg-purple-100 text-purple-800 border-purple-200',
  'Comercial': 'bg-orange-100 text-orange-800 border-orange-200',
  'Pós-Venda': 'bg-gray-100 text-gray-800 border-gray-200',
  'Administrativo': 'bg-indigo-100 text-indigo-800 border-indigo-200',
};