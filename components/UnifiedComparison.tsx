
import React, { useState } from 'react';
import { Quote, ExternalPartItem, PartCondition, GlobalSource, CompatibilityResult } from '../types';
import { Filter, ArrowUpDown, Globe, MapPin, Check, ShoppingCart, Info, Loader2, Star, Sparkles, AlertTriangle, CheckCircle, ShieldCheck, Microscope, Award, ScanBarcode, Navigation, Search, List } from 'lucide-react';
import { verifyPartCompatibility } from '../services/geminiService';

interface UnifiedComparisonProps {
  localQuotes: Quote[];
  ebayItems: ExternalPartItem[]; 
  isLoadingEbay: boolean;
  carModel?: string; // Required for fitment check
  userCity?: string; // Required for distance check
}

type FilterCondition = 'all' | 'original' | 'aftermarket' | 'used';
type FilterSource = 'all' | 'local' | 'global' | 'fastest';

// Helper to simulate distance
const getSimulatedDistance = (fromCity?: string, toAddress?: string): string | null => {
    if (!fromCity || !toAddress) return null;
    if (typeof fromCity !== 'string' || typeof toAddress !== 'string') return null;
    const from = fromCity.trim().toLowerCase();
    const to = toAddress.trim().toLowerCase();
    if (!from || !to) return null;
    if (to.includes(from)) return (Math.random() * 5 + 1).toFixed(1);
    return (Math.random() * 50 + 10).toFixed(1);
};

export const UnifiedComparison: React.FC<UnifiedComparisonProps> = ({ localQuotes = [], ebayItems = [], isLoadingEbay, carModel, userCity }) => {
  const [filterCondition, setFilterCondition] = useState<FilterCondition>('all');
  const [filterSource, setFilterSource] = useState<FilterSource>('all');
  const [sortBy, setSortBy] = useState<'price' | 'speed'>('price');
  
  const [compatibilityResults, setCompatibilityResults] = useState<Record<string, CompatibilityResult>>({});
  const [checkingIds, setCheckingIds] = useState<Set<string>>(new Set());

  const RATES = { USD: 3.75, EUR: 4.10 };

  const detectedPartNumber = ebayItems?.find(i => i?.title?.includes('OEM') && /\d/.test(i.title))?.title.match(/(?:OEM|Part|number)\s+([A-Z0-9-]+)/i)?.[1] || 
                             ebayItems?.find(i => i?.source === 'PartSouq')?.title.split(' ').pop();

  const getSourceStyle = (source: GlobalSource) => {
      switch(source) {
          case 'Amazon': return { bg: 'bg-slate-900', text: 'text-white', label: 'Amazon' };
          case 'eBay': return { bg: 'bg-[#e53238]', text: 'text-white', label: 'eBay' };
          case 'Amayama': return { bg: 'bg-red-600', text: 'text-white', label: 'Amayama' };
          case 'MegaZip': return { bg: 'bg-blue-800', text: 'text-red-500', label: 'MegaZip' };
          case 'RockAuto': return { bg: 'bg-blue-700', text: 'text-yellow-400', label: 'RockAuto' };
          case 'EuroParts': return { bg: 'bg-blue-600', text: 'text-white', label: 'EuroParts' };
          case 'Trodo': return { bg: 'bg-teal-600', text: 'text-white', label: 'Trodo' };
          case 'PartSouq': return { bg: 'bg-orange-600', text: 'text-white', label: 'PartSouq' };
          default: return { bg: 'bg-gray-500', text: 'text-white', label: source };
      }
  };

  const handleCheckFitment = async (itemId: string, partTitle: string) => {
    if (!carModel) return;
    setCheckingIds(prev => new Set(prev).add(itemId));
    try {
        const result = await verifyPartCompatibility(carModel, partTitle);
        setCompatibilityResults(prev => ({ ...prev, [itemId]: result }));
    } catch (e) { console.error(e); } 
    finally {
        setCheckingIds(prev => {
            const next = new Set(prev);
            next.delete(itemId);
            return next;
        });
    }
  };

  const normalizeItems = () => {
    const safeQuotes = Array.isArray(localQuotes) ? localQuotes : [];
    
    const local = safeQuotes.filter(q => !q.isOutOfStock).map(q => {
      const distance = getSimulatedDistance(userCity, q.location);
      return {
          id: q.id,
          type: 'local' as const,
          source: 'Local' as const,
          title: q.supplierName,
          subtitle: q.location || 'ספק מקומי',
          distance: distance,
          priceILS: q.pricePart + (q.priceInstallation || 0) + (q.shippingCost || 0), 
          conditionRaw: q.condition,
          conditionCategory: categorizeLocalCondition(q.condition),
          shippingDays: q.hasShipping ? (q.shippingDays || 7) : (q.isPickupAvailable ? 0 : 7),
          shippingText: q.hasShipping 
              ? `משלוח ${q.shippingDays} ימים${q.shippingCost === 0 ? ' (חינם!)' : ''}` 
              : (q.isPickupAvailable ? 'איסוף מיידי' : 'איסוף'),
          link: null,
          rating: 5,
          originalObj: q,
          compatibility: undefined,
          badge: undefined
      };
    });

    const international = (ebayItems || []).map(item => {
        const rate = item.currency === 'EUR' ? RATES.EUR : RATES.USD;
        // If price is 0, it means "Catalog/Check Price"
        const priceILS = item.price > 0 ? Math.round((item.price + item.shippingCost) * rate) : 0;
        
        return {
            id: item.id,
            type: 'global' as const,
            source: item.source,
            title: item.title,
            subtitle: `${item.source} (ייבוא)`,
            distance: null,
            priceILS: priceILS,
            conditionRaw: item.condition,
            conditionCategory: categorizeGlobalCondition(item.title, item.condition),
            shippingDays: item.shippingDays,
            shippingText: item.price > 0 ? `משלוח כ-${item.shippingDays} ימים` : 'קטלוג מלא',
            link: item.link,
            rating: item.rating || 0,
            originalObj: item,
            compatibility: compatibilityResults[item.id] || item.compatibility,
            badge: item.badge
        };
    });

    return [...local, ...international];
  };

  const categorizeLocalCondition = (c: PartCondition): FilterCondition => {
    if (c === PartCondition.NEW_ORIGINAL) return 'original';
    if (c === PartCondition.NEW_AFTERMARKET) return 'aftermarket';
    return 'used';
  };

  const categorizeGlobalCondition = (title: string, condition: string): FilterCondition => {
    const text = (title + (condition || '')).toLowerCase();
    if (text.includes('oem') || text.includes('genuine') || text.includes('original')) return 'original';
    if (text.includes('used') || text.includes('pre-owned')) return 'used';
    return 'aftermarket';
  };

  const filteredItems = normalizeItems().filter(item => {
    if (filterCondition !== 'all' && item.conditionCategory !== filterCondition) return false;
    if (filterSource === 'local' && item.type !== 'local') return false;
    if (filterSource === 'global' && item.type !== 'global') return false;
    return true;
  }).sort((a, b) => {
    // If price is 0 (Catalog), put at bottom
    if (a.priceILS === 0 && b.priceILS !== 0) return 1;
    if (a.priceILS !== 0 && b.priceILS === 0) return -1;

    if (sortBy === 'price') return a.priceILS - b.priceILS;
    if (sortBy === 'speed') return a.shippingDays - b.shippingDays;
    return 0;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
           <div className="flex items-center gap-2 text-slate-800 font-bold">
              <Filter size={18} />
              <h3>השוואת מחירים (Part Number AI)</h3>
           </div>
           {detectedPartNumber && (
               <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 border border-green-200 rounded text-xs text-green-700 font-mono font-bold">
                   <ScanBarcode size={14} />
                   זוהה מק"ט: {detectedPartNumber}
               </div>
           )}
        </div>
        
        <div className="flex flex-wrap gap-2">
            <select 
                value={filterSource} 
                onChange={(e) => setFilterSource(e.target.value as FilterSource)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-blue-500 outline-none"
            >
                <option value="all">🌎 כל המקורות (ישראל + עולם)</option>
                <option value="local">🇮🇱 ספקים בישראל בלבד</option>
                <option value="global">✈️ ייבוא אישי (Amazon/PartSouq)</option>
            </select>
            <select 
                value={filterCondition} 
                onChange={(e) => setFilterCondition(e.target.value as FilterCondition)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-blue-500 outline-none"
            >
                <option value="all">📦 כל המצבים</option>
                <option value="original">💎 מקורי (OEM)</option>
                <option value="aftermarket">🔧 חליפי חדש</option>
            </select>
            <button 
                onClick={() => setSortBy(prev => prev === 'price' ? 'speed' : 'price')}
                className="flex items-center gap-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm hover:bg-slate-100 transition-colors ml-auto"
            >
                <ArrowUpDown size={14} />
                {sortBy === 'price' ? 'ממוין לפי מחיר' : 'ממוין לפי מהירות'}
            </button>
        </div>
      </div>

      <div className="space-y-3">
        {isLoadingEbay && (
             <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 shadow-sm flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm">
                    <Loader2 size={24} className="text-blue-500 animate-spin" />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-slate-800">מבצע פענוח מק"ט יצרן (OE Number) ב-AI...</h4>
                    <p className="text-xs text-blue-600 mt-1">אנו סורקים את הקטלוגים של PartSouq, Amazon ו-Amayama</p>
                </div>
             </div>
        )}

        {filteredItems.map(item => {
            const style = item.type === 'global' ? getSourceStyle(item.source as GlobalSource) : null;
            const isChecking = checkingIds.has(item.id);
            const compatibility = item.compatibility;
            const isCatalog = item.priceILS === 0; // It's a catalog link if price is 0

            return (
            <div key={`${item.type}_${item.id}`} className={`bg-white p-4 rounded-xl border shadow-sm flex flex-col md:flex-row gap-4 relative overflow-hidden group hover:shadow-md transition-shadow ${isCatalog ? 'border-dashed border-slate-300 bg-slate-50/50' : 'border-slate-200'}`}>
               
               {item.badge && (
                   <div className={`absolute top-0 left-0 text-white text-[10px] font-bold px-2 py-1 rounded-br-lg z-20 shadow-sm flex items-center gap-1 ${isCatalog ? 'bg-slate-500' : 'bg-orange-400'}`}>
                       {isCatalog ? <List size={10} /> : <Award size={10} />}
                       {item.badge}
                   </div>
               )}

               <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold text-white flex items-center gap-1 z-10
                   ${item.type === 'local' ? 'bg-blue-600' : style?.bg || 'bg-slate-600'}`}
               >
                   {item.type === 'local' ? <MapPin size={10} /> : <Globe size={10} />}
                   {item.type === 'local' ? 'ישראל (ספק רשום)' : style?.label}
               </div>

               <div className="flex-1 pt-4 md:pt-0">
                   <h4 className={`font-bold text-slate-800 line-clamp-2 md:line-clamp-1 text-lg ${isCatalog ? 'text-slate-600' : ''}`}>{item.title}</h4>
                   <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                       {item.type === 'global' && item.rating > 0 && (
                           <div className="flex text-yellow-500">
                               {[...Array(Math.floor(item.rating))].map((_,i) => <Star key={i} size={10} fill="currentColor" />)}
                           </div>
                       )}
                       <span>{item.subtitle}</span>
                       
                       {item.type === 'local' && item.distance && (
                           <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-bold border border-blue-100">
                               <Navigation size={10} />
                               {item.distance} ק"מ
                           </span>
                       )}

                       {item.type === 'global' && item.compatibility && item.compatibility.score > 90 && (
                           <span className="flex items-center gap-1 bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                               <Microscope size={10} />
                               Part Number Match
                           </span>
                       )}
                   </div>
                   
                   {!isCatalog && (
                       <div className="flex flex-wrap gap-2 text-xs mb-3">
                           <span className={`px-2 py-1 rounded border font-medium ${
                               item.conditionCategory === 'original' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                               item.conditionCategory === 'aftermarket' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                               'bg-amber-50 text-amber-700 border-amber-100'
                           }`}>
                               {item.type === 'local' ? item.conditionRaw : (item.conditionCategory === 'original' ? 'מקורי (OEM)' : item.conditionCategory === 'aftermarket' ? 'חליפי חדש' : 'משומש')}
                           </span>
                           
                           <span className={`px-2 py-1 rounded border flex items-center gap-1 font-medium ${item.shippingDays <= 3 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-600'}`}>
                               {item.shippingDays <= 3 ? '🚀' : '📦'} {item.shippingText}
                           </span>

                           {item.type === 'global' && item.originalObj.warranty && (
                               <span className="px-2 py-1 rounded border bg-indigo-50 text-indigo-700 border-indigo-100 flex items-center gap-1 font-medium">
                                   <ShieldCheck size={12} />
                                   {item.originalObj.warranty}
                               </span>
                           )}
                           
                            {item.type === 'local' && item.originalObj.hasWarranty && item.originalObj.warrantyPeriod && (
                               <span className="px-2 py-1 rounded border bg-indigo-50 text-indigo-700 border-indigo-100 flex items-center gap-1 font-medium">
                                   <ShieldCheck size={12} />
                                   {item.originalObj.warrantyPeriod}
                               </span>
                           )}
                       </div>
                   )}

                   {/* AI FITMENT SECTION (Only for specific global products) */}
                   {item.type === 'global' && !isCatalog && carModel && (
                       <div className="mt-2">
                           {isChecking ? (
                               <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 w-fit px-3 py-1 rounded-full">
                                   <Loader2 size={12} className="animate-spin" />
                                   מאמת תאימות מק"ט...
                               </div>
                           ) : compatibility ? (
                               <div className={`flex items-start gap-2 text-xs p-2 rounded-lg border w-fit max-w-full ${
                                   compatibility.status === 'match' ? 'bg-green-50 border-green-100 text-green-800' :
                                   compatibility.status === 'mismatch' ? 'bg-red-50 border-red-100 text-red-800' :
                                   'bg-yellow-50 border-yellow-100 text-yellow-800'
                               }`}>
                                   {compatibility.status === 'match' ? <CheckCircle size={14} className="mt-0.5 shrink-0" /> : <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
                                   <div>
                                       <div className="font-bold flex items-center gap-1">
                                           {compatibility.status === 'match' ? 'תואם לרכב' : compatibility.status === 'mismatch' ? 'לא תואם לרכב' : 'תאימות לא ודאית'}
                                           <span className="opacity-70">({compatibility.score}%)</span>
                                       </div>
                                       <div className="opacity-80 leading-tight">{compatibility.reason}</div>
                                   </div>
                               </div>
                           ) : (
                               <button 
                                  onClick={() => handleCheckFitment(item.id, item.title)}
                                  className="flex items-center gap-1.5 text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 border border-purple-100 px-3 py-1 rounded-full transition-colors"
                               >
                                   <Sparkles size={12} />
                                   האם זה מתאים לרכב שלי? (AI)
                               </button>
                           )}
                       </div>
                   )}
               </div>

               <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 md:border-r border-slate-100 pt-3 md:pt-0 md:pr-4 min-w-[140px]">
                   <div className="text-left md:text-right">
                       <div className={`text-2xl font-bold ${isCatalog ? 'text-slate-500' : 'text-slate-900'}`}>
                           {isCatalog ? 'קטלוג' : `₪${item.priceILS.toLocaleString()}`}
                       </div>
                       {!isCatalog && (
                            <div className="text-[10px] text-slate-400">
                                {item.type === 'local' ? 'כולל מע"מ ומשלוח' : 'מחיר משוער כולל משלוח'}
                            </div>
                       )}
                   </div>
                   
                   {item.type === 'local' ? (
                       <div className="flex items-center gap-1 text-xs text-green-600 font-bold bg-green-50 px-3 py-1.5 rounded-full mt-1 md:mt-2">
                           <Check size={14} />
                           צור קשר
                       </div>
                   ) : (
                       <a 
                         href={item.link!} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className={`flex items-center gap-2 text-xs px-4 py-2 rounded-lg hover:opacity-90 mt-1 md:mt-2 transition-colors shadow-sm text-white ${isCatalog ? 'bg-slate-500' : 'bg-slate-900'}`}
                       >
                           {isCatalog ? <Search size={14} /> : <ShoppingCart size={14} />}
                           {isCatalog ? 'חפש בקטלוג' : 'הזמן מחו"ל'}
                       </a>
                   )}
               </div>
            </div>
        )})}
      </div>
      
      <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700 flex items-start gap-2 border border-blue-100">
         <Info size={14} className="mt-0.5 shrink-0"/>
         <p>
           <strong>טיפ:</strong> עבור אתרים מחו"ל, אנו מציגים גם מוצר מומלץ (עם מחיר) וגם קישור לקטלוג הכללי כדי שתוכל להשוות בעצמך.
         </p>
      </div>
    </div>
  );
};
