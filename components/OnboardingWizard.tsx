

import React, { useState } from 'react';
import { UserProfile, BusinessType } from '../types';
import { Briefcase, Wrench, Store, ArrowRight, User, ShoppingBag } from 'lucide-react';

interface OnboardingWizardProps {
  initialPhone?: string;
  onComplete: (profileData: Partial<UserProfile>) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ initialPhone, onComplete }) => {
  const [step, setStep] = useState(1);
  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');

  const handleNext = () => {
    if (step === 3) {
      onComplete({
        name,
        businessType: businessType!,
        city,
        phone: initialPhone,
        isProfileComplete: true
      });
    } else {
      setStep(prev => prev + 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <h2 className="text-2xl font-bold text-slate-800">ברוכים הבאים! מי אתם?</h2>
            <p className="text-slate-500">בחרו את סוג העסק כדי שנתאים לכם את המערכת</p>
            
            <div className="grid gap-4 mt-6">
              <button 
                onClick={() => { setBusinessType('garage'); handleNext(); }}
                className="p-6 border-2 border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group text-right flex items-center gap-4"
              >
                <div className="bg-blue-100 p-3 rounded-full text-blue-600 group-hover:scale-110 transition-transform">
                  <Wrench size={24} />
                </div>
                <div>
                  <div className="font-bold text-lg text-slate-800">מוסך</div>
                  <div className="text-sm text-slate-500">ניהול רכש ותיקונים</div>
                </div>
              </button>

              <button 
                onClick={() => { setBusinessType('body_shop'); handleNext(); }}
                className="p-6 border-2 border-slate-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all group text-right flex items-center gap-4"
              >
                 <div className="bg-purple-100 p-3 rounded-full text-purple-600 group-hover:scale-110 transition-transform">
                  <Briefcase size={24} />
                </div>
                <div>
                  <div className="font-bold text-lg text-slate-800">פחח / עבודות גוף</div>
                  <div className="text-sm text-slate-500">הזמנת חלקי פח ופלסטיקה</div>
                </div>
              </button>

              <button 
                onClick={() => { setBusinessType('supplier'); handleNext(); }}
                className="p-6 border-2 border-slate-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group text-right flex items-center gap-4"
              >
                 <div className="bg-green-100 p-3 rounded-full text-green-600 group-hover:scale-110 transition-transform">
                  <Store size={24} />
                </div>
                <div>
                  <div className="font-bold text-lg text-slate-800">ספק חלפים / פירוקיה</div>
                  <div className="text-sm text-slate-500">קבלת בקשות ומתן הצעות</div>
                </div>
              </button>

              <button 
                onClick={() => { setBusinessType('private_customer'); handleNext(); }}
                className="p-6 border-2 border-slate-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all group text-right flex items-center gap-4"
              >
                 <div className="bg-orange-100 p-3 rounded-full text-orange-600 group-hover:scale-110 transition-transform">
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <div className="font-bold text-lg text-slate-800">לקוח פרטי</div>
                  <div className="text-sm text-slate-500">חיפוש חלק לרכב האישי</div>
                </div>
              </button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <h2 className="text-2xl font-bold text-slate-800">מה השם שלך?</h2>
            <div className="relative max-w-sm mx-auto">
              <input 
                autoFocus
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ישראל ישראלי"
                className="w-full p-4 border-2 border-slate-200 rounded-xl text-center text-lg focus:border-blue-500 outline-none"
              />
            </div>
            <button 
              disabled={!name}
              onClick={handleNext}
              className="w-full max-w-sm mx-auto py-3 bg-blue-600 text-white rounded-xl font-bold disabled:opacity-50 hover:bg-blue-700 transition-all"
            >
              המשך
            </button>
            <button onClick={() => setStep(1)} className="block mx-auto text-slate-400 mt-4 text-sm">חזור</button>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 animate-fade-in text-center">
             <h2 className="text-2xl font-bold text-slate-800">מאיזו עיר אתה?</h2>
             <div className="relative max-w-sm mx-auto">
              <input 
                autoFocus
                type="text" 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="לדוגמה: תל אביב"
                className="w-full p-4 border-2 border-slate-200 rounded-xl text-center text-lg focus:border-blue-500 outline-none"
              />
            </div>
            <button 
              disabled={!city}
              onClick={handleNext}
              className="w-full max-w-sm mx-auto py-3 bg-blue-600 text-white rounded-xl font-bold disabled:opacity-50 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
            >
              סיים הרשמה
            </button>
            <button onClick={() => setStep(2)} className="block mx-auto text-slate-400 mt-4 text-sm">חזור</button>
          </div>
        );
      
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-8 relative">
        
        <div className="mb-8 flex justify-center">
           <div className="flex gap-2">
             <div className={`h-2 w-8 rounded-full transition-all ${step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
             <div className={`h-2 w-8 rounded-full transition-all ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
             <div className={`h-2 w-8 rounded-full transition-all ${step >= 3 ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
           </div>
        </div>

        {renderStep()}

      </div>
    </div>
  );
};