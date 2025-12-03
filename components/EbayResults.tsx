
import React, { useEffect, useState } from 'react';
import { EbayItem } from '../types';
import { searchEbayItems } from '../services/ebayService';
import { ShoppingCart, ExternalLink, Loader2, Globe } from 'lucide-react';

interface EbayResultsProps {
  partName: string;
  carModel: string;
}

export const EbayResults: React.FC<EbayResultsProps> = ({ partName, carModel }) => {
  const [items, setItems] = useState<EbayItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchItems = async () => {
      if (!partName || !carModel) return;
      
      setLoading(true);
      try {
        const results = await searchEbayItems(partName, carModel);
        setItems(results);
      } catch (err) {
        setError('שגיאה בטעינת נתונים מ-eBay');
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [partName, carModel]);

  const USD_TO_ILS = 3.75; // Estimated exchange rate

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-xl border border-slate-200">
        <Loader2 size={32} className="animate-spin text-blue-500 mb-2" />
        <p className="text-slate-500">מחפש הצעות מכל העולם (eBay)...</p>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
         <Globe size={18} className="text-blue-600" />
         <h3 className="font-bold text-slate-800">תוצאות מחו"ל (eBay)</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => {
           const totalILS = Math.round((item.price + item.shippingCost) * USD_TO_ILS);
           return (
             <div key={item.id} className="bg-white border border-slate-200 rounded-lg p-3 flex gap-3 hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 left-0 bg-[#e53238] text-white text-[10px] font-bold px-2 py-0.5 rounded-br">eBay</div>
                
                <div className="w-24 h-24 bg-slate-100 rounded-md flex-shrink-0 overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                   <div>
                     <h4 className="text-sm font-medium text-slate-800 line-clamp-2 leading-tight mb-1" title={item.title}>{item.title}</h4>
                     <div className="text-xs text-slate-500">{item.condition}</div>
                   </div>
                   
                   <div>
                     <div className="flex items-end gap-2">
                        <span className="font-bold text-lg text-slate-900">₪{totalILS}</span>
                        <span className="text-xs text-slate-400 mb-1">({item.price + item.shippingCost}$)</span>
                     </div>
                     <div className="text-[10px] text-slate-400">כולל משלוח משוער</div>
                   </div>
                </div>

                <a 
                  href={item.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="absolute bottom-3 left-3 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 shadow-sm"
                >
                  <ShoppingCart size={16} />
                </a>
             </div>
           );
        })}
      </div>
      <div className="text-center">
         <a href={`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(carModel + ' ' + partName)}`} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
            לכל התוצאות ב-eBay <ExternalLink size={12} />
         </a>
      </div>
    </div>
  );
};
