
import { GoogleGenAI } from "@google/genai";
import { RequestItem, Quote, CompatibilityResult } from "../types";

// Lazy initialization holder
let aiClient: GoogleGenAI | null = null;

// Safe accessor for API Key that won't crash browsers
const getApiKey = (): string => {
  try {
    // @ts-ignore - process might not be defined in browser
    if (typeof process !== 'undefined' && process && process.env && process.env.API_KEY) {
      // @ts-ignore
      return process.env.API_KEY;
    }
  } catch (e) {
    // Safe to ignore reference errors
  }
  return '';
};

const getAiClient = () => {
    if (aiClient) return aiClient;
    
    const apiKey = getApiKey();
    if (!apiKey) return null;

    try {
        aiClient = new GoogleGenAI({ apiKey });
        return aiClient;
    } catch (e) {
        console.warn("Failed to initialize GoogleGenAI client (possibly missing key).");
        return null;
    }
};

const handleGeminiError = (error: any, context: string) => {
    const msg = error?.message || '';
    if (error?.status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('exhausted')) {
        console.warn(`[AutoQuote AI] Quota limit reached in ${context}.`);
        return 'QUOTA_EXCEEDED';
    } else {
        console.warn(`[AutoQuote AI] ${context} unavailable:`, error);
        return 'ERROR';
    }
};

export interface TechnicalSearchMetadata {
    englishPartName: string;
    englishMake: string; 
    englishModel: string;
    chassisCode: string; 
    yearRange: string;  
    technicalSynonyms: string[];
    oemPartNumber?: string; 
    likelyBrands?: string[];
}

export const generateTechnicalSearchTerms = async (carModel: string, partName: string): Promise<TechnicalSearchMetadata> => {
    const ai = getAiClient();
    
    // Improved Heuristic Fallback (Regex based)
    const yearMatch = carModel ? carModel.match(/\b(19|20)\d{2}\b/) : null;
    const year = yearMatch ? yearMatch[0] : '';
    
    const fallback: TechnicalSearchMetadata = {
        englishPartName: partName || '',
        englishMake: '', 
        englishModel: carModel || '',
        chassisCode: '',
        yearRange: year,
        technicalSynonyms: partName ? [partName] : []
    };

    if (!ai || !carModel || !partName) return fallback;

    const prompt = `
    Act as a professional automotive TecDoc catalog expert.
    
    Input Vehicle: "${carModel}" (May contain Hebrew transliteration like "גי.אי.סי" for GAC or "ב.מ.וו" for BMW)
    Input Part: "${partName}"

    Task: Clean, Translate to English, and Extract Technical Data.
    
    Rules:
    1. **Translate Manufacturer**: Convert Hebrew brand names to English (e.g., "גי.אי.סי" -> "GAC", "אמ.גי" -> "MG", "סובארו" -> "Subaru").
    2. **Clean Model Name**: Remove "Edition", "Turbo", "China", "LTD" unless part of the core model name.
    3. **Translate Part**: Use the most common English technical term (e.g., "בולם" -> "Shock Absorber", "פנס" -> "Headlight").
    4. **Generate Chassis Code**: If possible (e.g. Golf 2008 -> MK5/MK6).

    Return JSON ONLY:
    {
      "englishPartName": "Shock Absorber",
      "englishMake": "GAC",
      "englishModel": "GE3",
      "chassisCode": "",
      "yearRange": "2021",
      "oemPartNumber": "", 
      "technicalSynonyms": ["Strut", "Damper"],
      "likelyBrands": ["KYB", "Monroe", "Sachs"]
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });

        let text = response.text?.trim() || '{}';
        if (text.startsWith('```json')) text = text.replace(/^```json/, '').replace(/```$/, '');
        else if (text.startsWith('```')) text = text.replace(/^```/, '').replace(/```$/, '');

        const data = JSON.parse(text);
        return {
            englishPartName: data.englishPartName || partName,
            englishMake: data.englishMake || '',
            englishModel: data.englishModel || '',
            chassisCode: data.chassisCode || '',
            yearRange: data.yearRange || year,
            technicalSynonyms: data.technicalSynonyms || [],
            oemPartNumber: data.oemPartNumber || '',
            likelyBrands: data.likelyBrands || []
        };
    } catch (error) {
        handleGeminiError(error, "Technical analysis");
        return fallback;
    }
};

export const translateToEnglish = async (text: string): Promise<string> => {
    if (!text) return '';
    const ai = getAiClient();
    if (!ai) return text; 

    const prompt = `
      Translate to English for eBay search. Keep it concise.
      Input: "${text}"
      Return ONLY English.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text?.trim().replace(/^"|"$/g, '') || text;
    } catch (error) {
        handleGeminiError(error, "Translation");
        return text;
    }
};

export const verifyPartCompatibility = async (carModel: string, partTitle: string): Promise<CompatibilityResult> => {
    const fallback: CompatibilityResult = { status: 'uncertain', score: 50, reason: 'בדיקת AI לא זמינה זמנית' };
    const ai = getAiClient();
    if (!ai) return fallback;

    const prompt = `
    Act as an automotive parts expert.
    Task: Verify if a specific car part fits a specific vehicle.

    Vehicle Details: "${carModel}"
    Part Title/Description from Online Store: "${partTitle}"

    Instructions:
    1. Analyze the vehicle year, make, model, and engine.
    2. Compare with the part description.
    3. Check for specific exclusions (e.g., "Not for Turbo", "Sedan only").
    
    Return a JSON object (no markdown) with:
    - "status": "match" (fits well), "mismatch" (does not fit), or "uncertain".
    - "score": number between 0-100.
    - "reason": A very short explanation in Hebrew (max 10 words).
    `;

    try {
         const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });
        
        let text = response.text?.trim() || '{}';
        if (text.startsWith('```json')) text = text.replace(/^```json/, '').replace(/```$/, '');
        else if (text.startsWith('```')) text = text.replace(/^```/, '').replace(/```$/, '');

        return JSON.parse(text) as CompatibilityResult;
    } catch (e) {
        handleGeminiError(e, "Compatibility check");
        return fallback;
    }
};

export const analyzeQuotesWithGemini = async (request: RequestItem): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "נא להגדיר מפתח API כדי להשתמש בניתוח חכם.";
  
  if (request.quotes.length < 2) {
    return "נא להוסיף לפחות 2 הצעות מחיר כדי לבצע השוואה.";
  }

  const quotesData = request.quotes.map(q => ({
        supplier: q.supplierName,
        partPrice: q.pricePart,
        totalPrice: q.pricePart + (q.priceInstallation || 0) + (q.shippingCost || 0),
        warranty: q.hasWarranty ? q.warrantyPeriod : 'ללא',
        shipping: q.hasShipping ? `משלוח תוך ${q.shippingDays} ימים` : 'איסוף בלבד',
        isOutOfStock: q.isOutOfStock
  }));

  const prompt = `
    תפעל כמומחה לרכש חלקי חילוף לרכב.
    הלקוח: ${request.customerName}
    הרכב: ${request.carModel}
    החלק המבוקש: ${request.partName}

    להלן תשובות הספקים:
    ${JSON.stringify(quotesData, null, 2)}

    בצע השוואה קצרה:
    1. מי הכי זול?
    2. מי הכי מומלץ (שילוב מחיר/אחריות/זמינות)?
    3. ניסוח הודעה קצרה ללקוח.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "לא הצלחתי לנתח את הנתונים.";
  } catch (error) {
    const code = handleGeminiError(error, "Analysis");
    if (code === 'QUOTA_EXCEEDED') {
        return "QUOTA_EXCEEDED";
    }
    return "שירות הניתוח החכם לא זמין כרגע. אנא נסה שוב מאוחר יותר.";
  }
};
