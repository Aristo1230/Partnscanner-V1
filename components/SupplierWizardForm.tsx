
import React, { useState } from 'react';
import { Quote, PartCondition } from '../types';
import { ArrowRight, MapPin, Truck, DollarSign, XCircle, Store, Package, Star, Wrench, ThumbsUp } from 'lucide-react';

interface SupplierWizardFormProps {
  requestId: string;
  partName: string;
  carModel: string;
  initialSupplierName?: string; // New prop for Auto-ID
  onSubmit: (quote: Omit<Quote, 'id' | 'timestamp'>) => void;
  onCancel: () => void;
}

export const SupplierWizardForm: React.FC<SupplierWizardFormProps> = ({ requestId, partName, carModel, initialSupplierName, onSubmit, onCancel }) => {
  // If we have an initial name, start at step 1 (skipping identification)
  const [step, setStep] = useState(initialSupplierName ? 1 : 0);
  
  // Form State
  const [supplierName, setSupplierName] = useState(initialSupplierName || '');
  const [condition, setCondition] = useState<PartCondition | null>(null);
  const [pricePart, setPricePart] = useState<string>('');
  const [location, setLocation] = useState('');
  const [hasShipping, setHasShipping] = useState<boolean | null>(null);
  const [shippingCost, setShippingCost] = useState<string>('');
  const [shippingDays, setShippingDays] = useState<string>('');

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = (isOutOfStock = false) => {
    onSubmit({
      supplierName,
      condition: condition || PartCondition.USED, // Fallback if out of stock
      pricePart: isOutOfStock ? 0 : Number(pricePart),
      priceInstallation: 0, 
      hasWarranty: false,
      location: location || 'לא צוין',
      hasShipping: hasShipping || false,
      shippingCost: hasShipping ? Number(shippingCost) : 0,
      shippingDays: hasShipping ? Number(shippingDays) : 0,
      isPickupAvailable: !isOutOfStock,
      isOutOfStock,
      notes: isOutOfStock ? 'הספק דיווח כי אין במלאי' : ''
    });
  };

  const renderStepContent = () => {
    switch (step) {
      case 0: // Intro & Name
        return (
          <div className="space-y-8 text-center animate-fade-in flex flex-col items-center justify-center h-full">
             <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-2 shadow-sm border border-blue-100">
                <Store size={40} />
             </div>
             
             <div className="space-y-2">
                 <h3 className="text-3xl font-bold text-slate-800">שלום, מי הספק?</h3>
                 <p className="text-slate-500 text-lg">כדי שנדע למי להעביר את ההזמנה</p>
             </div>

             <div className="w-full max-w-sm">
                <input
                    autoFocus
                    type="text"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    placeholder="הקלד את שם העסק..."
                    className="w-full text-center text-xl p-5 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm placeholder:text-slate-300"
                />
             </div>
             
             <button 
                disabled={!supplierName}
                onClick={nextStep}
                className="w-full max-w-sm py-4 bg-blue-600 text-white rounded-2xl text-xl font-bold disabled:opacity-50 hover:bg-blue-700 hover:scale-[1.02] transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
             >
               המשך <ArrowRight size={24} />
             </button>
          </div>
        );

      case 1: // Condition + Out of Stock
        return (
          <div className="space-y-6 animate-fade-in">
             {/* Greeting */}
            {initialSupplierName && (
                <div className="text-center">
                    <span className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full font-bold text-sm border border-blue-100">
                         👋 היי, {initialSupplierName}
                    </span>
                </div>
            )}

            <div className="text-center space-y-1 mb-6">
                <h3 className="text-2xl font-bold text-slate-800">מה מצב החלק?</h3>
                <p className="text-slate-500">בחר את האפשרות המתאימה ביותר</p>
            </div>

            <div className="grid gap-4">
               {/* New Original */}
               <button
                  onClick={() => { setCondition(PartCondition.NEW_ORIGINAL); nextStep(); }}
                  className={`relative p-5 rounded-2xl border-2 text-right transition-all group flex items-start gap-4 hover:scale-[1.01] ${
                    condition === PartCondition.NEW_ORIGINAL ? 'border-purple-500 bg-purple-50' : 'border-slate-100 bg-white hover:border-purple-200 shadow-sm'
                  }`}
               >
                  <div className={`p-3 rounded-full shrink-0 ${condition === PartCondition.NEW_ORIGINAL ? 'bg-purple-200 text-purple-700' : 'bg-slate-100 text-slate-400'}`}>
                      <Star size={24} fill="currentColor" />
                  </div>
                  <div>
                      <div className="text-lg font-bold text-slate-800">חדש מקורי (OEM)</div>
                      <div className="text-sm text-slate-500">באריזה מקורית של היצרן</div>
                  </div>
               </button>

               {/* New Aftermarket */}
               <button
                  onClick={() => { setCondition(PartCondition.NEW_AFTERMARKET); nextStep(); }}
                  className={`relative p-5 rounded-2xl border-2 text-right transition-all group flex items-start gap-4 hover:scale-[1.01] ${
                    condition === PartCondition.NEW_AFTERMARKET ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-white hover:border-blue-200 shadow-sm'
                  }`}
               >
                   <div className={`p-3 rounded-full shrink-0 ${condition === PartCondition.NEW_AFTERMARKET ? 'bg-blue-200 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                      <Package size={24} />
                  </div>
                  <div>
                      <div className="text-lg font-bold text-slate-800">חליפי חדש</div>
                      <div className="text-sm text-slate-500">תואם מקור, חדש מהקופסה</div>
                  </div>
               </button>

               {/* Used */}
               <button
                  onClick={() => { setCondition(PartCondition.USED); nextStep(); }}
                  className={`relative p-5 rounded-2xl border-2 text-right transition-all group flex items-start gap-4 hover:scale-[1.01] ${
                    condition === PartCondition.USED ? 'border-amber-500 bg-amber-50' : 'border-slate-100 bg-white hover:border-amber-200 shadow-sm'
                  }`}
               >
                  <div className={`p-3 rounded-full shrink-0 ${condition === PartCondition.USED ? 'bg-amber-200 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                      <Wrench size={24} />
                  </div>
                  <div>
                      <div className="text-lg font-bold text-slate-800">משומש / מפירוק</div>
                      <div className="text-sm text-slate-500">חלק תקין שנבדק</div>
                  </div>
               </button>
            </div>

            <div className="pt-6 mt-2">
               <button
                  onClick={() => {
                      if(confirm('בטוח שאין במלאי? הבקשה תיסגר.')) {
                          handleSubmit(true);
                      }
                  }}
                  className="w-full py-3 text-red-500 font-medium hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
               >
                  <XCircle size={16} />
                  אין לי את החלק הזה במלאי
               </button>
            </div>
          </div>
        );

      case 2: // Location
        return (
          <div className="space-y-8 text-center animate-fade-in flex flex-col h-full">
             <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-sm border border-indigo-100">
                <MapPin size={32} />
             </div>
             
             <div>
                <h3 className="text-2xl font-bold text-slate-800">מהיכן האיסוף?</h3>
                <p className="text-slate-500">עיר / אזור בארץ</p>
             </div>

             <div className="flex-1 space-y-4">
                <input
                    autoFocus
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="הקלד עיר..."
                    className="w-full text-center text-xl p-5 border-2 border-slate-200 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                />

                {/* Quick Select Chips */}
                <div className="flex flex-wrap justify-center gap-2">
                    {['תל אביב', 'חיפה', 'ירושלים', 'ראשל"צ', 'פתח תקווה', 'באר שבע'].map(city => (
                        <button 
                            key={city}
                            onClick={() => setLocation(city)}
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full text-sm font-medium transition-colors"
                        >
                            {city}
                        </button>
                    ))}
                </div>
             </div>

             <button 
                disabled={!location}
                onClick={nextStep}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-xl font-bold disabled:opacity-50 hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:scale-[1.02] transition-all"
             >
               המשך
             </button>
          </div>
        );

      case 3: // Price
        return (
          <div className="space-y-8 text-center animate-fade-in flex flex-col h-full">
             <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-sm border border-green-100">
                <DollarSign size={32} />
             </div>

             <div>
                <h3 className="text-2xl font-bold text-slate-800">מה המחיר?</h3>
                <p className="text-slate-500">כולל מע"מ</p>
             </div>

             <div className="flex-1 flex items-center justify-center">
                <div className="relative w-full max-w-[200px]">
                    <input
                        autoFocus
                        type="number"
                        inputMode="numeric"
                        value={pricePart}
                        onChange={(e) => setPricePart(e.target.value)}
                        placeholder="0"
                        className="w-full text-center text-6xl font-black p-4 border-b-4 border-slate-200 focus:border-green-500 outline-none transition-all bg-transparent placeholder:text-slate-200 text-slate-800"
                    />
                    <span className="absolute -left-6 top-1/2 -translate-y-1/2 text-slate-400 text-3xl font-light">₪</span>
                </div>
             </div>

             <button 
                disabled={!pricePart}
                onClick={nextStep}
                className="w-full py-4 bg-green-600 text-white rounded-2xl text-xl font-bold disabled:opacity-50 hover:bg-green-700 shadow-lg shadow-green-200 hover:scale-[1.02] transition-all"
             >
               המשך
             </button>
          </div>
        );

      case 4: // Shipping
        return (
          <div className="space-y-6 text-center animate-fade-in h-full flex flex-col">
             <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto shadow-sm border border-orange-100">
                <Truck size={32} />
             </div>
             
             <div>
                <h3 className="text-2xl font-bold text-slate-800">האם יש משלוח?</h3>
                <p className="text-slate-500">הלקוח מעדיף לדעת מראש</p>
             </div>
             
             <div className="flex-1 grid grid-cols-1 gap-4 content-center">
                <button
                    onClick={() => { setHasShipping(false); handleSubmit(); }}
                    className="p-6 rounded-2xl border-2 border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all group text-right flex items-center gap-4"
                >
                    <div className="bg-slate-100 p-4 rounded-full text-slate-500 group-hover:bg-slate-200 transition-colors">
                        <Store size={24} />
                    </div>
                    <div>
                        <div className="font-bold text-lg text-slate-800">איסוף עצמי בלבד</div>
                        <div className="text-sm text-slate-500">הלקוח יצטרך להגיע אליך</div>
                    </div>
                </button>

                <button
                    onClick={() => { setHasShipping(true); nextStep(); }}
                    className="p-6 rounded-2xl border-2 border-orange-200 bg-orange-50 hover:border-orange-400 hover:bg-orange-100 transition-all group text-right flex items-center gap-4 shadow-sm"
                >
                    <div className="bg-orange-200 p-4 rounded-full text-orange-700 group-hover:scale-110 transition-transform">
                        <Truck size={24} />
                    </div>
                    <div>
                        <div className="font-bold text-lg text-orange-900">כן, אני עושה משלוחים</div>
                        <div className="text-sm text-orange-700">בתוספת תשלום או בחינם</div>
                    </div>
                </button>
             </div>
          </div>
        );

      case 5: // Shipping Details (Only if Shipping = Yes)
        return (
           <div className="space-y-6 text-center animate-fade-in flex flex-col h-full">
             <div>
                 <h3 className="text-2xl font-bold text-slate-800">פרטי משלוח</h3>
                 <p className="text-slate-500">פרטים אחרונים וסיימנו!</p>
             </div>
             
             <div className="space-y-6 text-right bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                
                <div className="animate-fade-in">
                    <label className="text-sm font-bold text-slate-700 mb-2 block">עלות משלוח (₪)</label>
                    <div className="text-xs text-slate-400 mb-2">רשום 0 למשלוח חינם</div>
                    <input
                        type="number"
                        value={shippingCost}
                        onChange={(e) => setShippingCost(e.target.value)}
                        className="w-full p-4 border-2 border-slate-200 rounded-xl text-lg outline-none focus:border-blue-500"
                        placeholder="0"
                    />
                </div>
                
                <div>
                    <label className="text-sm font-bold text-slate-700 mb-2 block">זמן אספקה (ימים)</label>
                    <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 5].map(day => (
                            <button
                                key={day}
                                onClick={() => setShippingDays(day.toString())}
                                className={`py-3 rounded-lg font-bold border-2 transition-all ${shippingDays === day.toString() ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'}`}
                            >
                                {day}
                            </button>
                        ))}
                    </div>
                </div>
             </div>

             <div className="mt-auto">
                <button 
                    disabled={!shippingCost || !shippingDays}
                    onClick={() => handleSubmit(false)}
                    className="w-full py-4 bg-green-600 text-white rounded-2xl text-xl font-bold disabled:opacity-50 hover:bg-green-700 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                >
                    <ThumbsUp size={24} />
                    שלח הצעה
                </button>
             </div>
           </div>
        );
      
      default: return null;
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white md:rounded-3xl shadow-2xl overflow-hidden flex flex-col h-screen md:h-auto md:max-h-[800px]">
        
        {/* Header */}
        <div className="bg-white p-4 border-b flex items-center justify-between sticky top-0 z-10">
            <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                <ArrowRight size={24} />
            </button>
            <div className="text-center">
                <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest">הגשת הצעה</div>
                <div className="font-bold text-slate-800 line-clamp-1 max-w-[200px]">{partName}</div>
            </div>
            <div className="w-10"></div> {/* Spacer */}
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-100 w-full">
            <div 
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 ease-out rounded-r-full"
                style={{ width: `${((step + 1) / (hasShipping ? 6 : 5)) * 100}%` }}
            />
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 flex flex-col">
            {renderStepContent()}
        </div>

    </div>
  );
};
