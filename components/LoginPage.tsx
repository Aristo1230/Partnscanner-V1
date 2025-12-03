
import React, { useState } from 'react';
import { Smartphone, LogIn, User, Search, ArrowLeft, ShieldCheck, ScanLine } from 'lucide-react';

interface LoginPageProps {
  onLoginPhone: (phone: string) => void;
  onLoginGoogle: () => void;
  onLoginGuest: () => void;
  onCustomerSearch: () => void;
  isClientMode?: boolean; // New prop to hide business features
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginPhone, onLoginGoogle, onLoginGuest, onCustomerSearch, isClientMode }) => {
  const [step, setStep] = useState<'welcome' | 'business_login' | 'sms_verify'>('welcome');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendSms = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 9) return;
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setStep('sms_verify');
    }, 1500);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code !== '1234') {
      alert('קוד שגוי. נסה 1234');
      return;
    }
    onLoginPhone(phone);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-fade-in border border-slate-200">
        
        {/* Brand Header - Clean White */}
        <div className="bg-white p-8 text-center border-b border-slate-50">
           <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-800 shadow-sm border border-slate-100">
             <ScanLine size={32} />
           </div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight">PartScanner</h1>
           <p className="text-slate-500 text-sm mt-1">השוואת מחירים לחלקי חילוף מהארץ והעולם</p>
        </div>

        <div className="p-6 md:p-8">
          
          {step === 'welcome' && (
            <div className="space-y-6 animate-fade-in">
                
                {/* Private Customer Card - HERO */}
                <button 
                  onClick={onCustomerSearch}
                  className="w-full p-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl shadow-lg shadow-orange-100 hover:shadow-xl hover:-translate-y-1 transition-all text-right group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-white/20 transition-colors"></div>
                  
                  <div className="relative z-10 flex items-center justify-between">
                      <div>
                          <div className="font-bold text-xl mb-1">לקוח פרטי?</div>
                          <div className="text-orange-100 text-sm">חפש חלק לרכב שלך בקלות &larr;</div>
                      </div>
                      <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                          <Search size={24} />
                      </div>
                  </div>
                </button>

                {!isClientMode && (
                <>
                    <div className="relative py-2">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                        <div className="relative flex justify-center text-xs uppercase tracking-widest"><span className="bg-white px-3 text-slate-400 font-medium">כניסה למערכת</span></div>
                    </div>

                    {/* Business Login Button */}
                    <button 
                    onClick={() => setStep('business_login')}
                    className="w-full p-4 bg-white border border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all flex items-center gap-4 group"
                    >
                    <div className="bg-slate-100 text-slate-600 p-3 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">
                        <Smartphone size={24} />
                    </div>
                    <div className="text-right">
                        <div className="font-bold text-slate-800">כניסת עסקים / ספקים</div>
                        <div className="text-xs text-slate-500">התחברות באמצעות מספר נייד</div>
                    </div>
                    </button>

                    {/* Quick Links */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <button 
                            onClick={onLoginGoogle}
                            className="py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-transparent hover:border-slate-200"
                        >
                            <span className="text-lg font-serif font-bold text-slate-800">G</span> כניסת גוגל
                        </button>
                        <button 
                            onClick={onLoginGuest}
                            className="py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-transparent hover:border-slate-200"
                        >
                            <User size={16} /> מצב אורח
                        </button>
                    </div>
                </>
                )}
            </div>
          )}

          {step === 'business_login' && !isClientMode && (
            <div className="animate-fade-in">
              <button onClick={() => setStep('welcome')} className="flex items-center gap-1 text-slate-400 text-sm hover:text-slate-600 mb-6 transition-colors">
                  <ArrowLeft size={16} /> חזרה
              </button>
              
              <h2 className="text-xl font-bold text-slate-800 mb-2">ברוכים השבים!</h2>
              <p className="text-slate-500 mb-6 text-sm">הזן את מספר הטלפון שלך להתחברות</p>

              <form onSubmit={handleSendSms} className="space-y-4">
                  <div className="relative">
                    <input 
                      type="tel" 
                      required
                      placeholder="050-0000000"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-slate-400 focus:bg-white outline-none text-left ltr text-lg font-medium transition-all"
                      dir="ltr"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      autoFocus
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 right-4 text-slate-400">
                        <Smartphone size={20} />
                    </div>
                  </div>
                <button 
                  type="submit" 
                  disabled={isLoading || phone.length < 9}
                  className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isLoading ? 'שולח קוד...' : 'שלח קוד אימות'}
                </button>
              </form>
            </div>
          )}

          {step === 'sms_verify' && (
            <form onSubmit={handleVerifyCode} className="space-y-6 animate-fade-in text-center">
               <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-100">
                   <ShieldCheck size={32} />
               </div>
               
               <div>
                 <h3 className="text-xl font-bold text-slate-800">קוד אימות</h3>
                 <p className="text-sm text-slate-500 mt-1">שלחנו קוד למספר <span className="font-mono font-bold text-slate-700">{phone}</span></p>
               </div>
               
               <input 
                  type="text" 
                  maxLength={4}
                  required
                  placeholder="0000"
                  className="w-full px-4 py-5 border border-slate-200 rounded-xl focus:border-slate-400 outline-none text-center text-4xl tracking-[0.5em] font-bold text-slate-800"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  autoFocus
                />
                
                <button 
                  type="submit" 
                  className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-sm"
                >
                  כניסה למערכת
                </button>
                
                <div className="text-sm">
                   <span className="text-slate-400">לא קיבלת? </span>
                   <button type="button" onClick={() => setStep('business_login')} className="text-slate-700 font-medium hover:underline">נסה שוב</button>
                   <div className="text-xs text-slate-300 mt-2 font-mono">קוד להדגמה: 1234</div>
                </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
