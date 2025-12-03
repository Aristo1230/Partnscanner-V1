import React, { useState, useRef } from 'react';
import { Supplier } from '../types';
import { Trash2, UserPlus, Phone, MapPin, Upload, FileText, Download, AlertCircle } from 'lucide-react';

interface SupplierManagerProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  onRemoveSupplier: (id: string) => void;
}

export const SupplierManager: React.FC<SupplierManagerProps> = ({ suppliers, onAddSupplier, onRemoveSupplier }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone) {
      onAddSupplier({ name, phone, address: address || 'לא צוינה כתובת' });
      setName('');
      setPhone('');
      setAddress('');
    }
  };

  const downloadTemplate = () => {
    const headers = ['שם הספק', 'טלפון', 'כתובת'];
    const example = ['מוסך הדוגמה', '0501234567', 'המסגר 1 תל אביב'];
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
        + headers.join(",") + "\n" 
        + example.join(",");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "supplier_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const text = event.target?.result as string;
        if (!text) return;

        const lines = text.split('\n');
        let addedCount = 0;

        lines.forEach((line, index) => {
            // Clean line
            const cleanLine = line.trim();
            if (!cleanLine) return;

            // Split by comma
            const parts = cleanLine.split(',');
            if (parts.length < 2) return; // Need at least Name and Phone

            const [csvName, csvPhone, csvAddress] = parts.map(s => s.trim());

            // Skip header row if exists
            if (index === 0 && (csvName.includes('שם') || csvName.toLowerCase().includes('name'))) return;

            if (csvName && csvPhone) {
                onAddSupplier({
                    name: csvName.replace(/"/g, ''),
                    phone: csvPhone.replace(/"/g, ''),
                    address: csvAddress ? csvAddress.replace(/"/g, '') : 'ייבוא מקובץ'
                });
                addedCount++;
            }
        });

        if (addedCount > 0) {
            alert(`נוספו ${addedCount} ספקים בהצלחה!`);
        } else {
            alert('לא נמצאו רשומות תקינות בקובץ. וודא שהפורמט תקין: שם,טלפון,כתובת');
        }
        
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-slate-800">ניהול ספקים</h2>
         <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
           {suppliers.length} ספקים רשומים
         </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Add Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit space-y-6">
          <div>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <UserPlus size={20} className="text-blue-500"/>
                הוסף ספק חדש
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">שם העסק / ספק</label>
                <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="לדוגמה: מוסך השחר"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">מספר טלפון (וואצאפ)</label>
                <input
                    type="tel"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="050-0000000"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">כתובת / עיר</label>
                <input
                    type="text"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="לדוגמה: המסגר 12, תל אביב"
                />
                </div>
                <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                הוסף לרשימה
                </button>
            </form>
          </div>

          {/* CSV Import Section */}
          <div className="border-t border-slate-100 pt-4">
             <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2 text-sm">
                <FileText size={16} />
                ייבוא מרוכז (CSV)
             </h4>
             <div className="space-y-3">
                 <button 
                    onClick={downloadTemplate}
                    className="w-full flex items-center justify-center gap-2 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                 >
                    <Download size={14} />
                    הורד תבנית אקסל לדוגמה
                 </button>
                 
                 <div className="relative">
                    <input 
                        type="file" 
                        accept=".csv"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                    />
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors"
                    >
                        <Upload size={14} />
                        העלה קובץ ספקים
                    </button>
                 </div>
                 <div className="bg-slate-50 p-2 rounded text-xs text-slate-500 flex items-start gap-2">
                    <AlertCircle size={12} className="mt-0.5 shrink-0" />
                    <p>המערכת תומכת בקבצי CSV עם עמודות: שם, טלפון, כתובת.</p>
                 </div>
             </div>
          </div>
        </div>

        {/* List */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-right">
             <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
               <tr>
                 <th className="px-6 py-4">שם הספק</th>
                 <th className="px-6 py-4">טלפון</th>
                 <th className="px-6 py-4">כתובת</th>
                 <th className="px-6 py-4">פעולות</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-100">
               {suppliers.length === 0 ? (
                 <tr>
                   <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                     אין ספקים ברשימה עדיין.
                   </td>
                 </tr>
               ) : (
                 suppliers.map(sup => (
                   <tr key={sup.id} className="hover:bg-slate-50 transition-colors">
                     <td className="px-6 py-4 font-medium text-slate-900">{sup.name}</td>
                     <td className="px-6 py-4 text-slate-600 font-mono flex items-center gap-2">
                        <Phone size={14} className="text-slate-400"/>
                        {sup.phone}
                     </td>
                     <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400"/>
                        {sup.address || '-'}
                     </td>
                     <td className="px-6 py-4">
                       <button
                         onClick={() => onRemoveSupplier(sup.id)}
                         className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition-colors"
                         title="מחק ספק"
                       >
                         <Trash2 size={18} />
                       </button>
                     </td>
                   </tr>
                 ))
               )}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};