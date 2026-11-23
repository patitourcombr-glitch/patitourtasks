import React, { useState, useEffect, useMemo } from 'react';
import { USERS, CATEGORY_COLORS, SUPPLIER_CATEGORIES, SUPPLIER_COLORS, TASK_TEMPLATES } from './constants';
import { storageService } from './services/storageService';
import { User, Trip, Task, TaskWithTrip, Supplier, Quote, GeneralExpense, Note, StandardMessage, TaskTemplate, TaskCategory, UserRole } from './types';
import { Layout } from './components/Layout';
import { NewTripModal } from './components/NewTripModal';
import { Calendar as CalendarIcon, CheckSquare, Clock, AlertCircle, Trash2, MapPin, Users, Bus, ClipboardList, Paperclip, Lock, ArrowRight, Wallet, Plus, Copy, Edit2, FileText, CheckCircle2, TrendingUp, Filter, Mail, Phone, XCircle, RotateCcw, MessageSquare, Cloud, Database, StickyNote, Search, X, ListChecks } from 'lucide-react';

const generateId = () => Math.random().toString(36).substring(2, 9);

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const formatTemplateSchedule = (daysBeforeTrip: number): string => {
  if (daysBeforeTrip === 9999) return 'No dia da venda (Imediato)';
  if (daysBeforeTrip === 9998) return '1 dia após a venda';
  if (daysBeforeTrip === 0) return 'No dia da viagem';
  if (daysBeforeTrip > 0) return `${daysBeforeTrip} ${daysBeforeTrip === 1 ? 'dia' : 'dias'} antes da viagem`;
  const afterDays = Math.abs(daysBeforeTrip);
  return `${afterDays} ${afterDays === 1 ? 'dia' : 'dias'} após a viagem`;
};

const getTemplateSortWeight = (daysBeforeTrip: number): number => {
  if (daysBeforeTrip === 9999) return -10000;
  if (daysBeforeTrip === 9998) return -9999;
  return -daysBeforeTrip;
};

const ALL_TASK_CATEGORIES: TaskCategory[] = [
  'Comercial',
  'Logística',
  'Operacional',
  'Financeiro',
  'Pedagógico',
  'Pós-Venda',
  'Administrativo'
];

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

// --- HELPERS ---

const getYearFromDate = (dateStr: string | undefined): number => {
    if (!dateStr) return 0;
    if (dateStr.includes('-')) return parseInt(dateStr.split('-')[0]); 
    if (dateStr.includes('/')) {
        const parts = dateStr.split('/');
        return parts.length === 3 ? parseInt(parts[2]) : 0;
    }
    return 0;
};

const getMonthFromDate = (dateStr: string | undefined): number => {
    if (!dateStr) return -1;
    if (dateStr.includes('-')) return parseInt(dateStr.split('-')[1]) - 1; 
    if (dateStr.includes('/')) return parseInt(dateStr.split('/')[1]) - 1; 
    return -1;
};

const parseDateToISO = (dateStr: string): string | null => {
    if (!dateStr) return null;
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
    const parts = dateStr.split('/');
    if (parts.length === 2) { 
        const [day, month] = parts;
        const year = new Date().getFullYear();
        return `${year}-${month}-${day}`;
    }
    if (parts.length !== 3) return null;
    const [day, month, year] = parts;
    if (year.length !== 4) return null;
    return `${year}-${month}-${day}`;
};

const formatDateDisplay = (isoDate: string | undefined) => {
    if (!isoDate) return '--/--/----';
    if (isoDate === 'Invalid Date') return 'Data Inválida';
    try {
        if (isoDate.includes('/') && isoDate.split('/').length === 3) return isoDate;
        const [year, month, day] = isoDate.split('-');
        if (!year || !month || !day) return isoDate; 
        return `${day}/${month}/${year}`;
    } catch (e) {
        return isoDate;
    }
};

const formatCurrency = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// --- COMPONENTES INTERNOS ---

const LoginScreen = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleUserClick = (user: User) => {
    if (!user.password) {
      onLogin(user);
    } else {
      setSelectedUser(user);
      setPassword('');
      setError('');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser && password === selectedUser.password) {
      onLogin(selectedUser);
    } else {
      setError('Senha incorreta');
    }
  };

  const getIcon = (role: string) => {
    switch(role) {
      case 'Pati': return <Bus size={32} />;
      case 'Giceli': return <ClipboardList size={32} />;
      case 'Talita': return <Paperclip size={32} />;
      default: return <Bus size={32} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
        {!selectedUser ? (
          <>
            <div className="mb-8 flex justify-center">
               <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center text-brand-600">
                 <MapPin size={32} />
               </div>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Patitour Turismo Pedagógico</h1>
            <p className="text-slate-500 mb-8">Gestão de Excursões e Estudos do Meio</p>
            <div className="grid grid-cols-2 gap-4">
              {USERS.map(user => (
                <button
                  key={user.name}
                  onClick={() => handleUserClick(user)}
                  className={`flex flex-col items-center p-6 border-2 border-slate-100 hover:border-brand-500 hover:bg-brand-50 rounded-xl transition-all group ${user.name === 'Pati' ? 'col-span-2' : ''}`}
                >
                  <div className="w-20 h-20 rounded-full mb-3 bg-brand-600 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                    {getIcon(user.role)}
                  </div>
                  <span className="font-bold text-lg text-slate-800 group-hover:text-brand-700">{user.name}</span>
                  <div className="flex items-center gap-1 mt-1">
                     <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">{user.label}</span>
                     {user.password && <Lock size={10} className="text-slate-400" />}
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="text-left">
            <button 
              type="button" 
              onClick={() => setSelectedUser(null)}
              className="mb-6 text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              ← Voltar
            </button>
            <div className="text-center mb-6">
               <div className="w-16 h-16 bg-brand-600 rounded-full flex items-center justify-center text-white mx-auto mb-3">
                  {getIcon(selectedUser.role)}
               </div>
               <h2 className="text-xl font-bold text-slate-800">Olá, {selectedUser.name}</h2>
               <p className="text-slate-500 text-sm">Digite sua senha para entrar</p>
            </div>
            <div className="mb-4">
              <input 
                autoFocus
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-center text-lg tracking-widest"
                placeholder="••••"
              />
              {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
            </div>
            <button 
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Entrar <ArrowRight size={18} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color, onClick, isActive, icon: Icon }: { label: string, value: string | number, color: string, onClick?: () => void, isActive?: boolean, icon?: any }) => (
  <button 
    onClick={onClick}
    disabled={!onClick}
    className={`bg-white p-4 rounded-xl border shadow-sm flex items-center space-x-4 w-full text-left transition-all relative overflow-hidden ${onClick ? 'hover:shadow-md hover:border-brand-200 cursor-pointer' : 'cursor-default'} ${isActive ? 'ring-2 ring-brand-500 border-transparent' : 'border-slate-200'}`}
  >
    {isActive && <div className="absolute top-0 right-0 p-1"><div className="w-2 h-2 bg-brand-500 rounded-full"></div></div>}
    <div className={`p-3 rounded-lg ${color}`}>
       {Icon ? <Icon size={24} /> : (color.includes('blue') ? <Clock size={24} /> : color.includes('green') ? <CheckSquare size={24} /> : color.includes('orange') ? <AlertCircle size={24} /> : <TrendingUp size={24} />)}
    </div>
    <div>
      <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  </button>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'trips' | 'suppliers' | 'quotes' | 'finance' | 'notebook' | 'messages' | 'taskTemplates'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [expenses, setExpenses] = useState<GeneralExpense[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [messages, setMessages] = useState<StandardMessage[]>([]);
  const [taskTemplates, setTaskTemplates] = useState<TaskTemplate[]>([]);
  const [taskTemplatesLoaded, setTaskTemplatesLoaded] = useState(false);
  const [taskTemplatesError, setTaskTemplatesError] = useState<string | null>(null);
  
  const [filterType, setFilterType] = useState<'all' | 'mine'>('all');
  const [taskTimeFilter, setTaskTimeFilter] = useState<'late' | 'today' | 'week' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'completed' | 'all'>('pending');
  const [supplierCategoryFilter, setSupplierCategoryFilter] = useState<string>('Todos');
  const [supplierSearch, setSupplierSearch] = useState<string>('');
  const [messageSearch, setMessageSearch] = useState<string>('');
  const [templateAssigneeFilter, setTemplateAssigneeFilter] = useState<'Todas' | UserRole>('Todas');
  const [templateSearch, setTemplateSearch] = useState<string>('');

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState<{
    title: string;
    defaultAssignee: UserRole;
    category: TaskCategory;
    timingMode: 'before' | 'trip_day' | 'after' | 'sale_day' | 'sale_next_day';
    daysCount: string;
  }>({
    title: '',
    defaultAssignee: 'Pati',
    category: 'Comercial',
    timingMode: 'before',
    daysCount: '30',
  });
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<string>(''); // '' = Todos

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  // Novo estado para lembrar a qual viagem a tarefa pertence ao editar
  const [editingTaskTripId, setEditingTaskTripId] = useState<string | null>(null);
  
  const [newStandaloneTask, setNewStandaloneTask] = useState<{title: string, date: string, assignee: string, category: string, description: string}>({
      title: '', date: '', assignee: 'Pati', category: 'Administrativo', description: ''
  });

  const [editingSupplier, setEditingSupplier] = useState<Partial<Supplier> | null>(null);
  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
  
  const [editingQuote, setEditingQuote] = useState<Partial<Quote> | null>(null);
  const [newQuote, setNewQuote] = useState<Partial<Quote>>({});
  const [newQuoteItems, setNewQuoteItems] = useState<{id: string, description: string, deadline: string, isOk: boolean}[]>([]); 
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemDate, setNewItemDate] = useState('');
  const [isQuoteFormOpen, setIsQuoteFormOpen] = useState(false);

  const [editingExpense, setEditingExpense] = useState<Partial<GeneralExpense> | null>(null);
  const [newExpense, setNewExpense] = useState<Partial<GeneralExpense>>({ category: 'Fixa', isPaid: false });
  const [expenseDateInput, setExpenseDateInput] = useState('');
  const [expenseAmountInput, setExpenseAmountInput] = useState('');
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);

  const [editingNote, setEditingNote] = useState<Partial<Note> | null>(null);
  const [newNote, setNewNote] = useState<Partial<Note>>({});
  const [isNoteFormOpen, setIsNoteFormOpen] = useState(false);

  const [editingMessage, setEditingMessage] = useState<Partial<StandardMessage> | null>(null);
  const [newMessage, setNewMessage] = useState<Partial<StandardMessage>>({});
  const [isMessageFormOpen, setIsMessageFormOpen] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const [closingTrip, setClosingTrip] = useState<Trip | null>(null);
  const [closureData, setClosureData] = useState({ actualStudents: 0, paidStudents: 0, netProfit: 0, unitPrice: 0 });

  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [editTripForm, setEditTripForm] = useState<{schoolName: string, destination: string, date: string, studentCount: string}>({
      schoolName: '', destination: '', date: '', studentCount: ''
  });
  const [editingTripTasks, setEditingTripTasks] = useState<Task[]>([]);
  const [isEditTripModalOpen, setIsEditTripModalOpen] = useState(false);

  const [copiedPixId, setCopiedPixId] = useState<string | null>(null);
  const [viewingTask, setViewingTask] = useState<TaskWithTrip | null>(null);
  const [viewingTripTasks, setViewingTripTasks] = useState<Trip | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('patitour_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Erro ao ler usuário salvo", e);
      }
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('patitour_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('patitour_user');
  };

  useEffect(() => {
    const unsubTrips = storageService.subscribeTrips((data) => {
        setTrips(data);
        setIsLoading(false);
    });
    const unsubTasks = storageService.subscribeTasks((data) => setTasks(data));
    const unsubSuppliers = storageService.subscribeSuppliers(setSuppliers);
    const unsubQuotes = storageService.subscribeQuotes(setQuotes);
    const unsubExpenses = storageService.subscribeExpenses(setExpenses);
    const unsubNotes = storageService.subscribeNotes(setNotes);
    const unsubMessages = storageService.subscribeMessages(setMessages);
    const unsubTaskTemplates = storageService.subscribeTaskTemplates(
      (data) => {
        setTaskTemplates(data);
        setTaskTemplatesLoaded(true);
        setTaskTemplatesError(null);
      },
      (err) => {
        console.error('Erro ao subscrever taskTemplates:', err);
        setTaskTemplatesLoaded(true);
        setTaskTemplatesError(
          err?.code === 'permission-denied'
            ? 'Permissão negada no Firebase para "taskTemplates". Atualize as regras do Firestore para habilitar esta aba.'
            : 'Não foi possível carregar os modelos de tarefas do Firebase.'
        );
      }
    );
    
    return () => {
        unsubTrips(); unsubTasks(); unsubSuppliers(); unsubQuotes(); unsubExpenses(); unsubNotes(); unsubMessages(); unsubTaskTemplates();
    };
  }, []);

  useEffect(() => {
    if (user && user.role === 'Talita') {
      setFilterType('mine');
      if (currentView === 'taskTemplates') {
        setCurrentView('dashboard');
      }
    }
    if (user) {
        setNewStandaloneTask(prev => ({...prev, assignee: user.role}));
    }
  }, [user, currentView]);

  useEffect(() => {
    if (
      user &&
      user.role !== 'Talita' &&
      taskTemplatesLoaded &&
      !taskTemplatesError &&
      taskTemplates.length === 0 &&
      !localStorage.getItem('patitour_templates_seeded')
    ) {
      const seedDefaults = async () => {
        try {
          const defaults: TaskTemplate[] = TASK_TEMPLATES.map((tpl, idx) => ({
            id: `tpl_${String(idx + 1).padStart(3, '0')}`,
            title: tpl.title,
            daysBeforeTrip: tpl.daysBeforeTrip,
            defaultAssignee: tpl.defaultAssignee,
            category: tpl.category,
          }));
          await storageService.saveTaskTemplatesBatch(defaults);
          localStorage.setItem('patitour_templates_seeded', '1');
        } catch (err) {
          console.error('Erro ao importar modelos iniciais:', err);
        }
      };
      seedDefaults();
    }
  }, [user, taskTemplatesLoaded, taskTemplatesError, taskTemplates.length]);

  const availableYears = useMemo(() => {
      const years = new Set<number>();
      const currentYear = new Date().getFullYear();
      years.add(currentYear);
      years.add(currentYear + 1);
      trips.forEach(t => { if(getYearFromDate(t.date) > 2000) years.add(getYearFromDate(t.date)); });
      expenses.forEach(e => { if(getYearFromDate(e.dueDate) > 2000) years.add(getYearFromDate(e.dueDate)); });
      return Array.from(years).sort((a,b) => b - a);
  }, [trips, expenses]);

  // COMBINED EXPENSES FOR TABLE (ROWS)
  const unifiedExpenses = useMemo(() => {
      const items: any[] = [];
      const filterMonth = selectedMonth === '' ? null : parseInt(selectedMonth);
      
      // 1. General Expenses
      expenses.forEach(e => {
          if (getYearFromDate(e.dueDate) === selectedYear) {
              if (filterMonth === null || getMonthFromDate(e.dueDate) === filterMonth) {
                  items.push({
                      id: e.id,
                      date: e.dueDate,
                      description: e.description,
                      category: e.category,
                      amount: e.amount,
                      isPaid: e.isPaid,
                      type: 'general',
                      original: e
                  });
              }
          }
      });

      // 2. Trip Costs (Suppliers)
      trips.forEach(t => {
          if (getYearFromDate(t.date) === selectedYear) {
              if (filterMonth === null || getMonthFromDate(t.date) === filterMonth) {
                  if (t.suppliers) {
                      t.suppliers.forEach((s, idx) => {
                          // Try to find a completed task related to this payment as fallback
                          const relatedTask = tasks.find(task => 
                              task.tripId === t.id && 
                              task.isCompleted && 
                              task.title.includes(s.supplierName) &&
                              task.category === 'Financeiro'
                          );

                          // Logic: 
                          // 1. Explicit manual override (s.isPaid)
                          // 2. Trip closed status
                          // 3. Related task completed status
                          let isPaidStatus = false;
                          if (s.isPaid !== undefined) {
                              isPaidStatus = s.isPaid;
                          } else {
                              isPaidStatus = !!(t.isClosed || relatedTask);
                          }

                          items.push({
                              id: `${t.id}_sup_${idx}`, // Virtual ID: tripId + index
                              date: t.date, 
                              description: `${s.supplierName} - ${t.schoolName}`,
                              category: 'Viagem',
                              amount: s.agreedAmount,
                              isPaid: isPaidStatus, 
                              type: 'trip',
                              original: null
                          });
                      });
                  }
              }
          }
      });

      return items.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [expenses, trips, selectedYear, selectedMonth, tasks]);

  // NEW: Sum of MANUAL Net Profit from CLOSED trips
  const totalManualNetProfit = useMemo(() => {
      const filterMonth = selectedMonth === '' ? null : parseInt(selectedMonth);
      
      return trips
        .filter(t => {
            if (!t.isClosed) return false;
            if (getYearFromDate(t.date) !== selectedYear) return false;
            if (filterMonth !== null && getMonthFromDate(t.date) !== filterMonth) return false;
            return true;
        })
        .reduce((acc, t) => acc + (t.netProfit || 0), 0);

  }, [trips, selectedYear, selectedMonth]);

  // --- ACTIONS ---
  
  const handleSaveTrip = async (newTrip: Trip, newTasks: Task[]) => {
    try {
        await storageService.saveTrip(newTrip);
        if (newTasks.length > 0) {
            await storageService.saveTasks(newTasks);
        }
        alert("Viagem salva com sucesso!");
        setFilterType('all');
        setTaskTimeFilter('all');
        setStatusFilter('pending');
    } catch (e) {
        alert("Erro: " + e);
    }
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.schoolName || !newQuote.date) return;
    const isoDate = parseDateToISO(newQuote.date);
    if (!isoDate) { alert('Data inválida'); return; }
    
    const quote: Quote = {
      id: editingQuote ? editingQuote.id! : generateId(), 
      schoolName: newQuote.schoolName,
      destination: newQuote.destination || '',
      date: isoDate,
      studentCount: newQuote.studentCount || 0,
      notes: newQuote.notes || '',
      items: newQuoteItems,
      status: 'Open'
    };
    await storageService.saveQuote(quote);

    if (newQuoteItems.length > 0) {
        const tasksToCreate: Task[] = newQuoteItems.map(item => ({
             id: generateId(),
             tripId: 'general', 
             title: `⚠️ PRÉ-RESERVA: ${item.description}`,
             description: `Prazo limite.\nCliente: ${newQuote.schoolName}\nDestino: ${newQuote.destination}\nData Viagem: ${formatDateDisplay(isoDate)}`,
             dueDate: item.deadline, 
             assignee: user?.role || 'Pati', 
             category: 'Comercial', // Forçando categoria Comercial
             isCompleted: false
        }));
        
        await storageService.saveTasks(tasksToCreate);
        alert(`Pré-reserva salva! ${tasksToCreate.length} tarefas de prazo foram criadas na lista geral.`);
        
        // CORREÇÃO: Fechar o modal e resetar filtros
        setIsQuoteFormOpen(false);
        setFilterType('all');
        setTaskTimeFilter('all');
        setStatusFilter('pending');
        setCurrentView('dashboard'); // Redirecionando para o Dashboard
    } else {
        setIsQuoteFormOpen(false);
    }
    
    setNewQuote({});
    setEditingQuote(null);
    setNewQuoteItems([]);
  };

  const handleDeleteTask = async (e: React.MouseEvent, taskId: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteTask(taskId); };
  
  const handleDeleteTrip = async (e: React.MouseEvent, tripId: string) => { 
      e.stopPropagation(); 
      e.preventDefault(); 
      
      if (confirm('Tem certeza? Isso apagará a viagem e TODAS as tarefas vinculadas.')) {
          // 1. Find all tasks for this trip
          const tripTasks = tasks.filter(t => t.tripId === tripId);
          
          // 2. Delete all found tasks
          for (const t of tripTasks) {
              await storageService.deleteTask(t.id);
          }
          
          // 3. Delete the trip
          await storageService.deleteTrip(tripId); 
      }
  };
  
  const handleDeleteSupplier = async (e: React.MouseEvent, id: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteSupplier(id); };
  const handleDeleteQuote = async (e: React.MouseEvent, id: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteQuote(id); };
  const handleDeleteExpense = async (e: React.MouseEvent, id: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteExpense(id); };
  const handleDeleteNote = async (e: React.MouseEvent, id: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteNote(id); };
  const handleDeleteMessage = async (e: React.MouseEvent, id: string) => { e.stopPropagation(); e.preventDefault(); await storageService.deleteStandardMessage(id); };

  // --- EDIÇÃO DE TAREFAS (Geral ou Excursão) ---
  const handleEditTask = (task: Task) => {
      setEditingTaskId(task.id);
      setEditingTaskTripId(task.tripId); // Salva o ID da viagem original
      setNewStandaloneTask({ 
          title: task.title, 
          date: formatDateDisplay(task.dueDate), 
          assignee: task.assignee, 
          category: task.category, 
          description: task.description || '' 
      });
      setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
      e.preventDefault();
      const isoDate = parseDateToISO(newStandaloneTask.date);
      if(!isoDate) return;
      
      const task: Task = { 
          id: editingTaskId || generateId(), 
          tripId: editingTaskTripId || 'general', 
          title: newStandaloneTask.title, 
          dueDate: isoDate, 
          assignee: newStandaloneTask.assignee as any, 
          category: newStandaloneTask.category as any, 
          description: newStandaloneTask.description, 
          isCompleted: false 
      };

      // Preservar status de conclusão se estiver editando
      if (editingTaskId) {
         const original = tasks.find(t => t.id === editingTaskId);
         if (original) task.isCompleted = original.isCompleted;
      }

      editingTaskId ? await storageService.updateTask(task) : await storageService.saveTasks([task]);
      
      // Reset
      setIsTaskModalOpen(false); 
      setEditingTaskId(null); 
      setEditingTaskTripId(null);
      setNewStandaloneTask({ title: '', date: '', assignee: user?.role || 'Pati', category: 'Administrativo', description: '' });
  };

  const handleToggleTask = async (taskId: string) => { const t = tasks.find(x => x.id === taskId); if(t) await storageService.toggleTaskCompletion(t); };
  
  const handleEditTripClick = (trip: Trip) => { setEditingTrip(trip); setEditTripForm({ schoolName: trip.schoolName, destination: trip.destination, date: formatDateDisplay(trip.date), studentCount: trip.studentCount.toString() }); const ct = tasks.filter(t => t.tripId === trip.id); setEditingTripTasks(JSON.parse(JSON.stringify(ct))); setIsEditTripModalOpen(true); };
  const handleUpdateTrip = async (e: React.FormEvent) => { e.preventDefault(); if(!editingTrip) return; const iso = parseDateToISO(editTripForm.date); if(!iso) return; await storageService.saveTrip({...editingTrip, schoolName: editTripForm.schoolName, destination: editTripForm.destination, date: iso, studentCount: parseInt(editTripForm.studentCount)||0}); await storageService.replaceTasksForTrip(editingTrip.id, editingTripTasks); setIsEditTripModalOpen(false); setEditingTrip(null); };
  
  const handleCloseTrip = async (e: React.FormEvent) => { 
      e.preventDefault(); 
      if(!closingTrip) return; 
      await storageService.saveTrip({
          ...closingTrip, 
          isClosed: true, 
          actualStudentCount: closureData.actualStudents, 
          paidStudentCount: closureData.paidStudents, 
          studentPrice: closureData.unitPrice,
          netProfit: closureData.netProfit
      }); 
      setClosingTrip(null); 
  };

  const handleSaveSupplier = async (e: React.FormEvent) => { e.preventDefault(); if(!editingSupplier?.name) return; await storageService.saveSupplier({ id: editingSupplier.id || generateId(), name: editingSupplier.name, category: editingSupplier.category || 'Outros', pixKey: editingSupplier.pixKey||'', bankDetails: editingSupplier.bankDetails||'', contact: editingSupplier.contact||'', email: editingSupplier.email||'', phone: editingSupplier.phone||'', address: editingSupplier.address||'', city: editingSupplier.city||'' }); setIsSupplierFormOpen(false); setEditingSupplier(null); };
  const openSupplierForm = (s?: Supplier) => { setEditingSupplier(s || { category: 'Guia' }); setIsSupplierFormOpen(true); };
  
  const handleAddQuoteItem = () => { if(!newItemDesc || !newItemDate) return; const iso = parseDateToISO(newItemDate); if(!iso) return; setNewQuoteItems([...newQuoteItems, { id: generateId(), description: newItemDesc, deadline: iso, isOk: false }]); setNewItemDesc(''); setNewItemDate(''); };
  const handleRemoveQuoteItem = (i: number) => { const n = [...newQuoteItems]; n.splice(i,1); setNewQuoteItems(n); };
  const handleEditQuote = (q: Quote) => { setEditingQuote(q); setNewQuote({ schoolName: q.schoolName, destination: q.destination, date: formatDateDisplay(q.date), studentCount: q.studentCount, notes: q.notes }); setNewQuoteItems(q.items || []); setIsQuoteFormOpen(true); };

  const openExpenseForm = (ex?: GeneralExpense) => { setEditingExpense(ex||null); if(ex){ setNewExpense(ex); setExpenseDateInput(formatDateDisplay(ex.dueDate)); setExpenseAmountInput(ex.amount.toString().replace('.',',')); } else { setNewExpense({category:'Fixa', isPaid:false}); setExpenseDateInput(''); setExpenseAmountInput(''); } setIsExpenseFormOpen(true); };
  const handleSaveExpense = async (e: React.FormEvent) => { e.preventDefault(); const iso = parseDateToISO(expenseDateInput); if(!iso) return; await storageService.saveExpense({ id: editingExpense?.id||generateId(), description: newExpense.description!, amount: parseFloat(expenseAmountInput.replace(',','.')), dueDate: iso, category: newExpense.category||'Avulsa', isPaid: newExpense.isPaid||false }); setIsExpenseFormOpen(false); };
  
  // NEW: Toggle function that handles both General Expense and Trip Expense
  const handleToggleUnifiedExpense = async (item: any) => {
      if (item.type === 'general') {
          await storageService.saveExpense({...item.original, isPaid: !item.isPaid});
      } else if (item.type === 'trip') {
          // Parse ID: tripId_sup_index
          const parts = item.id.split('_sup_');
          if (parts.length === 2) {
              const tripId = parts[0];
              const idx = parseInt(parts[1]);
              const trip = trips.find(t => t.id === tripId);
              if (trip && trip.suppliers) {
                  const newSuppliers = [...trip.suppliers];
                  // If it was undefined, assume it flips the CURRENT effective status
                  const effectiveStatus = item.isPaid; // This comes from unifiedExpenses logic
                  newSuppliers[idx].isPaid = !effectiveStatus;
                  await storageService.saveTrip({ ...trip, suppliers: newSuppliers });
              }
          }
      }
  };

  // NEW: Delete function that handles both General Expense and Trip Expense
  const handleDeleteUnifiedExpense = async (e: React.MouseEvent, item: any) => {
      e.stopPropagation(); e.preventDefault();
      
      if (confirm('Tem certeza que deseja excluir esta despesa?')) {
          if (item.type === 'general') {
              await storageService.deleteExpense(item.id);
          } else if (item.type === 'trip') {
              // Parse ID: tripId_sup_index
              const parts = item.id.split('_sup_');
              if (parts.length === 2) {
                  const tripId = parts[0];
                  const idx = parseInt(parts[1]);
                  const trip = trips.find(t => t.id === tripId);
                  if (trip && trip.suppliers) {
                      const newSuppliers = [...trip.suppliers];
                      newSuppliers.splice(idx, 1); // Remove item at index
                      await storageService.saveTrip({ ...trip, suppliers: newSuppliers });
                  }
              }
          }
      }
  };

  const handleEditNote = (n: Note) => { setEditingNote(n); setNewNote(n); setIsNoteFormOpen(true); };
  const handleSaveNote = async (e: React.FormEvent) => { e.preventDefault(); if(!newNote.title) return; await storageService.saveNote({ id: editingNote?.id||generateId(), title: newNote.title, description: newNote.description||'', createdAt: editingNote?.createdAt||Date.now(), isCompleted: editingNote?.isCompleted||false }); setIsNoteFormOpen(false); setNewNote({}); setEditingNote(null); };
  const handleToggleNote = async (id: string) => { const n = notes.find(x => x.id===id); if(n) await storageService.toggleNoteCompletion(n); };

  const handleEditMessage = (m: StandardMessage) => { setEditingMessage(m); setNewMessage(m); setIsMessageFormOpen(true); };
  const handleSaveMessage = async (e: React.FormEvent) => { e.preventDefault(); if(!newMessage.title) return; await storageService.saveStandardMessage({ id: editingMessage?.id||generateId(), title: newMessage.title!, content: newMessage.content! }); setIsMessageFormOpen(false); setNewMessage({}); setEditingMessage(null); };
  const handleCopyMessage = (id: string, txt: string) => { navigator.clipboard.writeText(txt).then(() => { setCopiedMessageId(id); setTimeout(() => setCopiedMessageId(null), 2000); }); };
  const copyToClipboard = (txt: string, id: string) => { navigator.clipboard.writeText(txt).then(() => { setCopiedPixId(id); setTimeout(() => setCopiedPixId(null), 2000); }); };

  const openTemplateForm = (tpl?: TaskTemplate) => {
    if (tpl) {
      let timingMode: 'before' | 'trip_day' | 'after' | 'sale_day' | 'sale_next_day' = 'before';
      let daysCount = '30';
      if (tpl.daysBeforeTrip === 9999) {
        timingMode = 'sale_day';
        daysCount = '0';
      } else if (tpl.daysBeforeTrip === 9998) {
        timingMode = 'sale_next_day';
        daysCount = '1';
      } else if (tpl.daysBeforeTrip === 0) {
        timingMode = 'trip_day';
        daysCount = '0';
      } else if (tpl.daysBeforeTrip > 0) {
        timingMode = 'before';
        daysCount = String(tpl.daysBeforeTrip);
      } else {
        timingMode = 'after';
        daysCount = String(Math.abs(tpl.daysBeforeTrip));
      }
      setEditingTemplate(tpl);
      setTemplateForm({
        title: tpl.title,
        defaultAssignee: tpl.defaultAssignee,
        category: tpl.category,
        timingMode,
        daysCount,
      });
    } else {
      setEditingTemplate(null);
      setTemplateForm({
        title: '',
        defaultAssignee: templateAssigneeFilter !== 'Todas' ? templateAssigneeFilter : 'Pati',
        category: 'Comercial',
        timingMode: 'before',
        daysCount: '30',
      });
    }
    setIsTemplateModalOpen(true);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateForm.title.trim()) return;

    let daysBeforeTrip = 0;
    if (templateForm.timingMode === 'sale_day') daysBeforeTrip = 9999;
    else if (templateForm.timingMode === 'sale_next_day') daysBeforeTrip = 9998;
    else if (templateForm.timingMode === 'trip_day') daysBeforeTrip = 0;
    else if (templateForm.timingMode === 'before') daysBeforeTrip = Math.max(1, parseInt(templateForm.daysCount, 10) || 1);
    else if (templateForm.timingMode === 'after') daysBeforeTrip = -Math.max(1, parseInt(templateForm.daysCount, 10) || 1);

    setIsSavingTemplate(true);
    try {
      const payload: TaskTemplate = {
        id: editingTemplate?.id || `tpl_${generateId()}`,
        title: templateForm.title.trim(),
        defaultAssignee: templateForm.defaultAssignee,
        category: templateForm.category,
        daysBeforeTrip,
      };
      await storageService.saveTaskTemplate(payload);
      localStorage.setItem('patitour_templates_seeded', '1');
      setIsTemplateModalOpen(false);
      setEditingTemplate(null);
    } catch (err) {
      console.error('Erro ao salvar tarefa padrão:', err);
      alert('Erro ao salvar tarefa padrão. Verifique se as regras do Firebase já foram atualizadas.');
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (e: React.MouseEvent, id?: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!id) return;
    if (confirm('Deseja excluir esta tarefa padrão? Ela deixará de ser criada nas próximas vendas.')) {
      try {
        await storageService.deleteTaskTemplate(id);
      } catch (err) {
        console.error('Erro ao excluir tarefa padrão:', err);
        alert('Erro ao excluir tarefa padrão.');
      }
    }
  };

  const handleRestoreDefaultTemplates = async () => {
    if (!confirm('Deseja importar a lista inicial de tarefas padrão para o banco de dados?')) return;
    try {
      const defaults: TaskTemplate[] = TASK_TEMPLATES.map((tpl, idx) => ({
        id: `tpl_${String(idx + 1).padStart(3, '0')}`,
        title: tpl.title,
        daysBeforeTrip: tpl.daysBeforeTrip,
        defaultAssignee: tpl.defaultAssignee,
        category: tpl.category,
      }));
      await storageService.saveTaskTemplatesBatch(defaults);
      localStorage.setItem('patitour_templates_seeded', '1');
    } catch (err) {
      console.error('Erro ao importar modelos:', err);
      alert('Erro ao importar tarefas padrão. Verifique as regras do Firebase.');
    }
  };

  // --- FILTRAGEM & RENDERIZAÇÃO ---
  const augmentedTasks: TaskWithTrip[] = useMemo(() => tasks.map(t => {
      const trip = t.tripId === 'general' ? null : trips.find(tr => tr.id === t.tripId);
      return { ...t, schoolName: trip ? trip.schoolName : 'Tarefa Avulsa', destination: trip ? trip.destination : 'Geral', tripDate: trip ? trip.date : t.dueDate };
  }), [tasks, trips]);

  const filteredTasks = useMemo(() => {
    let res = augmentedTasks;
    if (user?.role === 'Talita') res = res.filter(t => t.assignee === 'Talita');
    else if (filterType === 'mine' && user) res = res.filter(t => user.role === 'Giceli' ? (t.assignee === 'Giceli' || t.assignee === 'Socia' as any) : t.assignee === user.role);
    
    if (statusFilter === 'completed') res = res.filter(t => t.isCompleted);
    
    const today = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }).split('/').reverse().join('-');
    const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }).split('/').reverse().join('-');

    if (taskTimeFilter === 'late') res = res.filter(t => t.dueDate < today && !t.isCompleted);
    else if (taskTimeFilter === 'today') res = res.filter(t => t.dueDate === today);
    else if (taskTimeFilter === 'week') res = res.filter(t => t.dueDate >= today && t.dueDate <= nextWeekStr);

    return res.sort((a,b) => {
        if(a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  }, [augmentedTasks, filterType, user, taskTimeFilter, statusFilter]);

  const stats = useMemo(() => {
    const y = new Date().getFullYear();
    const annualProfit = trips.filter(t => t.isClosed && getYearFromDate(t.date) === y).reduce((acc, t) => acc + (t.netProfit || 0), 0);
    const myTasks = augmentedTasks.filter(t => user?.role === 'Giceli' ? (t.assignee === 'Giceli' || t.assignee === 'Socia' as any) : t.assignee === user?.role);
    return { pending: augmentedTasks.filter(t => !t.isCompleted).length, myPending: myTasks.filter(t => !t.isCompleted).length, completed: augmentedTasks.filter(t => t.isCompleted).length, annualProfit };
  }, [augmentedTasks, user, trips]);

  if (!user) return <LoginScreen onLogin={handleLogin} />;
  const isAdmin = user.role !== 'Talita';

  const renderTask = (task: TaskWithTrip, compact = false) => {
      const today = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }).split('/').reverse().join('-');
      const isLate = !task.isCompleted && task.dueDate < today;
      const assigneeName = task.assignee === ('Socia' as any) ? 'Giceli' : task.assignee;
      const assigneeBadgeColor =
        assigneeName === 'Pati'
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : assigneeName === 'Giceli'
          ? 'bg-sky-50 text-sky-700 border-sky-200'
          : 'bg-purple-50 text-purple-700 border-purple-200';
      return (
        <div key={task.id} onClick={() => setViewingTask(task)} className={`group p-3 hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer ${task.isCompleted ? 'bg-slate-50/50' : 'bg-white'} ${compact ? 'border-b border-slate-100' : 'border-b border-slate-100'}`}>
          <div onClick={(e) => { e.stopPropagation(); handleToggleTask(task.id); }} className={`mt-1 flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center hover:scale-110 transition-transform ${task.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 bg-white'}`}>
            {task.isCompleted && <CheckCircle2 size={14} />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${CATEGORY_COLORS[task.category] || 'bg-gray-100 text-gray-800'}`}>{task.category}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${assigneeBadgeColor}`}>{assigneeName}</span>
              {isLate && <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold flex items-center gap-1"><AlertCircle size={10} /> Atrasado</span>}
            </div>
            <h4 className={`text-sm font-medium ${task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{task.title}</h4>
            <div className={`mt-1 flex flex-col sm:flex-row gap-1 sm:gap-3 text-xs text-slate-500`}>
              <span 
                onClick={(e) => {
                  if (task.tripId !== 'general') {
                    e.stopPropagation();
                    const trip = trips.find(tr => tr.id === task.tripId);
                    if (trip) setViewingTripTasks(trip);
                  }
                }}
                className={`flex items-center gap-1 font-medium truncate ${task.tripId !== 'general' ? 'text-brand-600 hover:underline' : 'text-slate-500'}`}
              >
                {task.tripId === 'general' ? <Cloud size={10} /> : <MapPin size={10} />} 
                {task.schoolName}
              </span>
              <span className="flex items-center gap-1"><CalendarIcon size={10} /> {formatDateDisplay(task.dueDate)}</span>
            </div>
          </div>
          <div className="opacity-0 group-hover:opacity-100 flex gap-1">
             {/* Agora permite editar QUALQUER tarefa */}
             <button onClick={(e) => { e.stopPropagation(); handleEditTask(task); }} className="p-1 text-slate-400 hover:text-blue-500"><Edit2 size={14}/></button>
             <button onClick={(e) => handleDeleteTask(e, task.id)} className="p-1 text-slate-400 hover:text-red-500"><Trash2 size={14}/></button>
          </div>
        </div>
      );
  };

  return (
    <Layout currentUser={user} onLogout={handleLogout} currentView={currentView} onChangeView={setCurrentView} onNewTrip={() => setIsModalOpen(true)}>
      
      {currentView === 'dashboard' && (
        <div className="space-y-6">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Painel de Controle: {user.name} 👋</h2>
                <p className="text-slate-500 text-sm">{isAdmin ? 'Visão geral operacional' : 'Suas tarefas'}</p>
            </div>
            <div className="flex gap-2">
                <button onClick={() => window.location.reload()} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg"><RotateCcw size={18} /></button>
                <button onClick={() => { setEditingTaskId(null); setEditingTaskTripId(null); setNewStandaloneTask({ title: '', date: '', assignee: user?.role || 'Pati', category: 'Administrativo', description: '' }); setIsTaskModalOpen(true); }} className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
                    <Plus size={18} /> Nova Tarefa
                </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
             <StatCard label="Minhas Pendências" value={stats.myPending} color="bg-orange-50 text-orange-600 border-orange-100" isActive={filterType === 'mine' && statusFilter === 'pending'} onClick={() => { setFilterType('mine'); setStatusFilter('pending'); setTaskTimeFilter('all'); }} />
             <StatCard label="Total Agência" value={stats.pending} color="bg-blue-50 text-blue-600 border-blue-100" isActive={filterType === 'all' && statusFilter === 'pending'} onClick={isAdmin ? () => { setFilterType('all'); setStatusFilter('pending'); setTaskTimeFilter('all'); } : undefined} />
             <StatCard label="Concluídas" value={stats.completed} color="bg-green-50 text-green-600 border-green-100" isActive={statusFilter === 'completed'} onClick={() => { setStatusFilter('completed'); setTaskTimeFilter('all'); }} />
             {isAdmin && <StatCard label={`Lucro ${new Date().getFullYear()}`} value={`R$ ${stats.annualProfit.toLocaleString('pt-BR')}`} color="bg-emerald-50 text-emerald-600 border-emerald-100" onClick={() => setCurrentView('trips')} icon={TrendingUp} />}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">{filterType === 'all' ? <Users size={20} className="text-brand-600" /> : <CheckSquare size={20} className="text-brand-600" />} {filterType === 'all' ? 'Quadro Geral' : 'Minha Lista'}</h3>
              <div className="flex gap-2">
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    {[{ id: 'late', label: 'Atrasadas' }, { id: 'today', label: 'Hoje' }, { id: 'week', label: '7 Dias' }, { id: 'all', label: 'Todas' }].map(f => (
                         <button key={f.id} onClick={() => { setTaskTimeFilter(f.id as any); if (statusFilter === 'completed') setStatusFilter('pending'); }} className={`px-3 py-1 text-xs font-medium rounded-md ${taskTimeFilter === f.id ? (f.id === 'late' ? 'bg-red-500 text-white' : 'bg-white text-brand-700 shadow-sm') : 'text-slate-500'}`}>{f.label}</button>
                    ))}
                  </div>
                  {isAdmin && <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button onClick={() => setFilterType('mine')} className={`px-3 py-1 text-xs font-medium rounded-md ${filterType === 'mine' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}>Minhas</button>
                      <button onClick={() => setFilterType('all')} className={`px-3 py-1 text-xs font-medium rounded-md ${filterType === 'all' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}>Geral</button>
                  </div>}
              </div>
            </div>

            {filterType === 'all' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 divide-x divide-slate-100 bg-slate-50">
                    {['Pati', 'Giceli', 'Talita'].map(role => (
                        <div key={role} className="flex flex-col h-full bg-slate-50/50">
                            <div className={`p-2 border-b font-bold flex justify-between ${role === 'Pati' ? 'bg-brand-50 text-brand-800 border-brand-100' : role === 'Giceli' ? 'bg-sky-50 text-sky-800 border-sky-100' : 'bg-purple-50 text-purple-800 border-purple-100'}`}>
                                <span>{role}</span>
                                <span className="text-xs bg-white px-2 rounded-full">{filteredTasks.filter(t => (role === 'Giceli' ? (t.assignee === 'Giceli' || t.assignee === 'Socia' as any) : t.assignee === role) && !t.isCompleted).length}</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {filteredTasks.filter(t => (role === 'Giceli' ? (t.assignee === 'Giceli' || t.assignee === 'Socia' as any) : t.assignee === role)).map(t => renderTask(t, true))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="divide-y divide-slate-100">
                  {filteredTasks.length === 0 ? <p className="p-8 text-center text-slate-400">Nenhuma tarefa encontrada.</p> : filteredTasks.map(task => renderTask(task))}
                </div>
            )}
          </div>
        </div>
      )}

      {currentView === 'trips' && (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Excursões & Viagens</h2>
               <button onClick={() => setIsModalOpen(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm"><Plus size={20} /> Nova Venda</button>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs uppercase font-semibold">
                        <tr>
                            <th className="p-4">Data</th>
                            <th className="p-4">Escola / Destino</th>
                            <th className="p-4 text-center">Alunos</th>
                            <th className="p-4 text-center">Progresso Tarefas</th>
                            <th className="p-4 text-center">Status</th>
                            <th className="p-4 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {trips.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-400">Nenhuma viagem cadastrada</td></tr> : 
                        trips.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(trip => {
                            const tripTasks = tasks.filter(t => t.tripId === trip.id);
                            const completedCount = tripTasks.filter(t => t.isCompleted).length;
                            const totalCount = tripTasks.length;
                            const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
                            
                            return (
                            <tr key={trip.id} className="hover:bg-slate-50">
                                <td className="p-4 font-mono text-slate-600">{formatDateDisplay(trip.date)}</td>
                                <td className="p-4 cursor-pointer group/school" onClick={() => setViewingTripTasks(trip)}>
                                    <p className="font-bold text-slate-800 group-hover/school:text-brand-600 group-hover/school:underline transition-colors flex items-center gap-2">
                                        {trip.schoolName}
                                        <ClipboardList size={14} className="opacity-0 group-hover/school:opacity-100 transition-opacity" />
                                    </p>
                                    <p className="text-xs text-slate-500">{trip.destination}</p>
                                </td>
                                <td className="p-4 text-center font-medium">{trip.studentCount}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-brand-500" style={{ width: `${progress}%` }}></div>
                                        </div>
                                        <span className="text-xs text-slate-500 w-8 text-right">{completedCount}/{totalCount}</span>
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wide ${trip.isClosed ? 'bg-slate-100 text-slate-500 border border-slate-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                                        {trip.isClosed ? 'Fechado' : 'Aberta'}
                                    </span>
                                </td>
                                <td className="p-4 flex justify-end gap-2">
                                     <button onClick={() => handleEditTripClick(trip)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Gerenciar"><Edit2 size={16} /></button>
                                     <button onClick={(e) => handleDeleteTrip(e, trip.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Excluir"><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        )})}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {currentView === 'finance' && (
          <div className="space-y-6">
               <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-slate-800">Financeiro Geral</h2>
                  <div className="flex gap-2">
                       <select className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:ring-2 focus:ring-brand-500 outline-none" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
                           <option value="">Ano Inteiro</option>
                           {MONTHS.map((m, idx) => <option key={idx} value={String(idx)}>{m}</option>)}
                       </select>
                       <select className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:ring-2 focus:ring-brand-500 outline-none" value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))}>
                           {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                       </select>
                       <button onClick={() => openExpenseForm()} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm"><Plus size={20} /> Nova Despesa</button>
                  </div>
              </div>

              {/* ÚNICO CARD: SALDO LÍQUIDO MANUAL DAS VIAGENS FECHADAS */}
              <div className="bg-brand-600 p-6 rounded-xl shadow-md text-white flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase font-bold opacity-80 tracking-wider mb-1">Lucro Líquido (Viagens Fechadas)</p>
                    <div className="text-4xl font-bold">{formatCurrency(totalManualNetProfit)}</div>
                  </div>
                  <div className="bg-brand-500 p-3 rounded-lg">
                      <TrendingUp size={32} className="text-white" />
                  </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-slate-700">Lançamentos & Despesas</div>
                  <table className="w-full text-left">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-50/50">
                        <tr>
                            <th className="p-4">Vencimento / Data</th>
                            <th className="p-4">Descrição</th>
                            <th className="p-4">Categoria</th>
                            <th className="p-4 text-right">Valor</th>
                            <th className="p-4 text-center">Status</th>
                            <th className="p-4"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {unifiedExpenses.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-400">Nenhum lançamento no período</td></tr> : 
                        unifiedExpenses.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-4 font-mono text-slate-600">{formatDateDisplay(item.date)}</td>
                                <td className="p-4 font-medium text-slate-800">{item.description}</td>
                                <td className="p-4"><span className={`px-2 py-1 rounded text-xs border ${item.type === 'trip' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{item.category}</span></td>
                                <td className="p-4 text-right font-bold text-slate-700">{formatCurrency(item.amount)}</td>
                                <td className="p-4 text-center">
                                    <button onClick={() => handleToggleUnifiedExpense(item)} className={`px-2 py-1 rounded-full text-xs font-bold uppercase border hover:opacity-80 transition-opacity ${item.isPaid ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                        {item.isPaid ? 'Pago' : 'Pendente'}
                                    </button>
                                </td>
                                <td className="p-4 text-right">
                                    <button onClick={(e) => handleDeleteUnifiedExpense(e, item)} className="text-slate-400 hover:text-red-500 cursor-pointer">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
          </div>
      )}

      {currentView === 'suppliers' && (
        <div className="space-y-6">
             <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Fornecedores</h2>
               <div className="flex gap-2">
                   <button onClick={() => openSupplierForm()} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm"><Plus size={20} /> Nova Fornecedor</button>
               </div>
            </div>

            {/* Search Input */}
            <div className="relative">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={supplierSearch}
                    onChange={(e) => setSupplierSearch(e.target.value)}
                    placeholder="Buscar fornecedor por nome, cidade, categoria, telefone, e-mail ou PIX..."
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                />
                {supplierSearch && (
                    <button
                        type="button"
                        onClick={() => setSupplierSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                        title="Limpar busca"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 pb-1">
                <button onClick={() => setSupplierCategoryFilter('Todos')} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${supplierCategoryFilter === 'Todos' ? 'bg-brand-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}>Todos</button>
                {SUPPLIER_CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => setSupplierCategoryFilter(cat)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${supplierCategoryFilter === cat ? 'bg-brand-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}>{cat}</button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                    const filteredSuppliers = suppliers.filter(s => {
                        const matchesCategory = supplierCategoryFilter === 'Todos' || s.category === supplierCategoryFilter;
                        if (!matchesCategory) return false;
                        if (!supplierSearch.trim()) return true;
                        const term = normalizeText(supplierSearch.trim());
                        return (
                            normalizeText(s.name || '').includes(term) ||
                            normalizeText(s.city || '').includes(term) ||
                            normalizeText(s.category || '').includes(term) ||
                            normalizeText(s.email || '').includes(term) ||
                            normalizeText(s.phone || '').includes(term) ||
                            normalizeText(s.contact || '').includes(term) ||
                            normalizeText(s.pixKey || '').includes(term)
                        );
                    });
                    return filteredSuppliers.length === 0 ? <p className="text-slate-400 col-span-3 text-center py-10">Nenhum fornecedor encontrado.</p> :
                    filteredSuppliers.map(s => (
                    <div key={s.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 group relative hover:shadow-md transition-shadow">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                             <button onClick={() => openSupplierForm(s)} className="p-1.5 text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                             <button onClick={(e) => handleDeleteSupplier(e, s.id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>
                        <div className="mb-3">
                            <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded border inline-block ${SUPPLIER_COLORS[s.category] || 'bg-gray-100 text-gray-800'}`}>{s.category}</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-1 truncate pr-16">{s.name}</h3>
                        <p className="text-sm text-slate-500 mb-2 flex items-center gap-1"><MapPin size={14} /> {s.city || 'Sem cidade'}</p>
                        
                        <div className="space-y-2 text-sm border-t border-slate-100 pt-3">
                            {(s.phone || s.contact) && <p className="flex items-center gap-2 text-slate-600"><Phone size={14} /> {s.contact} {s.phone && `(${s.phone})`}</p>}
                            {s.email && <p className="flex items-center gap-2 text-slate-600"><Mail size={14} /> {s.email}</p>}
                            {s.pixKey && (
                                <div className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-100 cursor-pointer hover:border-brand-200 mt-2" onClick={() => copyToClipboard(s.pixKey!, s.id)}>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Chave PIX</p>
                                        <p className="truncate font-mono text-slate-700">{s.pixKey}</p>
                                    </div>
                                    {copiedPixId === s.id ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} className="text-slate-300" />}
                                </div>
                            )}
                        </div>
                    </div>
                ));
                })()}
            </div>
        </div>
      )}

      {currentView === 'quotes' && (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Pré-Reservas (Orçamentos)</h2>
               <button onClick={() => { setEditingQuote(null); setNewQuote({}); setNewQuoteItems([]); setIsQuoteFormOpen(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm"><Plus size={20} /> Nova Pré-Reserva</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {quotes.length === 0 ? <p className="text-slate-400 col-span-3 text-center py-10">Nenhuma pré-reserva ativa.</p> : quotes.map(q => (
                    <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow relative group flex flex-col">
                        <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={() => handleEditQuote(q)} className="p-1 text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                             <button onClick={(e) => handleDeleteQuote(e, q.id)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>
                        <div className="mb-4">
                            <span className="inline-block px-2 py-1 rounded bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200">Em Cotação</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 leading-tight mb-1">{q.schoolName}</h3>
                        <p className="text-slate-500 text-sm flex items-center gap-1 mb-4"><MapPin size={14} /> {q.destination}</p>
                        
                        <div className="mt-auto space-y-3 pt-3 border-t border-slate-100">
                             <div className="flex justify-between text-sm">
                                 <span className="text-slate-500">Data Prevista:</span>
                                 <span className="font-medium text-slate-800">{formatDateDisplay(q.date)}</span>
                             </div>
                             {q.items && q.items.length > 0 && (
                                 <div className="bg-slate-50 p-3 rounded text-xs space-y-1.5 border border-slate-100">
                                     <p className="font-bold text-slate-500 uppercase tracking-wide mb-1">Prazos de Bloqueio:</p>
                                     {q.items.map((item, idx) => (
                                         <div key={idx} className="flex justify-between items-center text-slate-700">
                                             <span className="truncate pr-2">{item.description}</span>
                                             <span className="text-red-600 font-mono bg-red-50 px-1 rounded">{formatDateDisplay(item.deadline)}</span>
                                         </div>
                                     ))}
                                 </div>
                             )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}

      {currentView === 'notebook' && (
         <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Caderno de Anotações</h2>
               <button onClick={() => { setNewNote({}); setIsNoteFormOpen(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-sm"><Plus size={20} /> Nova Nota</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {notes.length === 0 ? <p className="text-slate-400 col-span-4 text-center py-10">O caderno está vazio.</p> : notes.map(note => (
                    <div key={note.id} className={`p-5 rounded-xl shadow-sm border relative group transition-all hover:-translate-y-1 hover:shadow-md flex flex-col h-64 ${note.isCompleted ? 'bg-slate-100 border-slate-200 opacity-60' : 'bg-white border-slate-200'}`}>
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={() => handleEditNote(note)} className="p-1 text-slate-500 hover:text-blue-600"><Edit2 size={14} /></button>
                             <button onClick={() => handleToggleNote(note.id)} className="p-1 text-slate-500 hover:text-green-600"><CheckCircle2 size={14} /></button>
                             <button onClick={(e) => handleDeleteNote(e, note.id)} className="p-1 text-slate-500 hover:text-red-600"><Trash2 size={14} /></button>
                        </div>
                        <h4 className={`font-bold text-lg text-slate-800 mb-2 ${note.isCompleted ? 'line-through' : ''}`}>{note.title}</h4>
                        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                            <p className="text-sm text-slate-700 whitespace-pre-wrap font-handwriting leading-relaxed font-medium opacity-90">{note.description}</p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-400 font-mono text-right">
                            {new Date(note.createdAt).toLocaleDateString('pt-BR')}
                        </div>
                    </div>
                ))}
            </div>
         </div>
      )}

      {currentView === 'messages' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h2 className="text-2xl font-bold text-slate-800">Mensagens Padrão (Scripts)</h2>
               <button onClick={() => { setNewMessage({}); setIsMessageFormOpen(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm"><Plus size={20} /> Nova Mensagem</button>
            </div>

            {/* Search Input */}
            <div className="relative">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={messageSearch}
                    onChange={(e) => setMessageSearch(e.target.value)}
                    placeholder="Buscar por palavra no título ou no texto da mensagem..."
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                />
                {messageSearch && (
                    <button
                        type="button"
                        onClick={() => setMessageSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                        title="Limpar busca"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(() => {
                    const filteredMessages = messages.filter(msg => {
                        if (!messageSearch.trim()) return true;
                        const term = normalizeText(messageSearch.trim());
                        return (
                            normalizeText(msg.title || '').includes(term) ||
                            normalizeText(msg.content || '').includes(term)
                        );
                    });
                    if (messages.length === 0) {
                        return <p className="text-slate-400 col-span-2 text-center py-10">Nenhum script salvo.</p>;
                    }
                    if (filteredMessages.length === 0) {
                        return <p className="text-slate-400 col-span-2 text-center py-10">Nenhuma mensagem encontrada para "{messageSearch}".</p>;
                    }
                    return filteredMessages.map(msg => (
                    <div key={msg.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><MessageSquare size={18} className="text-brand-500" />{msg.title}</h3>
                            <div className="flex gap-1">
                                <button onClick={() => handleEditMessage(msg)} className="p-1.5 text-slate-400 hover:text-blue-500"><Edit2 size={16} /></button>
                                <button onClick={(e) => handleDeleteMessage(e, msg.id)} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                            </div>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 whitespace-pre-wrap font-mono flex-1 border border-slate-100 mb-3 max-h-60 overflow-y-auto">
                            {msg.content}
                        </div>
                        <button onClick={() => handleCopyMessage(msg.id, msg.content)} className={`w-full py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors ${copiedMessageId === msg.id ? 'bg-green-100 text-green-700' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                            {copiedMessageId === msg.id ? <><CheckCircle2 size={16} /> Copiado!</> : <><Copy size={16} /> Copiar Texto</>}
                        </button>
                    </div>
                ));
                })()}
            </div>
          </div>
      )}

      {currentView === 'taskTemplates' && isAdmin && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <ListChecks size={24} className="text-brand-600" />
                  Tarefas Padrão (Novas Viagens)
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Cadastre, edite ou remova as tarefas criadas automaticamente para Pati, Giceli e Talita em cada <strong>Nova Venda</strong>.
                </p>
              </div>
              <div className="flex gap-2">
                {taskTemplates.length === 0 && !taskTemplatesError && (
                  <button
                    onClick={handleRestoreDefaultTemplates}
                    className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-sm"
                  >
                    <RotateCcw size={16} /> Importar Padrões
                  </button>
                )}
                <button
                  onClick={() => openTemplateForm()}
                  className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm whitespace-nowrap"
                >
                  <Plus size={20} /> Nova Tarefa Padrão
                </button>
              </div>
            </div>

            {taskTemplatesError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Atenção às regras do Firebase</p>
                  <p className="mt-1">{taskTemplatesError}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="Buscar tarefa padrão por título ou categoria..."
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                />
                {templateSearch && (
                  <button
                    type="button"
                    onClick={() => setTemplateSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    title="Limpar busca"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {(['Todas', 'Pati', 'Giceli', 'Talita'] as const).map(role => {
                  const count = role === 'Todas'
                    ? taskTemplates.length
                    : taskTemplates.filter(t => t.defaultAssignee === role).length;
                  return (
                    <button
                      key={role}
                      onClick={() => setTemplateAssigneeFilter(role)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        templateAssigneeFilter === role
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                      }`}
                    >
                      <span>{role}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        templateAssigneeFilter === role ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              {(() => {
                const filteredTemplates = [...taskTemplates]
                  .filter(tpl => {
                    if (templateAssigneeFilter !== 'Todas' && tpl.defaultAssignee !== templateAssigneeFilter) return false;
                    if (!templateSearch.trim()) return true;
                    const term = normalizeText(templateSearch.trim());
                    return (
                      normalizeText(tpl.title || '').includes(term) ||
                      normalizeText(tpl.category || '').includes(term) ||
                      normalizeText(tpl.defaultAssignee || '').includes(term)
                    );
                  })
                  .sort((a, b) => getTemplateSortWeight(a.daysBeforeTrip) - getTemplateSortWeight(b.daysBeforeTrip));

                if (taskTemplates.length === 0) {
                  return (
                    <div className="p-12 text-center text-slate-400">
                      <ListChecks size={40} className="mx-auto mb-3 opacity-30" />
                      <p className="font-medium text-slate-600">Nenhuma tarefa padrão cadastrada no banco ainda.</p>
                      <p className="text-xs mt-1">Clique em "Nova Tarefa Padrão" ou em "Importar Padrões".</p>
                    </div>
                  );
                }

                if (filteredTemplates.length === 0) {
                  return <p className="p-10 text-center text-slate-400">Nenhuma tarefa padrão encontrada para os filtros aplicados.</p>;
                }

                return (
                  <div className="divide-y divide-slate-100">
                    {filteredTemplates.map(tpl => {
                      const assigneeBadgeColor =
                        tpl.defaultAssignee === 'Pati'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : tpl.defaultAssignee === 'Giceli'
                          ? 'bg-sky-50 text-sky-700 border-sky-200'
                          : 'bg-purple-50 text-purple-700 border-purple-200';
                      return (
                        <div key={tpl.id || tpl.title} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${CATEGORY_COLORS[tpl.category] || 'bg-gray-100 text-gray-800'}`}>
                                {tpl.category}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${assigneeBadgeColor}`}>
                                {tpl.defaultAssignee}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium flex items-center gap-1">
                                <Clock size={11} className="text-slate-500" />
                                {formatTemplateSchedule(tpl.daysBeforeTrip)}
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-slate-800">{tpl.title}</h4>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => openTemplateForm(tpl)}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Editar tarefa padrão"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={(e) => handleDeleteTemplate(e, tpl.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Excluir tarefa padrão"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </div>
      )}

      {/* ... Expense Modal, Note Modal, Message Modal, Task Detail Modal, Trip Modals (All reused) ... */}
      
      {/* NEW TASK MODAL */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-lg">{editingTaskId ? 'Editar Tarefa' : 'Nova Tarefa'}</h3>
                  {editingTaskTripId && editingTaskTripId !== 'general' && (
                    <p className="text-xs text-brand-600 font-medium flex items-center gap-1">
                      <MapPin size={10} /> {trips.find(t => t.id === editingTaskTripId)?.schoolName || 'Viagem Selecionada'}
                    </p>
                  )}
                </div>
                <button onClick={() => setIsTaskModalOpen(false)}><XCircle className="text-slate-400" /></button>
              </div>
              <form onSubmit={handleSaveTask} className="space-y-3">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Título</label><input required className="w-full border p-2 rounded" value={newStandaloneTask.title} onChange={e => setNewStandaloneTask({...newStandaloneTask, title: e.target.value})} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Vencimento</label><input required className="w-full border p-2 rounded" placeholder="DD/MM/AAAA" value={newStandaloneTask.date} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v.length>8) v=v.substring(0,8); if(v.length>=5) v=`${v.substring(0,2)}/${v.substring(2,4)}/${v.substring(4)}`; else if(v.length>=3) v=`${v.substring(0,2)}/${v.substring(2)}`; setNewStandaloneTask({...newStandaloneTask, date: v}); }} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Responsável</label><select className="w-full border p-2 rounded" value={newStandaloneTask.assignee} onChange={e => setNewStandaloneTask({...newStandaloneTask, assignee: e.target.value})}><option value="Pati">Pati</option><option value="Giceli">Giceli</option><option value="Talita">Talita</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label><select className="w-full border p-2 rounded" value={newStandaloneTask.category} onChange={e => setNewStandaloneTask({...newStandaloneTask, category: e.target.value})}><option value="Administrativo">Administrativo</option><option value="Financeiro">Financeiro</option><option value="Comercial">Comercial</option><option value="Operacional">Operacional</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Descrição (Opcional)</label><textarea className="w-full border p-2 rounded h-20" value={newStandaloneTask.description || ''} onChange={e => setNewStandaloneTask({...newStandaloneTask, description: e.target.value})} /></div>
                  <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-2 rounded font-bold">Salvar</button>
              </form>
           </div>
        </div>
      )}

      {isExpenseFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">Nova Despesa</h3><button onClick={() => setIsExpenseFormOpen(false)}><XCircle className="text-slate-400" /></button></div>
              <form onSubmit={handleSaveExpense} className="space-y-3">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label><input required className="w-full border p-2 rounded" value={newExpense.description || ''} onChange={e => setNewExpense({...newExpense, description: e.target.value})} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label><input required className="w-full border p-2 rounded" value={expenseAmountInput} onChange={e => setExpenseAmountInput(e.target.value)} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Vencimento</label><input required className="w-full border p-2 rounded" placeholder="DD/MM/AAAA" value={expenseDateInput} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v.length>8) v=v.substring(0,8); if(v.length>=5) v=`${v.substring(0,2)}/${v.substring(2,4)}/${v.substring(4)}`; else if(v.length>=3) v=`${v.substring(0,2)}/${v.substring(2)}`; setExpenseDateInput(v); }} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label><select className="w-full border p-2 rounded" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value as any})}><option value="Fixa">Fixa</option><option value="Administrativa">Administrativa</option><option value="Avulsa">Avulsa</option></select></div>
                  <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-2 rounded font-bold">Salvar</button>
              </form>
           </div>
        </div>
      )}

      {isNoteFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">Nova Anotação</h3><button onClick={() => setIsNoteFormOpen(false)}><XCircle className="text-slate-400" /></button></div>
              <form onSubmit={handleSaveNote} className="space-y-3">
                  <input required className="w-full bg-slate-50 border p-3 rounded font-bold" placeholder="Título" value={newNote.title || ''} onChange={e => setNewNote({...newNote, title: e.target.value})} />
                  <textarea className="w-full bg-slate-50 border p-3 rounded h-32" placeholder="Escreva aqui..." value={newNote.description || ''} onChange={e => setNewNote({...newNote, description: e.target.value})} />
                  <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-lg font-bold shadow-sm">Salvar Nota</button>
              </form>
           </div>
        </div>
      )}

      {isMessageFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">Novo Script</h3><button onClick={() => setIsMessageFormOpen(false)}><XCircle className="text-slate-400" /></button></div>
              <form onSubmit={handleSaveMessage} className="space-y-4">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Título</label><input required className="w-full border p-2 rounded" value={newMessage.title || ''} onChange={e => setNewMessage({...newMessage, title: e.target.value})} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Conteúdo</label><textarea required className="w-full border p-2 rounded h-40" value={newMessage.content || ''} onChange={e => setNewMessage({...newMessage, content: e.target.value})} /></div>
                  <button type="submit" className="w-full bg-brand-600 text-white p-3 rounded font-bold">Salvar</button>
              </form>
           </div>
        </div>
      )}

      {/* EDIT TRIP MODAL (CLOSING & PROFIT) */}
      {editingTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Gerenciar Viagem</h3>
                <button onClick={() => setEditingTrip(null)}><XCircle className="text-slate-400"/></button>
             </div>
             <form onSubmit={handleUpdateTrip} className="space-y-6">
                
                <div className="space-y-4">
                    <h4 className="font-bold text-sm text-slate-500 uppercase border-b pb-1">Dados Básicos</h4>
                    <div><label className="block text-sm font-medium mb-1">Escola</label><input className="w-full border p-2 rounded" value={editTripForm.schoolName} onChange={e => setEditTripForm({...editTripForm, schoolName: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium mb-1">Destino</label><input className="w-full border p-2 rounded" value={editTripForm.destination} onChange={e => setEditTripForm({...editTripForm, destination: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium mb-1">Data</label><input className="w-full border p-2 rounded" value={editTripForm.date} onChange={e => {
                                let v = e.target.value.replace(/\D/g, '');
                                if(v.length > 8) v = v.substring(0, 8);
                                if(v.length >= 5) v = `${v.substring(0,2)}/${v.substring(2,4)}/${v.substring(4)}`;
                                else if(v.length >= 3) v = `${v.substring(0,2)}/${v.substring(2)}`;
                                setEditTripForm({...editTripForm, date: v});
                            }} /></div>
                    </div>
                    <div><label className="block text-sm font-medium mb-1">Alunos</label><input className="w-full border p-2 rounded" type="number" value={editTripForm.studentCount} onChange={e => setEditTripForm({...editTripForm, studentCount: e.target.value})} /></div>
                </div>

                <div className="bg-green-50 p-4 rounded-xl border border-green-200 space-y-4">
                    <h4 className="font-bold text-sm text-green-800 uppercase border-b border-green-200 pb-1 flex items-center gap-2"><Wallet size={16}/> Fechamento Financeiro</h4>
                    
                    <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          id="isClosed" 
                          className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500"
                          checked={editingTrip.isClosed || false}
                          onChange={e => setEditingTrip({...editingTrip, isClosed: e.target.checked})}
                        />
                        <label htmlFor="isClosed" className="font-bold text-slate-800">Marcar Viagem como Realizada/Fechada</label>
                    </div>
                    
                    {editingTrip.isClosed && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                           <label className="block text-sm font-bold text-green-900 mb-1">Lucro Líquido Realizado (R$)</label>
                           <input 
                             type="number" 
                             step="0.01" 
                             className="w-full border-2 border-green-300 p-3 rounded-lg text-lg font-bold text-green-800 focus:outline-none focus:border-green-500"
                             value={editingTrip.netProfit || ''}
                             onChange={e => setEditingTrip({...editingTrip, netProfit: parseFloat(e.target.value) || 0})}
                             placeholder="0.00"
                           />
                           <p className="text-xs text-green-700 mt-2">
                             * Este valor será somado ao painel "Financeiro Geral" quando a viagem estiver marcada como fechada.
                           </p>
                        </div>
                    )}
                </div>

                <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-3 rounded font-bold">Salvar Alterações</button>
             </form>
          </div>
        </div>
      )}
      
      {/* Task Detail Modal */}
      {viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${CATEGORY_COLORS[viewingTask.category] || 'bg-gray-100 text-gray-800'}`}>{viewingTask.category}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${(viewingTask.assignee === ('Socia' as any) ? 'Giceli' : viewingTask.assignee) === 'Pati' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : (viewingTask.assignee === ('Socia' as any) ? 'Giceli' : viewingTask.assignee) === 'Giceli' ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-purple-50 text-purple-700 border-purple-200'}`}>{viewingTask.assignee === ('Socia' as any) ? 'Giceli' : viewingTask.assignee}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mt-2 leading-tight">{viewingTask.title}</h3>
                    </div>
                    <button onClick={() => setViewingTask(null)} className="text-slate-400 hover:text-slate-600 p-1"><XCircle size={24} /></button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100"><label className="text-xs font-bold text-slate-400 uppercase block mb-1">Viagem</label><p className="text-sm font-medium text-slate-800">{viewingTask.schoolName}</p></div>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100"><label className="text-xs font-bold text-slate-400 uppercase block mb-1">Vencimento</label><p className="text-sm font-medium text-slate-800">{formatDateDisplay(viewingTask.dueDate)}</p></div>
                    </div>
                    <div className="bg-slate-50 rounded-lg border border-slate-200 p-4"><label className="text-xs font-bold text-slate-500 uppercase block mb-2">Detalhes</label><div className="text-sm text-slate-700 font-mono whitespace-pre-wrap">{viewingTask.description || "Nenhuma descrição."}</div></div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center gap-3">
                    <button onClick={async (e) => { e.preventDefault(); await storageService.deleteTask(viewingTask.id); setViewingTask(null); }} className="px-4 py-2 rounded-lg font-bold text-red-500 hover:bg-red-50"><Trash2 size={18} /></button>
                    <button onClick={async () => { await storageService.toggleTaskCompletion(viewingTask); setViewingTask(prev => prev ? {...prev, isCompleted: !prev.isCompleted} : null); }} className={`flex-1 px-6 py-2 rounded-lg font-bold text-white shadow-sm transition-all ${viewingTask.isCompleted ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-600 hover:bg-green-700'}`}>{viewingTask.isCompleted ? 'Reabrir' : 'Concluir'}</button>
                </div>
            </div>
        </div>
      )}

      {/* SUPPLIER MODAL */}
      {isSupplierFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
               <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">Fornecedor</h3><button onClick={() => setIsSupplierFormOpen(false)}><XCircle className="text-slate-400"/></button></div>
               <form onSubmit={handleSaveSupplier} className="space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Nome da Empresa / Pessoa</label><input required className="w-full border p-2 rounded" value={editingSupplier?.name || ''} onChange={e => setEditingSupplier({...editingSupplier, name: e.target.value})} /></div>
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label><select required className="w-full border p-2 rounded" value={editingSupplier?.category || ''} onChange={e => setEditingSupplier({...editingSupplier, category: e.target.value})}><option value="">Selecione...</option>{SUPPLIER_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label><input type="email" className="w-full border p-2 rounded" value={editingSupplier?.email || ''} onChange={e => setEditingSupplier({...editingSupplier, email: e.target.value})} /></div>
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Telefone / Whats</label><input className="w-full border p-2 rounded" value={editingSupplier?.phone || ''} onChange={e => setEditingSupplier({...editingSupplier, phone: e.target.value})} /></div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Endereço</label><input className="w-full border p-2 rounded" value={editingSupplier?.address || ''} onChange={e => setEditingSupplier({...editingSupplier, address: e.target.value})} /></div>
                       <div><label className="block text-sm font-medium text-slate-700 mb-1">Cidade/Local</label><input className="w-full border p-2 rounded" value={editingSupplier?.city || ''} onChange={e => setEditingSupplier({...editingSupplier, city: e.target.value})} /></div>
                   </div>

                   <div><label className="block text-sm font-medium text-slate-700 mb-1">Chave PIX</label><input className="w-full border p-2 rounded font-mono" value={editingSupplier?.pixKey || ''} onChange={e => setEditingSupplier({...editingSupplier, pixKey: e.target.value})} placeholder="CPF, CNPJ, Email ou Aleatória" /></div>
                   <div><label className="block text-sm font-medium text-slate-700 mb-1">Dados Bancários (Ag/Conta)</label><input className="w-full border p-2 rounded" value={editingSupplier?.bankDetails || ''} onChange={e => setEditingSupplier({...editingSupplier, bankDetails: e.target.value})} /></div>
                   <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-3 rounded font-bold">Salvar Fornecedor</button>
               </form>
           </div>
        </div>
      )}

      {/* QUOTE MODAL */}
      {isQuoteFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">{editingQuote ? 'Editar Pré-Reserva' : 'Nova Pré-Reserva'}</h3><button onClick={() => setIsQuoteFormOpen(false)}><XCircle className="text-slate-400" /></button></div>
              <form onSubmit={handleSaveQuote} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Escola</label><input required className="w-full border p-2 rounded" value={newQuote.schoolName || ''} onChange={e => setNewQuote({...newQuote, schoolName: e.target.value})} /></div>
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Destino</label><input className="w-full border p-2 rounded" value={newQuote.destination || ''} onChange={e => setNewQuote({...newQuote, destination: e.target.value})} /></div>
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Data Prevista</label><input required className="w-full border p-2 rounded" placeholder="DD/MM/AAAA" value={newQuote.date || ''} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v.length>8) v=v.substring(0,8); if(v.length>=5) v=`${v.substring(0,2)}/${v.substring(2,4)}/${v.substring(4)}`; else if(v.length>=3) v=`${v.substring(0,2)}/${v.substring(2)}`; setNewQuote({...newQuote, date: v}); }} /></div>
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Qtd Alunos</label><input type="number" className="w-full border p-2 rounded" value={newQuote.studentCount || ''} onChange={e => setNewQuote({...newQuote, studentCount: parseInt(e.target.value) || 0})} /></div>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Anotações</label><textarea className="w-full border p-2 rounded h-20" value={newQuote.notes || ''} onChange={e => setNewQuote({...newQuote, notes: e.target.value})} /></div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                      <h4 className="font-bold text-sm text-slate-700 mb-3 flex items-center gap-2"><Clock size={16} /> Prazos de Bloqueio (Opcional)</h4>
                      <div className="flex gap-2 mb-3">
                          <input className="flex-1 border p-2 rounded text-sm" placeholder="O que vence? (Ex: Bloqueio Hotel)" value={newItemDesc} onChange={e => setNewItemDesc(e.target.value)} />
                          <input className="w-32 border p-2 rounded text-sm" placeholder="Data Limite" value={newItemDate} onChange={e => { let v = e.target.value.replace(/\D/g, ''); if(v.length>8) v=v.substring(0,8); if(v.length>=5) v=`${v.substring(0,2)}/${v.substring(2,4)}/${v.substring(4)}`; else if(v.length>=3) v=`${v.substring(0,2)}/${v.substring(2)}`; setNewItemDate(v); }} />
                          <button type="button" onClick={handleAddQuoteItem} className="bg-slate-200 hover:bg-slate-300 text-slate-700 p-2 rounded"><Plus size={18} /></button>
                      </div>
                      <div className="space-y-2">
                          {newQuoteItems.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center bg-white p-2 rounded border border-slate-100 text-sm">
                                  <span>{item.description}</span>
                                  <div className="flex items-center gap-3">
                                      <span className="text-red-500 font-mono">{formatDateDisplay(item.deadline)}</span>
                                      <button type="button" onClick={() => handleRemoveQuoteItem(idx)} className="text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
                  <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white p-3 rounded font-bold">Salvar Pré-Reserva</button>
              </form>
           </div>
        </div>
      )}

      {/* TRIP TASKS LIST MODAL */}
      {viewingTripTasks && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 bg-brand-50 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-brand-800 leading-tight">
                  Tarefas: {viewingTripTasks.schoolName}
                </h3>
                <p className="text-xs text-brand-600 font-medium">{viewingTripTasks.destination} - {formatDateDisplay(viewingTripTasks.date)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    setEditingTaskId(null);
                    setEditingTaskTripId(viewingTripTasks.id);
                    setNewStandaloneTask({ title: '', date: '', assignee: user?.role || 'Pati', category: 'Operacional', description: '' });
                    setIsTaskModalOpen(true);
                  }}
                  className="bg-brand-600 hover:bg-brand-700 text-white p-2 rounded-lg shadow-sm flex items-center gap-1 text-sm font-bold"
                >
                  <Plus size={18} /> <span className="hidden sm:inline">Nova Tarefa</span>
                </button>
                <button 
                  onClick={() => setViewingTripTasks(null)} 
                  className="text-brand-600 hover:text-brand-800 p-1 bg-white rounded-full shadow-sm"
                >
                  <XCircle size={24} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-slate-50">
              {tasks.filter(t => t.tripId === viewingTripTasks.id).length === 0 ? (
                <div className="p-20 text-center text-slate-400">
                  <ClipboardList size={48} className="mx-auto mb-4 opacity-20" />
                  <p>Nenhuma tarefa cadastrada para esta viagem.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 pb-20">
                  {tasks
                    .filter(t => t.tripId === viewingTripTasks.id)
                    .sort((a,b) => {
                      if(a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
                      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
                    })
                    .map(task => {
                      // Adapt schema for renderTask (TripTasksModal version can be more specific or reuse renderTask with fake augmented data)
                      const taskWithTrip: TaskWithTrip = {
                        ...task,
                        schoolName: viewingTripTasks.schoolName,
                        destination: viewingTripTasks.destination,
                        tripDate: viewingTripTasks.date
                      };
                      return renderTask(taskWithTrip);
                    })
                  }
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-100 bg-white flex justify-between items-center">
              <div className="text-xs text-slate-500">
                Total: {tasks.filter(t => t.tripId === viewingTripTasks.id).length} tarefas | 
                Concluídas: {tasks.filter(t => t.tripId === viewingTripTasks.id && t.isCompleted).length}
              </div>
              <button 
                onClick={() => setViewingTripTasks(null)} 
                className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TASK TEMPLATE MODAL */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800">
                {editingTemplate ? 'Editar Tarefa Padrão' : 'Nova Tarefa Padrão'}
              </h3>
              <button onClick={() => setIsTemplateModalOpen(false)}>
                <XCircle className="text-slate-400 hover:text-slate-600" />
              </button>
            </div>
            <form onSubmit={handleSaveTemplate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Título da Tarefa</label>
                <input
                  required
                  type="text"
                  value={templateForm.title}
                  onChange={e => setTemplateForm({ ...templateForm, title: e.target.value })}
                  placeholder="Ex: Solicitar lista professores"
                  className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Profissional</label>
                  <select
                    className="w-full border border-slate-300 p-2.5 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                    value={templateForm.defaultAssignee}
                    onChange={e => setTemplateForm({ ...templateForm, defaultAssignee: e.target.value as UserRole })}
                  >
                    <option value="Pati">Pati</option>
                    <option value="Giceli">Giceli</option>
                    <option value="Talita">Talita</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                  <select
                    className="w-full border border-slate-300 p-2.5 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                    value={templateForm.category}
                    onChange={e => setTemplateForm({ ...templateForm, category: e.target.value as TaskCategory })}
                  >
                    {ALL_TASK_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prazo de Realização</label>
                <select
                  className="w-full border border-slate-300 p-2.5 rounded-lg bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                  value={templateForm.timingMode}
                  onChange={e => setTemplateForm({ ...templateForm, timingMode: e.target.value as any })}
                >
                  <option value="before">Dias ANTES da viagem</option>
                  <option value="trip_day">No DIA da viagem</option>
                  <option value="after">Dias APÓS a viagem</option>
                  <option value="sale_day">No dia da venda (Imediato)</option>
                  <option value="sale_next_day">1 dia após a venda</option>
                </select>
              </div>

              {(templateForm.timingMode === 'before' || templateForm.timingMode === 'after') && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {templateForm.timingMode === 'before' ? 'Quantos dias antes da viagem?' : 'Quantos dias após a viagem?'}
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={templateForm.daysCount}
                    onChange={e => setTemplateForm({ ...templateForm, daysCount: e.target.value })}
                    className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingTemplate}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white p-3 rounded-lg font-bold transition-colors"
              >
                {isSavingTemplate ? 'Salvando...' : editingTemplate ? 'Salvar Alterações' : 'Cadastrar Tarefa Padrão'}
              </button>
            </form>
          </div>
        </div>
      )}

      <NewTripModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTrip}
        suppliers={suppliers}
        taskTemplates={taskTemplates.length > 0 ? taskTemplates : TASK_TEMPLATES}
      />
      
    </Layout>
  );
}