import React, { useState } from 'react';
import { Save, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { RequestItem } from '../types';

interface NewRequestFormProps {
  onSubmit: (req: Omit<RequestItem, 'id' | 'status' | 'dateCreated' | 'quotes'>) => void;
  onCancel: () => void;
}

export const NewRequestForm: React.FC<NewRequestFormProps> = ({ onSubmit, onCancel }) => {
  const [customerName, setCustomerName] = useState('');
  const [carModel, setCarModel] = useState('');
  const [partName, setPartName] = useState('');
  
  // Directions state
  const [directions, setDirections] = useState<string[]>([]);

  const toggleDirection = (dir: string) => {
    if (directions.includes(dir)) {
      setDirections(directions.filter(d => d !== dir));
    } else {
      setDirections([...directions, dir]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !partName) return;
    
    // Append directions to part name for better search context
    const fullPartName = directions.length > 0 
      ? `${partName} (${directions.join(' ')})`
      : partName;

    onSubmit({ 
      customerName, 
      carModel, 
      partName: fullPartName 
    });
  };

  const DirectionButton = ({ label, icon: Icon, value }: { label: string, icon: any, value: string }) => {
      const isSelected = directions.includes(value);
      return (
          <button
            type="button"
            onClick={() => toggleDirection(value)}
            className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                isSelected 
                ? 'bg-slate-800 text-white border-slate-800 shadow-md transform scale-105' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
      );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-4">פתיחת בקשה חדשה</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">שם הלקוח</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            placeholder="לדוגמה: ישראל ישראלי"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">דגם רכב ושנה</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            placeholder="לדוגמה: מאזדה 3 שנת 2018"
            value={carModel}
            onChange={(e) => setCarModel(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">חלק מבוקש (תיאור)</label>
          <div className="flex flex-wrap gap-2 mb-3">
             <DirectionButton label="ימין" value="ימין" icon={ArrowRight} />
             <DirectionButton label="שמאל" value="שמאל" icon={ArrowLeft} />
             <DirectionButton label="קדימה" value="קדימה" icon={ArrowUp} />
             <DirectionButton label="אחורה" value="אחורה" icon={ArrowDown} />
          </div>
          <textarea
            required
            rows={3}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            placeholder="לדוגמה: פנס ראשי"
            value={partName}
            onChange={(e) => setPartName(e.target.value)}
          />
          {directions.length > 0 && (
              <p className="text-xs text-blue-600 mt-1 font-medium">
                  * יתווסף לחיפוש: {directions.join(', ')}
              </p>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium transition-colors"
          >
            ביטול
          </button>
          <button
            type="submit"
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-lg shadow-blue-600/20"
          >
            <Save size={18} />
            צור בקשה
          </button>
        </div>
      </form>
    </div>
  );
};