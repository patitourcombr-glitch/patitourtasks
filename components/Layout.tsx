import React from 'react';
import { LogOut, Map, ListTodo, PlusCircle, Bus, ClipboardList, Paperclip, Users, StickyNote, Wallet, FileText, MessageSquare, ListChecks } from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  onLogout: () => void;
  currentView: string;
  onChangeView: (view: any) => void;
  onNewTrip: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout,
  currentView,
  onChangeView,
  onNewTrip
}) => {
  const getIcon = (role: string) => {
    switch(role) {
      case 'Pati': return <Bus size={16} />;
      case 'Giceli': return <ClipboardList size={16} />;
      case 'Talita': return <Paperclip size={16} />;
      default: return <Bus size={16} />;
    }
  };

  // Definição de Permissões:
  // Talita: Vê APENAS Dashboard (Minhas Tarefas).
  // Outros (Pati/Giceli): Veem tudo.
  const isAdminUser = currentUser.role !== 'Talita';

  const NavButton = ({ view, icon: Icon, label }: { view: string, icon: any, label: string }) => (
    <button 
      onClick={() => onChangeView(view)}
      className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${currentView === view ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  // Helper para botão mobile
  const MobileNavButton = ({ view, icon: Icon, label }: { view: string, icon: any, label: string }) => (
    <button 
      onClick={() => onChangeView(view)} 
      className={`flex flex-col items-center p-2 min-w-[64px] flex-shrink-0 transition-colors ${currentView === view ? 'text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
    >
      <Icon size={20} />
      <span className="text-[10px] mt-1 font-medium truncate w-full text-center">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex bg-white border-r border-slate-200 w-64 flex-shrink-0 sticky top-0 z-20 h-screen flex-col overflow-y-auto">
        <div className="p-4 flex-1">
          <div className="flex items-center space-x-2 mb-8">
            <div className="bg-brand-600 text-white p-2 rounded-lg">
              <Map size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-lg leading-tight">Patitour</h1>
              <p className="text-xs text-slate-500 font-medium">Turismo Pedagógico</p>
            </div>
          </div>

          <nav className="flex flex-col space-y-1 w-full">
            <NavButton view="dashboard" icon={ListTodo} label="Minhas Tarefas" />
            
            {/* Menu completo apenas para Admin (Pati/Gi) */}
            {isAdminUser && (
              <>
                <NavButton view="trips" icon={Map} label="Excursões" />
                <NavButton view="quotes" icon={FileText} label="Pré-Reservas" />
                <NavButton view="finance" icon={Wallet} label="Financeiro Geral" />
                <NavButton view="suppliers" icon={Users} label="Fornecedores" />
                <NavButton view="notebook" icon={StickyNote} label="Caderno" />
                <NavButton view="messages" icon={MessageSquare} label="Msgs Padrão" />
                <NavButton view="taskTemplates" icon={ListChecks} label="Tarefas Padrão" />
                
                <div className="pt-4 mt-4 border-t border-slate-100">
                    <button 
                    onClick={onNewTrip}
                    className="w-full flex items-center justify-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
                  >
                    <PlusCircle size={18} />
                    <span>Nova Venda</span>
                  </button>
                </div>
              </>
            )}
          </nav>
        </div>

        {/* User Profile Desktop */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center">
             <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center mr-3 shadow-sm">
                {getIcon(currentUser.role)}
             </div>
             <div className="flex-1 min-w-0">
               <p className="text-sm font-medium text-slate-900 truncate">{currentUser.name}</p>
               <p className="text-xs text-slate-500 truncate">{currentUser.label}</p>
             </div>
             <button onClick={onLogout} className="p-2 text-slate-400 hover:text-slate-600" title="Sair">
               <LogOut size={18} />
             </button>
          </div>
        </div>
      </aside>

      {/* Header Mobile (Top Bar) */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-30 flex justify-between items-center shadow-sm">
         <div className="flex items-center space-x-2">
            <div className="bg-brand-600 text-white p-1.5 rounded-lg">
              <Map size={20} />
            </div>
            <h1 className="font-bold text-slate-800 leading-tight">Patitour Turismo</h1>
         </div>
         <button onClick={onLogout} className="text-slate-400 hover:text-slate-600 p-1">
            <LogOut size={20} />
         </button>
      </div>
      
      {/* Mobile Navigation Bar (Bottom - Scrollable) */}
      <div className="md:hidden flex items-center gap-2 px-2 py-2 border-t border-slate-200 bg-white fixed bottom-0 left-0 right-0 z-50 pb-safe overflow-x-auto no-scrollbar shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] justify-around">
          <MobileNavButton view="dashboard" icon={ListTodo} label="Tarefas" />
          
          {isAdminUser && (
            <>
              <MobileNavButton view="trips" icon={Map} label="Viagens" />
              <MobileNavButton view="finance" icon={Wallet} label="Financeiro" />
              
              {/* Botão de Nova Venda Central (Apenas Admin) */}
              <button onClick={onNewTrip} className="flex-shrink-0 mx-1">
                <div className="bg-brand-600 text-white p-3 rounded-full shadow-lg active:scale-95 transition-transform">
                  <PlusCircle size={24} />
                </div>
              </button>

              <MobileNavButton view="suppliers" icon={Users} label="Fornec." />
              <MobileNavButton view="notebook" icon={StickyNote} label="Notas" />
              <MobileNavButton view="taskTemplates" icon={ListChecks} label="Padrões" />
            </>
          )}
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-130px)] md:h-screen p-4 md:p-8 pb-24 md:pb-8 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};