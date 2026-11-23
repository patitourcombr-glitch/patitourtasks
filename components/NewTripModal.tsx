import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, GraduationCap, Users, CheckCircle2, ArrowRight, Wallet, Plus, Trash2 } from 'lucide-react';
import { TASK_TEMPLATES } from '../constants';
import { Trip, Task, Supplier, TripSupplier, TaskTemplate } from '../types';

const generateIdModal = () => Math.random().toString(36).substring(2, 9);

interface NewTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (trip: Trip, tasks: Task[]) => void;
  suppliers: Supplier[];
  taskTemplates?: TaskTemplate[];
}

interface GeneratedTask extends Partial<Task> {
  selected: boolean;
  daysOffset: number;
}

export const NewTripModal: React.FC<NewTripModalProps> = ({ isOpen, onClose, onSave, suppliers, taskTemplates }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    schoolName: '',
    destination: '',
    date: '', 
    studentCount: 0,
  });

  const [selectedSuppliers, setSelectedSuppliers] = useState<TripSupplier[]>([]);
  const [generatedTasks, setGeneratedTasks] = useState<GeneratedTask[]>([]);

  const [currentSupplierId, setCurrentSupplierId] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setFormData({ schoolName: '', destination: '', date: '', studentCount: 0 });
      setGeneratedTasks([]);
      setSelectedSuppliers([]);
      setCurrentSupplierId('');
      setCurrentAmount('');
    }
  }, [isOpen]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 8) value = value.substring(0, 8);
    
    if (value.length >= 5) {
      value = `${value.substring(0, 2)}/${value.substring(2, 4)}/${value.substring(4)}`;
    } else if (value.length >= 3) {
      value = `${value.substring(0, 2)}/${value.substring(2)}`;
    }
    
    setFormData({...formData, date: value});
  };

  const parseDateToISO = (dateStr: string): string | null => {
    const parts = dateStr.split('/');
    if (parts.length !== 3) return null;
    const [day, month, year] = parts;
    if (year.length !== 4) return null;
    return `${year}-${month}-${day}`;
  };

  const getBrazilDateObj = () => {
    const now = new Date();
    const brazilString = now.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
    const [day, month, year] = brazilString.split('/');
    return new Date(Number(year), Number(month) - 1, Number(day));
  };

  const getBrazilTodayISO = () => {
    const d = getBrazilDateObj();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const addDaysToISO = (isoDate: string, days: number) => {
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const calculateDueDate = (tripIsoDate: string, daysBefore: number) => {
    if (daysBefore === 9999) return getBrazilTodayISO();
    if (daysBefore === 9998) return addDaysToISO(getBrazilTodayISO(), 1);
    return addDaysToISO(tripIsoDate, -daysBefore);
  };

  const handleAddSupplier = () => {
    if (!currentSupplierId || !currentAmount) return;
    const supplier = suppliers.find(s => s.id === currentSupplierId);
    if (!supplier) return;

    const newTripSupplier: TripSupplier = {
      supplierId: supplier.id,
      supplierName: supplier.name,
      agreedAmount: parseFloat(currentAmount.replace(',', '.'))
    };

    setSelectedSuppliers([...selectedSuppliers, newTripSupplier]);
    setCurrentSupplierId('');
    setCurrentAmount('');
  };

  const handleRemoveSupplier = (index: number) => {
    const newSucc = [...selectedSuppliers];
    newSucc.splice(index, 1);
    setSelectedSuppliers(newSucc);
  };

  const handleGoToTasks = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!formData.schoolName || !formData.date || !formData.destination) {
        alert("Preencha todos os campos obrigatórios.");
        return;
    }
    
    const isoDate = parseDateToISO(formData.date);
    if (!isoDate) {
      alert("Por favor, insira uma data válida no formato DD/MM/AAAA.");
      return;
    }
    
    setStep(2);
  };

  const handleGenerateTasks = () => {
    const isoDate = parseDateToISO(formData.date)!;

    let finalSuppliers = [...selectedSuppliers];
    if (currentSupplierId && currentAmount) {
        const supplier = suppliers.find(s => s.id === currentSupplierId);
        if (supplier) {
             const newTripSupplier: TripSupplier = {
                supplierId: supplier.id,
                supplierName: supplier.name,
                agreedAmount: parseFloat(currentAmount.replace(',', '.'))
             };
             finalSuppliers.push(newTripSupplier);
             setSelectedSuppliers(finalSuppliers);
             setCurrentSupplierId('');
             setCurrentAmount('');
        }
    }

    const activeTemplates = taskTemplates && taskTemplates.length > 0 ? taskTemplates : TASK_TEMPLATES;
    const tasks: GeneratedTask[] = activeTemplates.map(template => ({
      id: generateIdModal(),
      title: template.title,
      description: '', // CORREÇÃO: Garante string vazia em vez de undefined
      tripId: 'temp',
      dueDate: calculateDueDate(isoDate, template.daysBeforeTrip),
      assignee: template.defaultAssignee,
      category: template.category,
      isCompleted: false,
      selected: true,
      daysOffset: template.daysBeforeTrip
    }));

    if (finalSuppliers.length > 0) {
      finalSuppliers.forEach(ts => {
        const fullSupplier = suppliers.find(s => s.id === ts.supplierId);
        const paymentInfo = fullSupplier 
          ? `${fullSupplier.pixKey ? `PIX: ${fullSupplier.pixKey}` : ''} ${fullSupplier.bankDetails ? `| Banco: ${fullSupplier.bankDetails}` : ''}`
          : 'Dados bancários não encontrados';

        // Lógica de datas baseada no pedido do usuário
        let daysBefore = 0; // Padrão: Dia da Viagem (Guias, Fornecedores Gerais)
        
        if (fullSupplier?.category === 'Transporte') {
            daysBefore = 5; // Ônibus: 5 dias antes
        } else if (fullSupplier?.category === 'Seguro viagem') {
            daysBefore = -7; // Seguro: 7 dias APÓS a viagem (Negativo = Depois, na função calculateDueDate)
        }

        tasks.push({
          id: generateIdModal(),
          title: `Pagar ${fullSupplier?.category || 'Fornecedor'}: ${ts.supplierName} (R$ ${ts.agreedAmount})`,
          description: paymentInfo,
          tripId: 'temp',
          dueDate: calculateDueDate(isoDate, daysBefore),
          assignee: 'Pati',
          category: 'Financeiro',
          isCompleted: false,
          selected: true,
          daysOffset: daysBefore
        });
      });
    }

    setGeneratedTasks(tasks.sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()));
    setStep(3);
  };

  const toggleTaskSelection = (index: number) => {
    const newTasks = [...generatedTasks];
    newTasks[index].selected = !newTasks[index].selected;
    setGeneratedTasks(newTasks);
  };

  const handleFinalSave = () => {
    const tripId = generateIdModal();
    const isoDate = parseDateToISO(formData.date);
    
    if (!isoDate) return;

    const newTrip: Trip = {
      id: tripId,
      schoolName: formData.schoolName,
      destination: formData.destination,
      date: isoDate,
      studentCount: formData.studentCount,
      suppliers: selectedSuppliers,
      createdAt: Date.now()
    };

    const finalTasks: Task[] = generatedTasks
      .filter(t => t.selected)
      .map(t => ({
        id: t.id!,
        tripId: tripId,
        title: t.title!,
        description: t.description || '', // CORREÇÃO FINAL: Garante que nunca envie undefined para o banco
        dueDate: t.dueDate!,
        isCompleted: false,
        assignee: t.assignee!,
        category: t.category!
      }));

    onSave(newTrip, finalTasks);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {step === 1 ? 'Nova Venda' : step === 2 ? 'Custos & Fornecedores' : 'Revisar Tarefas'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          
          {step === 1 && (
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Escola / Grupo</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    required
                    type="text" 
                    value={formData.schoolName}
                    onChange={e => setFormData({...formData, schoolName: e.target.value})}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                    placeholder="Ex: Colégio Mágico"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Destino</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                      required
                      type="text" 
                      value={formData.destination}
                      onChange={e => setFormData({...formData, destination: e.target.value})}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                      placeholder="Ex: Sítio do Carroção"
                    />
                  </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Data da Viagem</label>
                   <div className="relative">
                    <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                      required
                      type="text" 
                      value={formData.date}
                      onChange={handleDateChange}
                      maxLength={10}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                      placeholder="DD/MM/AAAA"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Qtd. Alunos (Estimada)</label>
                <div className="relative">
                  <Users className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="number" 
                    min="1"
                    value={formData.studentCount || ''}
                    onChange={e => setFormData({...formData, studentCount: parseInt(e.target.value) || 0})}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="0"
                  />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end">
                <button 
                  type="button" 
                  onClick={handleGoToTasks}
                  className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  <span>Próximo: Financeiro</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h3 className="font-medium text-slate-800 mb-3 flex items-center gap-2">
                  <Wallet size={18} className="text-brand-600" />
                  Adicionar Custos Previstos
                </h3>
                
                <div className="flex gap-3 mb-2">
                   <select 
                     value={currentSupplierId}
                     onChange={(e) => setCurrentSupplierId(e.target.value)}
                     className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                   >
                     <option value="">Selecione um fornecedor...</option>
                     {suppliers.map(s => (
                       <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
                     ))}
                   </select>
                   <input 
                      type="number" 
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      placeholder="Valor (R$)"
                      className="w-32 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                   />
                   <button 
                    type="button"
                    onClick={handleAddSupplier}
                    disabled={!currentSupplierId || !currentAmount}
                    className="bg-brand-600 text-white p-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     <Plus size={20} />
                   </button>
                </div>
                {suppliers.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">Nenhum fornecedor cadastrado. Cadastre no menu "Fornecedores" primeiro.</p>
                )}
              </div>

              {selectedSuppliers.length > 0 && (
                <div className="border rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-2">Fornecedor</th>
                        <th className="px-4 py-2 text-right">Valor</th>
                        <th className="px-4 py-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedSuppliers.map((s, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="px-4 py-2 font-medium">{s.supplierName}</td>
                          <td className="px-4 py-2 text-right">R$ {s.agreedAmount.toFixed(2)}</td>
                          <td className="px-4 py-2 text-center">
                            <button type="button" onClick={() => handleRemoveSupplier(idx)} className="text-red-400 hover:text-red-600 p-1 relative z-50 cursor-pointer">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold text-slate-800">
                       <tr>
                         <td className="px-4 py-2">Total Previsto</td>
                         <td className="px-4 py-2 text-right">
                           R$ {selectedSuppliers.reduce((acc, curr) => acc + curr.agreedAmount, 0).toFixed(2)}
                         </td>
                         <td></td>
                       </tr>
                    </tfoot>
                  </table>
                </div>
              )}

              <div className="pt-4 flex justify-between items-center border-t border-slate-100 mt-4">
                 <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-slate-500 hover:text-slate-700 font-medium text-sm"
                >
                  Voltar
                </button>
                <button 
                  type="button"
                  onClick={handleGenerateTasks}
                  className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  <span>Gerar Tarefas</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-100 mb-4">
                <strong>Revisão Final:</strong> Verifique as tarefas. Sincronização online ativa.
              </div>

              <div className="space-y-2">
                {generatedTasks.map((task, index) => {
                  const dateParts = task.dueDate ? task.dueDate.split('-') : [];
                  const displayDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : '';
                  
                  return (
                    <div 
                      key={index} 
                      onClick={() => toggleTaskSelection(index)}
                      className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all hover:bg-slate-50 ${task.selected ? 'border-brand-500 bg-brand-50/10 ring-1 ring-brand-500' : 'border-slate-200 opacity-60'}`}
                    >
                      <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors ${task.selected ? 'bg-brand-500 border-brand-500 text-white' : 'border-slate-300 bg-white'}`}>
                        {task.selected && <CheckCircle2 size={14} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className={`font-medium text-sm ${task.selected ? 'text-slate-900' : 'text-slate-500 line-through'}`}>{task.title}</h4>
                          <span className={`text-xs font-mono whitespace-nowrap ml-2 ${task.daysOffset >= 9998 ? 'text-brand-600 font-bold' : 'text-slate-500'}`}>
                            {displayDate}
                            {task.daysOffset >= 9998 && ' (Imediato)'}
                          </span>
                        </div>
                        {task.description && (
                          <div className="text-xs text-slate-500 mt-1 italic border-l-2 border-slate-300 pl-2">
                            {task.description}
                          </div>
                        )}
                        <div className="flex items-center mt-1 space-x-2 text-xs">
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">{task.assignee}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">{task.category}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex justify-between items-center border-t border-slate-100 mt-4">
                 <button 
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-slate-500 hover:text-slate-700 font-medium text-sm"
                >
                  Voltar
                </button>
                <button 
                  type="button"
                  onClick={handleFinalSave}
                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-sm shadow-green-200"
                >
                  <CheckCircle2 size={18} />
                  <span>Confirmar Venda</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};