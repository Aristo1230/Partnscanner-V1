import React, { useState, useEffect } from 'react';
import { Car, Search, Loader2, ArrowRight, CheckCircle2, MessageCircle, Save, Home, RotateCcw, Clock, Users, ArrowUp, ArrowDown, ArrowLeft } from 'lucide-react';
import { QuoteCard } from './QuoteCard';
import { RequestItem, ExternalPartItem } from '../types';
import { searchGlobalParts } from '../services/globalSearchService';
import { UnifiedComparison } from './UnifiedComparison';

interface CustomerSearchWizardProps {
  onBack: () => void;
  onSubmitRequest: (carModel: string, partName: string, phone?: string) => RequestItem;
  onUpdateRequest: (reqId: string, data: Partial<RequestItem>) => void;
  existingRequest?: RequestItem; // If customer already submitted
  customerName?: string;
  userCity?: string;
}

export const CustomerSearchWizard: React.FC<CustomerSearchWizardProps> = ({ onBack, onSubmitRequest, onUpdateRequest, existingRequest, customerName, userCity }) => {
  const [step, setStep] = useState(existingRequest ? 3 : 1);
  const [licensePlate, setLicensePlate] = useState('');
  const [isLoadingCar, setIsLoadingCar] = useState(false);
  const [carDetails, setCarDetails] = useState('');
  const [partName, setPartName] = useState('');
  const [directions, setDirections] = useState<string[]>([]);
  
  // Local state just for Step 3 phone input
  const [tempPhone, setTempPhone] = useState('');

  const [currentRequest, setCurrentRequest] = useState<RequestItem | undefined>(existingRequest);
  
  // External Global Data
  const [externalItems, setExternalItems] = useState<ExternalPartItem[]>([]);
  const [isLoadingExternal, setIsLoadingExternal] = useState(false);

  // Load Global items when entering step 3
  const requestToDisplay = existingRequest || currentRequest;
  
  useEffect(() => {
    if (step === 3 && requestToDisplay) {
        const fetchGlobalParts = async () => {
            setIsLoadingExternal(true);
            try {
                // Use the new Global Aggregator Service
                const results = await searchGlobalParts(requestToDisplay.partName, requestToDisplay.carModel);
                setExternalItems(results);
            } catch (e) { console.error(e); }
            finally { setIsLoadingExternal(false); }
        };
        fetchGlobalParts();
    }
  }, [step, requestToDisplay?.id]);

  const fetchCarDetails = async () => {
    if (!licensePlate || licensePlate.length < 5) return;
    
    setIsLoadingCar(true);
    try {
      // Resource ID for Private and Commercial Vehicles from data.gov.il
      const resourceId = '053cea08-09bc-40ec-8f7a-156f0677aff3';
      const url = `https://data.gov.il/api/3/action/datastore_search?resource_id=${resourceId}&q=${licensePlate}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success && data.result.records && data.result.records.length > 0) {
        const record = data.result.records.find((r: any) => String(r.mispar_rechev) === licensePlate) || data.result.records[0];
        
        // Extra details for better matching
        const trimLevel = record.ramat_gimur ? ` ${record.ramat_gimur}` : '';
        const engine = record.nefach_manoa ? ` ${record.nefach_manoa}cc` : '';

        const fullName = `${record.tozeret_nm || ''} ${record.kinuy_mishari || ''}${trimLevel}${engine} (${record.shnat_yitzur || ''})`.trim();
        setCarDetails(fullName);
      } else {
        alert('לא נמצא רכב, אנא הזן ידנית');
        setCarDetails('רכב לא מזוהה - הזן ידנית');
      }
    } catch (error) {
      console.error("Error", error);
    } finally {
      setIsLoadingCar(false);
    }
  };

  const handleCreateRequest = () => {
      // Append directions to part name
      const fullPartName = directions.length > 0 
        ? `${partName} (${directions.join(' ')})`
        : partName;

      // Pass empty string for phone initially
      const req = onSubmitRequest(carDetails, fullPartName, '');
      setCurrentRequest(req);
      setStep(3);
  };

  const handleUpdatePhone = () => {
    if (tempPhone && requestToDisplay) {
        onUpdateRequest(requestToDisplay.id, { customerPhone: tempPhone });
    }
  };

  const handleNewSearch = () => {
      setStep(1);
      setLicensePlate('');
      setPartName('');
      setDirections([]);
      setCarDetails('');
      setTempPhone('');
      setCurrentRequest(undefined);
      setExternalItems([]);
  };

  const toggleDirection = (dir: string) => {
    if (directions.includes(dir)) {
      setDirections(directions.filter(d => d !== dir));
    } else {
      setDirections([...directions, dir]);
    }
  };

  const DirectionButton = ({ label, icon: Icon, value }: { label: string, icon: any, value: string }) => {
      const isSelected = directions.includes(value);
      return (
          <button
            onClick={() => toggleDirection(value)}
            className={`flex items-center justify-center gap-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all ${
                isSelected 
                ? 'bg-slate-800 text-white border-slate-800 shadow-md transform scale-105' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
      );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4">
        
        {/* Header */}
        <div className="w-full max-w-3xl flex items-center justify-between mb-8">
            <button 
                onClick={onBack} 
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all border border-slate-200"
            >
                <Home size={18} />
                <span className="font-medium text-sm">תפריט ראשי</span>
            </button>
            <div className="text-right">
                <h1 className="text-xl font-bold text-slate-800">
                    {customerName ? `היי, ${customerName}` : 'חיפוש חלקים ללקוח פרטי'}
                </h1>
                {customerName && <p className="text-xs text-slate-500">אזור אישי</p>}
            </div>
            <div className="w-10"></div>
        </div>

        <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden p-6 md:p-8">
            
            {/* Step 1: License Plate */}
            {step === 1 && (
                <div className="space-y-6 animate-fade-in text-center">
                    <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Car size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">מה מספר הרכב שלך?</h2>
                    <p className="text-slate-500">אנו נאמת את פרטי הרכב מול משרד התחבורה</p>

                    <div className="max-w-xs mx-auto relative">
                        <input
                            type="text"
                            maxLength={8}
                            className="w-full px-4 py-4 rounded-lg border-4 border-yellow-400 bg-yellow-50 text-slate-900 font-mono text-3xl font-bold tracking-widest text-center focus:ring-4 focus:ring-yellow-200 outline-none"
                            placeholder="12345678"
                            value={licensePlate}
                            onChange={(e) => setLicensePlate(e.target.value.replace(/\D/g, ''))}
                        />
                        <div className="text-xs font-bold text-slate-400 mt-2">IL ישראל</div>
                    </div>

                    <div className="space-y-4">
                        <button
                            onClick={fetchCarDetails}
                            disabled={isLoadingCar || licensePlate.length < 5}
                            className="w-full py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                        >
                            {isLoadingCar ? <Loader2 size={20} className="animate-spin" /> : 'אשר מספר רכב'}
                        </button>
                    </div>

                    {carDetails && (
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100 animate-fade-in mt-4">
                            <div className="text-sm text-green-600 font-medium mb-1">רכב זוהה בהצלחה:</div>
                            <div className="text-xl font-bold text-green-800">{carDetails}</div>
                            <button 
                                onClick={() => setStep(2)}
                                className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 w-full"
                            >
                                זה הרכב שלי, המשך &larr;
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Step 2: Part Name Only */}
            {step === 2 && (
                <div className="space-y-6 animate-fade-in text-center">
                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">איזה חלק אתה מחפש?</h2>
                    <p className="text-slate-500">עבור: {carDetails}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
                        <DirectionButton label="ימין" value="ימין" icon={ArrowRight} />
                        <DirectionButton label="שמאל" value="שמאל" icon={ArrowLeft} />
                        <DirectionButton label="קדימה" value="קדימה" icon={ArrowUp} />
                        <DirectionButton label="אחורה" value="אחורה" icon={ArrowDown} />
                    </div>

                    <input
                        autoFocus
                        type="text"
                        className="w-full px-4 py-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none text-lg text-center"
                        placeholder="לדוגמה: פנס ראשי, מראה, פגוש..."
                        value={partName}
                        onChange={(e) => setPartName(e.target.value)}
                    />
                    
                    {directions.length > 0 && (
                        <p className="text-sm text-blue-600 font-medium">
                            * יתווסף לחיפוש: {directions.join(', ')}
                        </p>
                    )}

                    <div className="flex gap-4 pt-4">
                        <button onClick={() => setStep(1)} className="flex-1 py-3 text-slate-500 hover:bg-slate-50 rounded-xl">חזור</button>
                        <button
                            onClick={handleCreateRequest}
                            disabled={!partName}
                            className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-200"
                        >
                            חפש הצעות מספקים
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Results & Comparison */}
            {step === 3 && requestToDisplay && (
                <div className="space-y-8 animate-fade-in">
                    
                    {/* Live Status Box */}
                    <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden relative">
                         {/* Status Header */}
                         {requestToDisplay.quotes.length === 0 ? (
                            <>
                                <div className="absolute top-0 left-0 w-full h-1 bg-blue-50 overflow-hidden">
                                     <div className="h-full bg-blue-500 w-1/3 animate-[translateX(300%)]"></div>
                                </div>
                                <div className="p-8 text-center relative">
                                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                                        <div className="absolute inset-0 border-4 border-blue-100 rounded-full animate-ping opacity-75"></div>
                                        <Loader2 size={40} className="text-blue-600 animate-spin relative z-10" />
                                    </div>

                                    <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3 animate-pulse">
                                        הבקשה הופצה לספקים בישראל!
                                    </h2>
                                    
                                    <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-slate-600 mb-6">
                                        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                                            <Users size={18} className="text-blue-500" />
                                            <span>נשלח ל-50+ ספקים</span>
                                        </div>
                                        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                                            <Clock size={18} className="text-orange-500" />
                                            <span>זמן מענה ממוצע: 4 דקות</span>
                                        </div>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 max-w-lg mx-auto transform hover:scale-105 transition-transform duration-300">
                                        <p className="text-blue-800 font-bold flex items-center justify-center gap-2 text-lg">
                                            ⏳ שווה להמתין!
                                        </p>
                                        <p className="text-blue-700 text-sm mt-1">
                                            ספקים בודקים מלאי כעת. הצעות אטרקטיביות מישראל יופיעו כאן אוטומטית (או בוואצאפ).
                                        </p>
                                    </div>
                                </div>
                            </>
                         ) : (
                            <div className="p-8 text-center bg-green-50 border-b border-green-100">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                                    <CheckCircle2 size={32} />
                                </div>
                                <h2 className="text-2xl font-bold text-green-800 mb-2">
                                    התקבלו {requestToDisplay.quotes.length} הצעות מישראל!
                                </h2>
                                <p className="text-green-700">השווה את המחירים למטה</p>
                            </div>
                         )}
                    </div>

                    {/* Notification Logic */}
                    {!requestToDisplay.customerPhone && (
                        <div className="bg-gradient-to-r from-slate-100 to-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-4 text-center md:text-right">
                            <div className="bg-[#25D366]/10 p-3 rounded-full text-[#25D366]">
                                <MessageCircle size={24} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-800">אל תחכה כאן! קבל עדכון לנייד</h3>
                                <p className="text-xs text-slate-500">נשלח לך הודעה בוואצאפ ברגע שתתקבל הצעת מחיר</p>
                            </div>
                            <div className="flex gap-2 w-full md:w-auto">
                                <input
                                    type="tel"
                                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#25D366] outline-none text-center ltr min-w-[140px]"
                                    dir="ltr"
                                    placeholder="050-0000000"
                                    value={tempPhone}
                                    onChange={(e) => setTempPhone(e.target.value)}
                                />
                                <button 
                                    onClick={handleUpdatePhone}
                                    disabled={tempPhone.length < 9}
                                    className="px-4 py-2 bg-[#25D366] text-white rounded-lg hover:bg-[#1fb855] font-medium disabled:opacity-50 shadow-sm whitespace-nowrap"
                                >
                                    עדכן אותי
                                </button>
                            </div>
                        </div>
                    )}

                    {/* UNIFIED COMPARISON - NOW GLOBAL */}
                    <div className="mt-8">
                        <UnifiedComparison 
                            localQuotes={requestToDisplay.quotes}
                            ebayItems={externalItems} // Pass the global items
                            isLoadingEbay={isLoadingExternal}
                            carModel={requestToDisplay.carModel} // Passed for AI Fitment Check
                            userCity={userCity}
                        />
                    </div>

                    <div className="pt-8 flex justify-center border-t mt-8">
                        <button 
                            onClick={handleNewSearch}
                            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors px-6 py-2 rounded-full hover:bg-slate-50 font-medium"
                        >
                            <RotateCcw size={18} />
                            בצע חיפוש חדש
                        </button>
                    </div>
                </div>
            )}

        </div>
    </div>
  );
};