
import React from 'react';
import { RequestItem, Quote } from '../types';
import { SupplierWizardForm } from './SupplierWizardForm';
import { Package, Clock, Car, ChevronLeft, Zap, Filter, TrendingUp, AlertCircle, DollarSign, BarChart3 } from 'lucide-react';

interface SupplierBoardProps {
  requests: RequestItem[];
  onSubmitQuote: (reqId: string, quote: Omit<Quote, 'id' | 'timestamp'>) => void;
}

export const SupplierBoard: React.FC<SupplierBoardProps> = ({ requests, onSubmitQuote }) => {
  const [activeReqForQuote, setActiveReqForQuote] = React.useState<RequestItem | null>(null);
  const [filter, setFilter] = React.useState<'all' | 'urgent' | 'japanese' | 'european'>('all');

  const openRequests = requests.filter(r => r.status !== 'completed');
  
  // Stats
  const totalValue = openRequests.length * 450; // Mock avg value
  const urgentCount = openRequests.filter(r => (new Date().getTime() - new Date(r.dateCreated).getTime()) < 1000 * 60 * 60 * 24).length;

  const filteredRequests = openRequests.filter(req => {
      if (filter === 'all') return true;
      if (filter === 'urgent') return (new Date().getTime() - new Date(req.dateCreated).getTime()) < 1000 * 60 * 60 * 24;
      // Mock filters for demo
      if (filter === 'japanese') return ['mazda', 'toyota', 'honda', 'nissan'].some(x => req.carModel.toLowerCase().includes(x));
      if (filter === 'european') return ['bmw', 'audi', 'mercedes', 'vw', 'volkswagen'].some(x => req.carModel.toLowerCase().includes(x));
      return true;
  });

  if (activeReqForQuote) {
    return (
      <SupplierWizardForm 
        requestId={activeReqForQuote.id}
        partName={activeReqForQuote.partName}
        carModel={activeReqForQuote.carModel}
        onSubmit={(quote) => {
            onSubmitQuote(activeReqForQuote.id, quote);
            setActiveReqForQuote(null);
        }}
        onCancel={() => setActiveReqForQuote(null)}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      
      {/* Header Banner - Clean White Theme (Reduced Blue) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
                <div className="flex items-center gap-2 text-slate-500 font-bold tracking-wider text-xs uppercase mb-2">
                    <TrendingUp size={14} />
                    Marketplace Live Feed
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">זירת המסחר לחלפים</h2>
                <p className="text-slate-500 text-sm max-w-lg">
                    יש לך {openRequests.length} בקשות פתוחות להגשת הצעת מחיר.
                </p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-4">
                <div className="bg-slate-50 border border-slate-100 px-5 py-3 rounded-xl">
                    <div className="text-xs text-slate-500 font-medium mb-1">שווי פוטנציאלי</div>
                    <div className="text-xl font-bold text-slate-800">₪{totalValue.toLocaleString()}</div>
                </div>
                <div className="bg-slate-50 border border-slate-100 px-5 py-3 rounded-xl">
                    <div className="text-xs text-slate-500 font-medium mb-1 flex items-center gap-1">
                        בקשות חמות <Zap size={10} className="text-orange-500" fill="currentColor"/>
                    </div>
                    <div className="text-xl font-bold text-slate-800">{urgentCount}</div>
                </div>
            </div>
         </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-slate-200 sticky top-0 bg-slate-50/95 backdrop-blur z-20 pt-2 px-1">
         <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors border ${
                filter === 'all' ? 'bg-slate-800 text-white border-slate-800 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
         >
            כל הבקשות ({openRequests.length})
         </button>
         <button 
            onClick={() => setFilter('urgent')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors flex items-center gap-1 border ${
                filter === 'urgent' ? 'bg-orange-500 text-white border-orange-500 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
         >
            <Zap size={14} fill="currentColor" />
            דחוף / חדש
         </button>
         <div className="w-px h-6 bg-slate-300 mx-1"></div>
         <button 
            onClick={() => setFilter('japanese')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors border ${
                filter === 'japanese' ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
         >
            רכבים יפניים
         </button>
         <button 
            onClick={() => setFilter('european')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors border ${
                filter === 'european' ? 'bg-slate-100 text-slate-900 border-slate-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
         >
            רכבים אירופאים
         </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredRequests.length === 0 ? (
           <div className="col-span-full flex flex-col items-center justify-center py-20 opacity-60 bg-white rounded-3xl border-2 border-dashed border-slate-200">
             <Package size={64} className="mb-4 text-slate-300"/>
             <p className="text-xl font-medium text-slate-500">לא נמצאו בקשות תואמות</p>
             <button onClick={() => setFilter('all')} className="text-slate-900 underline font-medium mt-2">נקה סינון</button>
           </div>
        ) : (
          filteredRequests.map(req => {
            const isNew = (new Date().getTime() - new Date(req.dateCreated).getTime()) < 1000 * 60 * 60 * 24; // 24 hours
            
            return (
            <div key={req.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col relative overflow-hidden">
               {/* Status Bar */}
               <div className="flex justify-between items-center p-4 border-b border-slate-50">
                  <div className="flex items-center gap-2">
                      {isNew && (
                        <div className="bg-red-50 text-red-600 px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 border border-red-100">
                            <Zap size={10} fill="currentColor" /> חם
                        </div>
                      )}
                      {!isNew && (
                         <div className="bg-slate-100 text-slate-500 px-2 py-1 rounded text-[10px] font-bold border border-slate-200">
                            רגיל
                        </div>
                      )}
                      <span className="text-[10px] text-slate-400 font-mono">#{req.id.slice(0,6)}</span>
                  </div>
                  <div className="flex items-center text-slate-400 text-xs gap-1 font-medium">
                     <Clock size={12} />
                     {new Date(req.dateCreated).toLocaleDateString('he-IL')}
                  </div>
               </div>

               {/* Main Content */}
               <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                        <div className="p-2 bg-slate-100 text-slate-600 rounded-lg group-hover:bg-slate-200 transition-colors">
                            <Car size={20} />
                        </div>
                        {req.quotes.length > 0 && (
                            <div className="flex -space-x-1 space-x-reverse">
                                {req.quotes.slice(0,3).map((_, i) => (
                                    <div key={i} className="w-5 h-5 rounded-full bg-green-100 border border-white flex items-center justify-center text-[8px] text-green-700">✓</div>
                                ))}
                                <span className="text-[10px] text-slate-400 mr-1 pt-1">
                                    {req.quotes.length} הצעות
                                </span>
                            </div>
                        )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 leading-snug mb-1 line-clamp-2" title={req.partName}>
                        {req.partName}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium mb-4">{req.carModel}</p>

                    <div className="mt-auto">
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-4 bg-slate-50 p-2 rounded">
                            <AlertCircle size={12} />
                            <span>נדרש משלוח או איסוף</span>
                        </div>
                        
                        <button 
                            onClick={() => setActiveReqForQuote(req)}
                            className="w-full py-3 bg-slate-900 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-sm"
                        >
                            <DollarSign size={16} />
                            תן הצעת מחיר
                        </button>
                    </div>
               </div>
            </div>
          )})
        )}
      </div>
    </div>
  );
};
