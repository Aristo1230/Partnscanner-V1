
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { NewRequestForm } from './components/NewRequestForm';
import { RequestDetail } from './components/RequestDetail';
import { SupplierBoard } from './components/SupplierBoard';
import { SupplierManager } from './components/SupplierManager';
import { SupplierWizardForm } from './components/SupplierWizardForm';
import { LoginPage } from './components/LoginPage';
import { OnboardingWizard } from './components/OnboardingWizard';
import { CustomerSearchWizard } from './components/CustomerSearchWizard';
import { RequestItem, Quote, Supplier, UserProfile, BusinessType } from './types';
import { ArrowLeft, Search } from 'lucide-react';

// Default suppliers for first-time use
const DEFAULT_SUPPLIERS: Supplier[] = [
  { id: '1', name: 'חלפי המרכז', phone: '0501234567', address: 'המסגר 12, תל אביב' },
  { id: '2', name: 'מוסך דוד', phone: '0529876543', address: 'האומן 4, ירושלים' },
  { id: '3', name: 'רון אריס', phone: '0523694301', address: 'שנקר 14, הרצליה פיתוח' },
  { id: '4', name: 'מוסך עסילה', phone: '058-680-7675', address: 'דרך חברון 100, ירושלים' }
];

// Robust Safe UUID that works in all environments (even without crypto)
const safeUUID = () => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch (e) {
    // Fallback if crypto access fails
  }
  return 'id_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
};

const App: React.FC = () => {
  // --- AUTH STATE ---
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
     try {
       const saved = localStorage.getItem('autoquote_user');
       if (!saved) return null;
       const parsed = JSON.parse(saved);
       // Basic validation to ensure it's an object
       if (parsed && typeof parsed === 'object') {
           return parsed;
       }
       return null;
     } catch(e) { 
         console.warn("User state corrupted, resetting");
         return null; 
     }
  });

  const [view, setView] = useState<'dashboard' | 'new_request' | 'detail' | 'supplier_board' | 'suppliers_list' | 'customer_search'>('dashboard');
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [directBidRequest, setDirectBidRequest] = useState<RequestItem | null>(null);
  const [managerPhoneForBid, setManagerPhoneForBid] = useState<string | null>(null); 
  const [searchTerm, setSearchTerm] = useState('');
  const [bidSupplierName, setBidSupplierName] = useState<string | null>(null);
  
  const [customerRequestId, setCustomerRequestId] = useState<string | null>(null);
  
  // CLIENT APP MODE
  const [isClientMode, setIsClientMode] = useState(false);

  // --- DATA LOADING ---

  const [requests, setRequests] = useState<RequestItem[]>(() => {
    let initialRequests: RequestItem[] = [];
    try {
      const saved = localStorage.getItem('autoquote_requests');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
            // Robust hydration to prevent crashes from malformed data
            initialRequests = parsed
              .filter((req: any) => req && typeof req === 'object' && req.id) // Strict filter
              .map((req: any) => ({
                ...req,
                dateCreated: new Date(req.dateCreated || Date.now()),
                quotes: (Array.isArray(req.quotes) ? req.quotes : []).map((q: any) => ({
                  ...q,
                  timestamp: new Date(q.timestamp || Date.now())
                }))
              }));
        }
      }
    } catch (e) {
      console.error("Failed to load requests from storage, resetting", e);
      initialRequests = [];
    }

    // --- TEST DATA INJECTION ---
    const TEST_ID = 'test-passat-2008';
    // Ensure initialRequests is an array before using .some
    if (!Array.isArray(initialRequests)) initialRequests = [];
    
    if (!initialRequests.some(r => r.id === TEST_ID)) {
        const testReq: RequestItem = {
            id: TEST_ID,
            customerName: 'בדיקת מערכת (טסט)',
            carModel: 'פולקסווגן פאסאט 2008',
            partName: 'קרטר לגיר',
            status: 'new',
            dateCreated: new Date(), 
            quotes: []
        };
        return [testReq, ...initialRequests];
    }

    return initialRequests;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    try {
      const saved = localStorage.getItem('autoquote_suppliers');
      const loaded = saved ? JSON.parse(saved) : DEFAULT_SUPPLIERS;
      // Ensure existing items have an address field if missing
      return Array.isArray(loaded) ? loaded.map((s: any) => ({...s, address: s.address || 'לא צוינה כתובת'})) : DEFAULT_SUPPLIERS;
    } catch (e) {
      return DEFAULT_SUPPLIERS;
    }
  });

  // --- PERSISTENCE EFFECTS ---

  useEffect(() => {
    try {
        if (currentUser) {
            localStorage.setItem('autoquote_user', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('autoquote_user');
        }
    } catch(e) { console.error("Storage error", e); }
  }, [currentUser]);

  useEffect(() => {
    try {
        localStorage.setItem('autoquote_requests', JSON.stringify(requests));
    } catch(e) { console.error("Storage error", e); }
  }, [requests]);

  useEffect(() => {
    try {
        localStorage.setItem('autoquote_suppliers', JSON.stringify(suppliers));
    } catch(e) { console.error("Storage error", e); }
  }, [suppliers]);

  // Scroll top when view changes
  useEffect(() => {
      window.scrollTo(0, 0);
  }, [view, directBidRequest]);

  // --- DEEP LINK LOGIC ---

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const appType = params.get('app');
    const reqId = params.get('requestId');
    const mgrPhone = params.get('mgr');
    const supName = params.get('supName');

    // Handle Client App Mode
    if (appType === 'client') {
        setIsClientMode(true);
        // If user not logged in, we stay on login page but it will show only client option
        // If logged in as customer, we go to search
        if (currentUser?.businessType === 'private_customer') {
            setView('customer_search');
        }
    }

    if (mgrPhone) {
        setManagerPhoneForBid(mgrPhone);
    }
    if (supName) {
        setBidSupplierName(supName);
    }

    if (mode === 'bid' && reqId) {
      const foundRequest = requests.find(r => r.id === reqId);
      if (foundRequest) {
        setDirectBidRequest(foundRequest);
      } else {
         const car = params.get('car');
         const part = params.get('part');
         if (car && part) {
             setDirectBidRequest({
                 id: reqId,
                 carModel: car,
                 partName: part,
                 customerName: 'External Request',
                 status: 'new',
                 dateCreated: new Date(),
                 quotes: []
             } as RequestItem);
         }
      }
    }
  }, [requests]); // Only depend on requests to avoid loops


  // --- AUTH HANDLERS ---

  const handleLoginPhone = (phone: string) => {
    const newUser: UserProfile = {
      id: safeUUID(),
      phone: phone,
      name: '', 
      businessType: 'garage',
      isProfileComplete: false,
      isGuest: false
    };
    setCurrentUser(newUser);
  };

  const handleLoginGoogle = () => {
    const newUser: UserProfile = {
      id: safeUUID(),
      name: 'Google User', 
      businessType: 'garage',
      isProfileComplete: false,
      isGuest: false
    };
    setCurrentUser(newUser);
  };

  const handleLoginGuest = () => {
    const guestUser: UserProfile = {
      id: 'guest',
      name: 'אורח',
      businessType: 'guest',
      isProfileComplete: true,
      isGuest: true
    };
    setCurrentUser(guestUser);
    setView('dashboard');
  };

  const handleCustomerSearchStart = () => {
      const customerUser: UserProfile = {
          id: 'private_customer_' + safeUUID(),
          name: 'לקוח פרטי',
          businessType: 'private_customer',
          isProfileComplete: true,
          isGuest: true
      };
      setCurrentUser(customerUser);
      setView('customer_search');
  };

  const handleOnboardingComplete = (data: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...data };
    setCurrentUser(updatedUser);
    
    if (updatedUser.businessType === 'supplier') {
      setView('supplier_board');
    } else if (updatedUser.businessType === 'private_customer') {
      setView('customer_search');
    } else {
      setView('dashboard');
    }
  };

  const handleLogout = () => {
    if (confirm('האם לצאת מהמערכת?')) {
      setCurrentUser(null);
      // If client mode, reload page to reset to client login
      if (isClientMode) {
          window.location.reload();
      } else {
          setView('dashboard');
      }
    }
  };


  // --- APP LOGIC ---

  const handleCreateRequest = (reqData: { customerName: string; carModel: string; partName: string }) => {
    const newReq: RequestItem = {
      id: safeUUID(),
      ...reqData,
      status: 'new',
      dateCreated: new Date(),
      quotes: []
    };
    setRequests([newReq, ...requests]);
    setView('dashboard');
  };

  const handleCustomerCreateRequest = (carModel: string, partName: string, phone?: string): RequestItem => {
      const newReq: RequestItem = {
          id: safeUUID(),
          customerName: (currentUser?.name && currentUser.name !== 'לקוח פרטי') ? currentUser.name : 'לקוח פרטי (אינטרנט)',
          customerPhone: phone || currentUser?.phone,
          carModel,
          partName,
          status: 'new',
          dateCreated: new Date(),
          quotes: []
      };
      setRequests([newReq, ...requests]);
      setCustomerRequestId(newReq.id);
      return newReq;
  };

  const handleUpdateRequest = (reqId: string, updates: Partial<RequestItem>) => {
    setRequests(prev => prev.map(r => 
      r.id === reqId ? { ...r, ...updates } : r
    ));
  };

  const handleSelectRequest = (id: string) => {
    setActiveRequestId(id);
    setView('detail');
  };

  const handleSimulateBid = (reqId: string) => {
     const req = requests.find(r => r.id === reqId);
     if (req) {
         setDirectBidRequest(req);
     }
  };

  const handleUpdateQuotes = (reqId: string, quotes: Quote[]) => {
    setRequests(prev => prev.map(r => 
      r.id === reqId ? { ...r, quotes: quotes, status: quotes.length > 0 ? 'pending' : 'new' } : r
    ));
  };

  const handleSupplierSubmitQuote = (reqId: string, quoteData: Omit<Quote, 'id' | 'timestamp'>) => {
    const newQuote: Quote = {
      ...quoteData,
      id: safeUUID(),
      timestamp: new Date()
    };
    
    // Attempt to find request locally
    const requestExists = requests.some(r => r.id === reqId);

    if (requestExists) {
        setRequests(prev => prev.map(r => {
          if (r.id === reqId) {
            return {
              ...r,
              quotes: [...r.quotes, newQuote],
              status: 'pending' 
            };
          }
          return r;
        }));
    } else {
        // External Supplier flow
        let targetPhone = managerPhoneForBid;
        if (!targetPhone) targetPhone = ''; 

        const msg = `היי, הנה הצעת מחיר עבור ${directBidRequest?.carModel}:\nחלק: ${directBidRequest?.partName}\nספק: ${quoteData.supplierName}\n---\nמחיר: ${quoteData.pricePart}₪\nמצב: ${quoteData.condition}\nמשלוח: ${quoteData.hasShipping ? 'כן' : 'לא'}`;
        
        const waLink = `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`;
        
        window.open(waLink, '_blank');
        alert("תודה! הנתונים מועברים למנהל בוואצאפ.");
        return;
    }
    
    window.history.replaceState({}, '', window.location.pathname);
    setDirectBidRequest(null);
    setBidSupplierName(null);

    // Navigation logic
    if (currentUser && (currentUser.businessType === 'garage' || currentUser.businessType === 'body_shop')) {
        alert("ההצעה נשמרה בהצלחה (מצב סימולציה)");
        setActiveRequestId(reqId);
        setView('detail');
    } 
    else if (!currentUser || currentUser.businessType === 'guest') {
         alert("תודה! ההצעה שלך נשלחה בהצלחה.");
         const newSupplierUser: UserProfile = {
             id: 'sup_' + safeUUID(),
             name: quoteData.supplierName,
             businessType: 'supplier',
             isProfileComplete: true,
             isGuest: true
         };
         setCurrentUser(newSupplierUser);
         setView('supplier_board');
    }
    else {
         alert("ההצעה נשלחה בהצלחה!");
         setView('supplier_board');
    }
  };

  const handleUpdateAnalysis = (reqId: string, analysis: string) => {
    setRequests(prev => prev.map(r => 
      r.id === reqId ? { ...r, aiAnalysis: analysis } : r
    ));
  };

  const handleAddSupplier = (sup: Omit<Supplier, 'id'>) => {
      setSuppliers([...suppliers, { ...sup, id: safeUUID() }]);
  };
  const handleRemoveSupplier = (id: string) => {
      setSuppliers(suppliers.filter(s => s.id !== id));
  };


  const filteredRequests = requests.filter(r => 
    r.customerName.includes(searchTerm) || 
    r.carModel.includes(searchTerm) ||
    r.id.includes(searchTerm)
  );

  const activeRequest = requests.find(r => r.id === activeRequestId);
  const activeCustomerRequest = requests.find(r => r.id === customerRequestId);


  if (directBidRequest) {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <SupplierWizardForm
                requestId={directBidRequest.id}
                partName={directBidRequest.partName}
                carModel={directBidRequest.carModel}
                initialSupplierName={bidSupplierName || undefined}
                onSubmit={(q) => handleSupplierSubmitQuote(directBidRequest.id, q)}
                onCancel={() => {
                    setDirectBidRequest(null);
                    window.history.replaceState({}, '', window.location.pathname);
                    if (currentUser && currentUser.businessType !== 'supplier' && currentUser.businessType !== 'guest') {
                        setView('detail');
                    } else {
                        setView('supplier_board');
                    }
                }}
            />
        </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginPage 
        onLoginPhone={handleLoginPhone}
        onLoginGoogle={handleLoginGoogle}
        onLoginGuest={handleLoginGuest}
        onCustomerSearch={handleCustomerSearchStart}
        isClientMode={isClientMode}
      />
    );
  }

  if (!currentUser.isProfileComplete) {
    return (
      <OnboardingWizard 
        initialPhone={currentUser.phone}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const renderContent = () => {
    switch (view) {
      case 'customer_search':
          return (
              <CustomerSearchWizard 
                onBack={() => { 
                    if (isClientMode) {
                        setCurrentUser(null); // Just logout to start over
                    } else {
                        setCurrentUser(null); 
                        setView('dashboard'); 
                    }
                }}
                onSubmitRequest={handleCustomerCreateRequest}
                onUpdateRequest={handleUpdateRequest}
                existingRequest={activeCustomerRequest}
                customerName={currentUser.name !== 'לקוח פרטי' ? currentUser.name : undefined}
                userCity={currentUser.city}
              />
          );

      case 'suppliers_list':
        return (
            <SupplierManager 
                suppliers={suppliers} 
                onAddSupplier={handleAddSupplier} 
                onRemoveSupplier={handleRemoveSupplier} 
            />
        );

      case 'supplier_board':
        return (
          <SupplierBoard 
            requests={requests} 
            onSubmitQuote={handleSupplierSubmitQuote}
          />
        );

      case 'new_request':
        return (
          <NewRequestForm 
            onSubmit={handleCreateRequest} 
            onCancel={() => setView('dashboard')} 
          />
        );
      
      case 'detail':
        if (!activeRequest) return <div>בקשה לא נמצאה</div>;
        return (
          <RequestDetail 
            request={activeRequest} 
            suppliers={suppliers}
            userCity={currentUser.city}
            onBack={() => setView('dashboard')}
            onUpdateQuotes={handleUpdateQuotes}
            onUpdateAnalysis={handleUpdateAnalysis}
            onSimulateBid={() => handleSimulateBid(activeRequest.id)}
          />
        );

      case 'dashboard':
      default:
        // Double check client mode
        if (isClientMode || currentUser.businessType === 'private_customer') {
            setView('customer_search');
            return null;
        }

        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  שלום, {currentUser.name}
                  {currentUser.isGuest && <span className="text-xs font-normal text-slate-500 mr-2">(אורח)</span>}
                </h2>
                <p className="text-slate-500">
                   {currentUser.businessType === 'supplier' ? 'לוח מכרזים להגשת הצעות' : 'נהל את כל בקשות הרכש במקום אחד'}
                </p>
              </div>
              
              <div className="flex gap-2">
                 <button onClick={handleLogout} className="text-sm text-red-500 hover:bg-red-50 px-3 py-2 rounded">התנתק</button>
                 <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                    type="text" 
                    placeholder="חיפוש לפי לקוח/רכב..." 
                    className="pl-4 pr-10 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    />
                 </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">לקוח</th>
                      <th className="px-6 py-4">רכב</th>
                      <th className="px-6 py-4">חלק מבוקש</th>
                      <th className="px-6 py-4">הצעות</th>
                      <th className="px-6 py-4">סטטוס</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          לא נמצאו בקשות. צור בקשה חדשה כדי להתחיל.
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map(req => (
                        <tr key={req.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4 font-medium text-slate-900">{req.customerName}</td>
                          <td className="px-6 py-4 text-slate-600">{req.carModel}</td>
                          <td className="px-6 py-4 text-slate-600">{req.partName}</td>
                          <td className="px-6 py-4">
                             <span className="bg-slate-100 px-2 py-1 rounded text-slate-600 font-medium">
                               {req.quotes.length}
                             </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              req.status === 'new' ? 'bg-blue-50 text-blue-700' : 
                              req.status === 'completed' ? 'bg-green-50 text-green-700' :
                              'bg-amber-50 text-amber-700'
                            }`}>
                              {req.status === 'new' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>}
                              {req.status === 'new' ? 'חדש' : 'בטיפול'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-left">
                            <button 
                              onClick={() => handleSelectRequest(req.id)}
                              className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-auto"
                            >
                              פרטים
                              <ArrowLeft size={16} />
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
    }
  };

  return (
    <Layout activeView={view as any} onChangeView={(v) => { setView(v); setDirectBidRequest(null); }} isClientMode={isClientMode}>
      {renderContent()}
    </Layout>
  );
};

export default App;
