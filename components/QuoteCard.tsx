

import React from 'react';
import { Quote, PartCondition } from '../types';
import { Check, X, Truck, Wrench, ShieldCheck, Box, MapPin, AlertCircle, Navigation } from 'lucide-react';

interface QuoteCardProps {
  quote: Quote;
  onDelete: (id: string) => void;
  userCity?: string;
}

// Helper to simulate distance for demo purposes without a real Geocoding API
const getSimulatedDistance = (fromCity?: string, toAddress?: string): string | null => {
    if (!fromCity || !toAddress) return null;
    
    const normalize = (s: string) => s.trim().toLowerCase();
    const from = normalize(fromCity);
    const to = normalize(toAddress);

    // If address contains the city name -> Close proximity
    if (to.includes(from)) {
        return (Math.random() * 5 + 1).toFixed(1); // 1-6 km
    }
    
    // Otherwise -> Further away
    return (Math.random() * 50 + 10).toFixed(1); // 10-60 km
};

export const QuoteCard: React.FC<QuoteCardProps> = ({ quote, onDelete, userCity }) => {
  const total = quote.pricePart + (quote.priceInstallation || 0) + (quote.shippingCost || 0);
  
  const distance = getSimulatedDistance(userCity, quote.location);

  const getConditionColor = (cond: PartCondition) => {
    switch(cond) {
      case PartCondition.NEW_ORIGINAL: return 'bg-purple-100 text-purple-700 border-purple-200';
      case PartCondition.NEW_AFTERMARKET: return 'bg-blue-100 text-blue-700 border-blue-200';
      case PartCondition.USED: return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (quote.isOutOfStock) {
    return (
        <div className="bg-slate-50 rounded-lg border border-slate-200 p-5 relative group opacity-75">
            <button 
                onClick={() => onDelete(quote.id)}
                className="absolute top-2 left-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                title="מחק הצעה"
            >
                <X size={18} />
            </button>
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                    <AlertCircle size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-lg text-slate-700">{quote.supplierName}</h3>
                    <div className="text-red-500 font-medium text-sm">אין במלאי</div>
                </div>
            </div>
            {quote.notes && (
                <div className="mt-2 text-xs text-slate-500 italic">"{quote.notes}"</div>
            )}
        </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 relative group">
      <button 
        onClick={() => onDelete(quote.id)}
        className="absolute top-2 left-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        title="מחק הצעה"
      >
        <X size={18} />
      </button>

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg text-slate-900">{quote.supplierName}</h3>
          <div className="flex flex-wrap gap-2 mt-1">
              <span className={`text-xs px-2 py-1 rounded-full border font-medium inline-block ${getConditionColor(quote.condition)}`}>
                {quote.condition}
              </span>
              
              {quote.location && (
                  <span className="text-xs px-2 py-1 rounded-full border border-slate-200 bg-slate-50 text-slate-600 flex items-center gap-1" title={quote.location}>
                      <MapPin size={10} />
                      {quote.location.split(',')[0]} {/* Show partial address */}
                  </span>
              )}

              {distance && (
                  <span className="text-xs px-2 py-1 rounded-full border border-blue-100 bg-blue-50 text-blue-600 flex items-center gap-1 font-bold">
                      <Navigation size={10} />
                      {distance} ק"מ ממך
                  </span>
              )}
          </div>
        </div>
        <div className="text-left">
          <div className="text-2xl font-bold text-slate-800">₪{total.toLocaleString()}</div>
          <div className="text-xs text-slate-500">סה"כ לתשלום</div>
        </div>
      </div>

      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2"><Box size={14}/> מחיר חלק:</span>
          <span className="font-medium">₪{quote.pricePart.toLocaleString()}</span>
        </div>
        {quote.priceInstallation > 0 && (
            <div className="flex items-center justify-between">
            <span className="flex items-center gap-2"><Wrench size={14}/> התקנה:</span>
            <span className="font-medium">₪{quote.priceInstallation.toLocaleString()}</span>
            </div>
        )}
        
        <div className="border-t border-slate-100 my-2 pt-2 space-y-2">
           <div className="flex items-center gap-2">
              <ShieldCheck size={16} className={quote.hasWarranty ? "text-green-500" : "text-slate-300"} />
              <span>{quote.hasWarranty ? `אחריות: ${quote.warrantyPeriod}` : 'ללא אחריות'}</span>
           </div>
           
           <div className="flex items-center gap-2">
              <Truck size={16} className={quote.hasShipping ? "text-green-500" : "text-slate-300"} />
              <span>
                  {quote.hasShipping 
                    ? (
                        <>
                            משלוח תוך {quote.shippingDays} ימים 
                            {quote.shippingCost === 0 
                                ? <strong className="text-green-600 mr-1">(חינם!)</strong> 
                                : ` (₪${quote.shippingCost})`
                            }
                        </>
                      )
                    : 'איסוף עצמי בלבד'
                  }
              </span>
           </div>
        </div>
        
        {quote.notes && (
          <div className="bg-slate-50 p-2 rounded text-xs text-slate-500 italic mt-2">
            "{quote.notes}"
          </div>
        )}
      </div>
    </div>
  );
};