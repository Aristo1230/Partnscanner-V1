
import React, { useState } from 'react';
import { Quote, PartCondition } from '../types';
import { Plus } from 'lucide-react';

interface AddQuoteFormProps {
  onAdd: (q: Omit<Quote, 'id'>) => void;
}

export const AddQuoteForm: React.FC<AddQuoteFormProps> = ({ onAdd }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Form State
  const [supplierName, setSupplierName] = useState('');
  const [condition, setCondition] = useState<PartCondition>(PartCondition.NEW_AFTERMARKET);
  const [pricePart, setPricePart] = useState<string>('');
  const [priceInstallation, setPriceInstallation] = useState<string>('');
  const [hasWarranty, setHasWarranty] = useState(false);
  const [warrantyPeriod, setWarrantyPeriod] = useState('');
  const [hasShipping, setHasShipping] = useState(false);
  const [shippingDays, setShippingDays] = useState<string>('');
  const [shippingCost, setShippingCost] = useState<string>('');
  const [isPickupAvailable, setIsPickupAvailable] = useState(true);
  const [isOutOfStock, setIsOutOfStock] = useState(false);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      supplierName,
      condition,
      pricePart: isOutOfStock ? 0 : Number(pricePart),
      priceInstallation: isOutOfStock ? 0 : (Number(priceInstallation) || 0),
      hasWarranty: isOutOfStock ? false : hasWarranty,
      warrantyPeriod: hasWarranty ? warrantyPeriod : undefined,
      hasShipping: isOutOfStock ? false : hasShipping,
      shippingDays: hasShipping ? Number(shippingDays) : undefined,
      shippingCost: hasShipping ? Number(shippingCost) : 0,
      isPickupAvailable: isOutOfStock ? false : isPickupAvailable,
      isOutOfStock,
      notes,
      location: 'ידני', // Default for manual entry
      timestamp: new Date()
    });
    
    // Reset
    setSupplierName('');
    setPricePart('');
    setPriceInstallation('');
    setShippingCost('');
    setShippingDays('');
    setIsOutOfStock(false);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full py-4 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 font-medium"
      >
        <Plus size={20} />
        הזן תשובה מספק (הוסף הצעה)
      </button>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 animate-fade-in">
      <h3 className="font-bold text-slate-800 mb-4">הזנת פרטי הצעה חדשה</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Row 1 */}
        <div className="col-span-2 md:col-span-1">
          <label className="text-xs font-semibold text-slate-600">שם ספק</label>
          <input required type="text" placeholder="מי הספק שענה?" className="w-full p-2 border rounded" value={supplierName} onChange={e => setSupplierName(e.target.value)} />
        </div>
        
        <div className="col-span-2 md:col-span-1 flex items-end pb-2">
            <label className="flex items-center gap-2 cursor-pointer bg-red-50 px-3 py-2 rounded border border-red-100 w-full">
                <input type="checkbox" checked={isOutOfStock} onChange={e => setIsOutOfStock(e.target.checked)} />
                <span className="text-sm font-bold text-red-600">אין במלאי</span>
            </label>
        </div>

        {!isOutOfStock && (
            <>
                <div className="col-span-2 md:col-span-1">
                <label className="text-xs font-semibold text-slate-600">מצב החלק</label>
                <select className="w-full p-2 border rounded" value={condition} onChange={(e) => setCondition(e.target.value as PartCondition)}>
                    {Object.values(PartCondition).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                </div>

                {/* Row 2 - Prices */}
                <div>
                <label className="text-xs font-semibold text-slate-600">מחיר חלק (₪)</label>
                <input required type="number" min="0" placeholder="0" className="w-full p-2 border rounded" value={pricePart} onChange={e => setPricePart(e.target.value)} />
                </div>
                <div>
                <label className="text-xs font-semibold text-slate-600">מחיר התקנה (₪)</label>
                <input type="number" min="0" placeholder="האם הציע התקנה?" className="w-full p-2 border rounded" value={priceInstallation} onChange={e => setPriceInstallation(e.target.value)} />
                </div>

                {/* Row 3 - Logistics */}
                <div className="col-span-2 grid grid-cols-2 gap-4 bg-white p-3 rounded border">
                    <div>
                        <label className="flex items-center gap-2 cursor-pointer mb-2">
                            <input type="checkbox" checked={hasShipping} onChange={e => setHasShipping(e.target.checked)} />
                            <span className="text-sm font-medium">יש משלוח?</span>
                        </label>
                        {hasShipping && (
                            <div className="space-y-2">
                                <input 
                                    type="number" 
                                    placeholder="עלות משלוח (0 לחינם)" 
                                    className="w-full p-1 border rounded text-sm"
                                    value={shippingCost} onChange={e => setShippingCost(e.target.value)}
                                />
                                
                                <input 
                                    type="number" 
                                    placeholder="ימי משלוח" 
                                    className="w-full p-1 border rounded text-sm"
                                    value={shippingDays} onChange={e => setShippingDays(e.target.value)}
                                />
                            </div>
                        )}
                    </div>
                    
                    <div>
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                        <input type="checkbox" checked={hasWarranty} onChange={e => setHasWarranty(e.target.checked)} />
                        <span className="text-sm font-medium">יש אחריות?</span>
                    </label>
                    {hasWarranty && (
                        <input 
                        type="text" 
                        placeholder="כמה זמן?" 
                        className="w-full p-1 border rounded text-sm"
                        value={warrantyPeriod} onChange={e => setWarrantyPeriod(e.target.value)}
                        />
                    )}
                    </div>
                </div>

                {/* Row 4 */}
                <div className="col-span-2">
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                        <input type="checkbox" checked={isPickupAvailable} onChange={e => setIsPickupAvailable(e.target.checked)} />
                        <span className="text-sm">האם ניתן לאיסוף עצמי מיידי?</span>
                    </label>
                </div>
            </>
        )}

         <div className="col-span-2">
           <label className="text-xs font-semibold text-slate-600">הערות נוספות</label>
           <textarea className="w-full p-2 border rounded" rows={2} placeholder="הערות מיוחדות מהספק..." value={notes} onChange={e => setNotes(e.target.value)} />
         </div>

         <div className="col-span-2 flex gap-3 pt-2">
           <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-2 bg-slate-200 rounded hover:bg-slate-300">ביטול</button>
           <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium">שמור הצעה להשוואה</button>
         </div>
      </form>
    </div>
  );
};
