
import React from 'react';
import { Car, LayoutDashboard, PlusCircle, Store, Users, ScanLine, Smartphone } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: 'dashboard' | 'new_request' | 'supplier_board' | 'suppliers_list';
  onChangeView: (view: 'dashboard' | 'new_request' | 'supplier_board' | 'suppliers_list') => void;
  isClientMode?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onChangeView, isClientMode }) => {
  // If in Client Mode, we often want to hide the sidebar completely or show a minimal version.
  // But for now, let's keep the structure consistent, maybe hide sidebar on mobile automatically.
  
  const copyClientLink = () => {
      const url = `${window.location.origin}${window.location.pathname}?app=client`;
      navigator.clipboard.writeText(url);
      alert('הלינק לאפליקציית הלקוח הועתק! שלח אותו ללקוחות שלך:\n' + url);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Hide if in Client Mode and on mobile, or generally if it's strictly client flow we might not even render Layout the same way */}
      {!isClientMode && (
      <aside className="bg-white border-l border-slate-200 text-slate-800 w-full md:w-64 flex-shrink-0 flex flex-col shadow-sm z-30">
        <div 
            className="p-6 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors"
            onClick={() => onChangeView('dashboard')}
            title="חזרה ללוח הראשי"
        >
          <div className="flex items-center gap-2 mb-1">
             <ScanLine className="text-slate-800 w-6 h-6" />
             <h1 className="text-xl font-bold tracking-tight text-slate-900">PartScanner</h1>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-tight">השוואת חלפים מהארץ והעולם</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase mb-2 mr-2">ניהול רכש</div>
          <button
            onClick={() => onChangeView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
              activeView === 'dashboard' 
                ? 'bg-slate-100 text-slate-900 font-bold' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={20} className={activeView === 'dashboard' ? 'text-slate-900' : 'text-slate-400'} />
            <span>לוח מנהל</span>
          </button>

          <button
            onClick={() => onChangeView('new_request')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
              activeView === 'new_request' 
                ? 'bg-slate-100 text-slate-900 font-bold' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <PlusCircle size={20} className={activeView === 'new_request' ? 'text-slate-900' : 'text-slate-400'} />
            <span>בקשה חדשה</span>
          </button>

          <button
            onClick={() => onChangeView('suppliers_list')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
              activeView === 'suppliers_list' 
                ? 'bg-slate-100 text-slate-900 font-bold' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users size={20} className={activeView === 'suppliers_list' ? 'text-slate-900' : 'text-slate-400'} />
            <span>ניהול ספקים</span>
          </button>

          <div className="mt-8 text-xs font-bold text-slate-400 uppercase mb-2 mr-2">אזור ספקים</div>
          <button
            onClick={() => onChangeView('supplier_board')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium border ${
              activeView === 'supplier_board' 
                ? 'bg-white border-slate-300 text-slate-900 shadow-sm' 
                : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Store size={20} className={activeView === 'supplier_board' ? 'text-slate-900' : 'text-slate-400'} />
            <span>לוח בקשות (ספקים)</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-3">
             <button 
                onClick={copyClientLink}
                className="w-full py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-orange-100 transition-colors"
             >
                 <Smartphone size={14} />
                 העתק לינק לאפליקציית לקוח
             </button>
             <div className="text-xs text-slate-400 text-center">PartScanner v3.0</div>
        </div>
      </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
