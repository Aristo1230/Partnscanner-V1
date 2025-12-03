
import React, { useState, useEffect } from 'react';
import { RequestItem, Quote, Supplier, ExternalPartItem } from '../types';
import { QuoteCard } from './QuoteCard';
import { AddQuoteForm } from './AddQuoteForm';
import { UnifiedComparison } from './UnifiedComparison';
import { searchGlobalParts } from '../services/globalSearchService';
import { analyzeQuotesWithGemini } from '../services/geminiService';
import { ArrowRight, MessageCircle, Mail, Facebook, Sparkles, Share2, Send, CheckCircle2, Eye, ExternalLink, RefreshCw, Copy, Link, Home, CreditCard } from 'lucide-react';

interface RequestDetailProps {
  request: RequestItem;
  suppliers: Supplier[];
  userCity?: string; 
  onBack: () => void;
  onUpdateQuotes: (reqId: string, quotes: Quote[]) => void;
  onUpdateAnalysis: (reqId: string, text: string) => void;
  onSimulateBid: () => void;
}

export const RequestDetail: React.FC<RequestDetailProps> = ({ request, suppliers, userCity, onBack, onUpdateQuotes, onUpdateAnalysis, onSimulateBid }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [externalItems, setExternalItems] = useState<ExternalPartItem[]>([]);
  const [isLoadingExternal, setIsLoadingExternal] = useState(false);

  useEffect(() => {
    const fetchGlobal = async () => {
        setIsLoadingExternal(true);
        try {
            const results = await searchGlobalParts(request.partName, request.carModel);
            setExternalItems(results);
        } catch (e) { console.error(e); }
        finally { setIsLoadingExternal(false); }
    };
    fetchGlobal();
  }, [request.partName, request.carModel]);

  // Safe ID generator that works in all environments
  const generateId = () => {
    try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
    } catch (e) {}
    return 'q_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  };

  const handleAddQuote = (newQuote: Omit<Quote, 'id'>) => {
    const quote: Quote = { ...newQuote, id: generateId() };
    onUpdateQuotes(request.id, [...request.quotes, quote]);
  };

  const handleDeleteQuote = (quoteId: string) => {
    onUpdateQuotes(request.id, request.quotes.filter(q => q.id !== quoteId));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeQuotesWithGemini(request);
    onUpdateAnalysis(request.id, result);
    setIsAnalyzing(false);
  };

  const getBiddingLink = (specificSupplierName?: string) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    
    params.set('mode', 'bid');
    params.set('requestId', request.id);
    params.set('car', request.carModel);
    params.set('part', request.partName);
    
    const currentUserStr = localStorage.getItem('autoquote_user');
    if (currentUserStr) {
        try {
            const user = JSON.parse(currentUserStr);
            if (user.phone) params.set('mgr', user.phone); 
        } catch(e) {}
    }

    if (specificSupplierName) {
        params.set('supName', specificSupplierName);
    }

    return `${baseUrl}?${params.toString()}`;
  };

  const handleCopyLink = () => {
      navigator.clipboard.writeText(getBiddingLink());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const generateWhatsAppLink = (phone: string, supplierName: string) => {
    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '972' + cleanPhone.substring(1);
    
    const bidLink = getBiddingLink(supplierName);
    
    const message = 
`היי ${supplierName},
אני צריך הצעת מחיר דחופה עבור:
🚘 *${request.carModel}*
🔧 *${request.partName}*

להגשת הצעת מחיר מהירה (ללא צורך בהזדהות) לחץ כאן:
${bidLink}

תודה!`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };


  const requestIdShort = request.id.slice(0, 8).toUpperCase();
  const biddingLink = getBiddingLink();

  // Check if quota exceeded
  const isQuotaExceeded = request.aiAnalysis === 'QUOTA_EXCEEDED';

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button 
            onClick={onBack} 
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-2 text-slate-700 font-bold text-sm shadow-sm"
        >
          <Home size={18} />
          חזרה לתפריט הראשי
        </button>
        <div>
          <div className="flex items-center gap-3">
             <h2 className="text-2xl font-bold text-slate-800">בקשה #{requestIdShort}</h2>
             <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
               {request.status === 'new' ? 'חדש' : 'בטיפול'}
             </span>
          </div>
          <p className="text-slate-500">עבור: {request.customerName} | רכב: {request.carModel}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Actions & Summary */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Simulation Box */}
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 text-white p-5 rounded-xl shadow-lg shadow-indigo-100 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-white/15 transition-colors"></div>
              <div className="relative z-10">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                      <Eye size={20} className="text-indigo-200"/>
                      מבט ספק (סימולציה)
                  </h3>
                  <p className="text-indigo-100 text-sm mb-4">
                      עבור לממשק הספק כדי לראות איך הבקשה נראית ולהגיש הצעה לדוגמה.
                  </p>
                  <button 
                    onClick={onSimulateBid}
                    className="w-full py-2.5 bg-white/20 hover:bg-white/30 text-white border border-white/30 rounded-lg transition-colors font-bold flex items-center justify-center gap-2 backdrop-blur-sm"
                  >
                    <RefreshCw size={16} />
                    פתח מסך הגשת הצעה
                  </button>
              </div>
          </div>

          {/* Send Request Actions */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Share2 size={18} className="text-blue-500"/>
              הפצה לספקים (Bidding)
            </h3>
            
            <div className="space-y-4">
              {/* Copy Link Section */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <label className="text-xs font-bold text-slate-500 mb-1 block">לינק ישיר לספק (Magic Link)</label>
                  <div className="flex gap-2">
                      <div className="flex-1 relative">
                          <input 
                            readOnly 
                            value={biddingLink} 
                            className="w-full text-xs text-slate-600 bg-white border border-slate-300 rounded px-2 py-2 pr-8 focus:outline-none"
                          />
                          <Link size={14} className="absolute top-2.5 right-2 text-slate-400" />
                      </div>
                      <button 
                         onClick={handleCopyLink}
                         className={`px-3 py-1 rounded text-sm font-medium transition-all ${copied ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                      >
                         {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                      </button>
                  </div>
              </div>

              <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-500">או שלח הודעה</span></div>
              </div>

              <button 
                onClick={() => setShowBroadcast(!showBroadcast)}
                className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] text-white rounded-lg hover:bg-[#1fb855] transition-colors font-medium shadow-sm"
              >
                <Send size={20} />
                שלח מכרז אוטומטי בוואצאפ
              </button>
              
              {showBroadcast && (
                <div className="mt-4 border-t border-slate-100 pt-4 animate-fade-in">
                  <p className="text-sm text-slate-500 mb-3">בחר ספק לשליחת הודעה עם לינק:</p>
                  {suppliers.length === 0 ? (
                    <div className="text-center text-sm text-red-500 bg-red-50 p-2 rounded">
                      אין ספקים שמורים. עבור ל"ניהול ספקים" כדי להוסיף.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                      {suppliers.map(sup => (
                        <a 
                          key={sup.id}
                          href={generateWhatsAppLink(sup.phone, sup.name)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between p-2 hover:bg-slate-50 rounded border border-transparent hover:border-slate-200 transition-all group"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                              {sup.name.charAt(0)}
                            </span>
                            <div className="text-right">
                              <div className="text-sm font-medium text-slate-800">{sup.name}</div>
                              <div className="text-xs text-slate-400">{sup.phone}</div>
                            </div>
                          </div>
                          <Send size={16} className="text-[#25D366] opacity-0 group-hover:opacity-100" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis Box */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-xl border border-indigo-100 shadow-sm">
             <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-purple-600" />
                  השוואת הצעות (AI)
                </h3>
             </div>
             
             {request.quotes.length < 2 ? (
               <p className="text-sm text-indigo-400">יש להזין לפחות 2 הצעות מחיר כדי לקבל השוואה.</p>
             ) : (
               <div className="space-y-3">
                  {isQuotaExceeded ? (
                    <div className="bg-red-50 border border-red-100 p-3 rounded-lg">
                        <p className="text-sm text-red-700 font-bold mb-2">מכסת השימוש ב-AI הסתיימה</p>
                        <p className="text-xs text-red-600 mb-3">כדי להמשיך להשתמש בניתוח חכם, יש להגדיל את המכסה (Billing).</p>
                        <a 
                            href="https://aistudio.google.com/app/plan_information" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                            <CreditCard size={14} />
                            הגדל מכסה (Google AI)
                        </a>
                    </div>
                  ) : request.aiAnalysis ? (
                    <div className="bg-white/60 p-3 rounded-lg text-sm text-slate-700 whitespace-pre-wrap leading-relaxed border border-indigo-50">
                      {request.aiAnalysis}
                    </div>
                  ) : (
                    <p className="text-sm text-indigo-500">לחץ לניתוח הנתונים...</p>
                  )}
                  
                  {!isQuotaExceeded && (
                    <button 
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                        {isAnalyzing ? 'מנתח נתונים...' : request.aiAnalysis ? 'בצע ניתוח מחדש' : 'השווה בין הספקים'}
                    </button>
                  )}
               </div>
             )}
          </div>
        </div>

        {/* Right Col: Quotes List & Unified Comparison */}
        <div className="lg:col-span-2 space-y-6">
          
          <UnifiedComparison 
             localQuotes={request.quotes}
             ebayItems={externalItems}
             isLoadingEbay={isLoadingExternal}
             carModel={request.carModel} 
             userCity={userCity} 
          />

          <div className="flex items-center justify-between pt-4 border-t mt-8">
            <h3 className="font-bold text-xl text-slate-800">הזנת הצעות ידנית</h3>
          </div>

          <AddQuoteForm onAdd={handleAddQuote} />

          <div className="grid grid-cols-1 gap-4">
            {request.quotes.length > 0 && (
                <div className="text-sm text-slate-500 font-bold mt-4 mb-2">ניהול הצעות מקומיות:</div>
            )}
            {request.quotes.map(quote => (
              <QuoteCard 
                key={quote.id} 
                quote={quote} 
                onDelete={handleDeleteQuote} 
                userCity={userCity}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
