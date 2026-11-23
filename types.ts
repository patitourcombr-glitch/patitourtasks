export type UserRole = 'Pati' | 'Giceli' | 'Talita';

export interface User {
  name: string;
  role: UserRole;
  label: string;
  password?: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  pixKey?: string;
  bankDetails?: string;
  // New optional fields
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  // Legacy
  contact?: string; 
}

export interface TripSupplier {
  supplierId: string;
  supplierName: string;
  agreedAmount: number;
  isPaid?: boolean; // Novo campo para controle manual no financeiro
}

export interface Trip {
  id: string;
  schoolName: string;
  destination: string;
  date: string;
  studentCount: number;
  suppliers?: TripSupplier[];
  createdAt: number;
  isClosed?: boolean;
  actualStudentCount?: number;
  paidStudentCount?: number;
  studentPrice?: number; // Valor cobrado por aluno
  netProfit?: number;
}

export interface QuoteItem {
  id: string;
  description: string; // e.g. "Bloqueio do Ônibus"
  deadline: string; // ISO Date
  isOk: boolean; // Se já foi resolvido/fechado
}

export interface Quote {
  id: string;
  schoolName: string;
  destination: string;
  date: string; // Data provável da viagem
  studentCount: number;
  items: QuoteItem[]; // Lista de pré-reservas e prazos
  notes?: string;
  status: 'Open' | 'Converted' | 'Lost';
}

export interface GeneralExpense {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  category: 'Fixa' | 'Avulsa' | 'Administrativa';
  isPaid: boolean;
}

export interface Note {
  id: string;
  title: string; // Assunto
  description: string; // Texto livre
  createdAt: number;
  isCompleted?: boolean;
}

export interface StandardMessage {
  id: string;
  title: string;
  content: string;
}

export type TaskCategory = 'Financeiro' | 'Logística' | 'Pedagógico' | 'Comercial' | 'Pós-Venda' | 'Operacional' | 'Administrativo';

export interface TaskTemplate {
  id?: string;
  title: string;
  daysBeforeTrip: number; // 9999 = Day of Sale (Today), 9998 = 1 Day after Sale
  defaultAssignee: UserRole;
  category: TaskCategory;
}

export interface Task {
  id: string;
  tripId: string;
  title: string;
  description?: string;
  dueDate: string;
  isCompleted: boolean;
  assignee: UserRole; 
  category: TaskCategory;
}

export interface TaskWithTrip extends Task {
  schoolName: string;
  destination: string;
  tripDate: string;
}