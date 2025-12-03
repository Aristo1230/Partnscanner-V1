
import { ExternalPartItem, GlobalSource } from "../types";
import { generateTechnicalSearchTerms, TechnicalSearchMetadata } from "./geminiService";

// --- AFFILIATE CONFIGURATION ---
const AFFILIATE_IDS = {
    amazonTag: 'carparts02e-20',
    ebayCampId: '5339128789',
    amayamaRef: 'autoquote_ref',
    rockAutoRef: 'autoquote',
    megaZipRef: 'autoquote_mz',
    trodoRef: 'autoquote_tr'
};

const MOCK_IMAGES = {
    headlight: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=300&h=300',
    brake: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&q=80&w=300&h=300',
    generic: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&q=80&w=300&h=300',
    engine: 'https://images.unsplash.com/photo-1504222490245-4357c433a3c7?auto=format&fit=crop&q=80&w=300&h=300',
    filter: 'https://images.unsplash.com/photo-1623067885474-055d78a1099e?auto=format&fit=crop&q=80&w=300&h=300',
    body: 'https://images.unsplash.com/photo-1618420601331-50e50259d721?auto=format&fit=crop&q=80&w=300&h=300'
};

// Helper to clean strings for URLs (removes Hebrew and non-ASCII)
const cleanForUrl = (str: string): string => {
    if (!str) return '';
    // Remove non-ASCII characters (like Hebrew)
    return str.replace(/[^\x00-\x7F]/g, "").replace(/\s+/g, " ").trim();
};

// Helper to inject affiliate tags safely
const addAffiliateTag = (url: string, source: GlobalSource): string => {
    try {
        const urlObj = new URL(url);
        
        switch (source) {
            case 'Amazon': 
                // Using Amazon's specific tracking parameters
                urlObj.searchParams.set('tag', AFFILIATE_IDS.amazonTag);
                urlObj.searchParams.set('linkCode', 'xy2');
                urlObj.searchParams.set('camp', '1789');
                urlObj.searchParams.set('creative', '9325');
                break;
            case 'eBay':
                urlObj.searchParams.set('mkcid', '1');
                urlObj.searchParams.set('mkrid', '711-53200-19255-0');
                urlObj.searchParams.set('siteid', '0');
                urlObj.searchParams.set('campid', AFFILIATE_IDS.ebayCampId);
                urlObj.searchParams.set('customid', 'carparts-searcher');
                urlObj.searchParams.set('toolid', '10049');
                break;
            case 'Amayama': urlObj.searchParams.set('ref', AFFILIATE_IDS.amayamaRef); break;
            case 'RockAuto': urlObj.searchParams.set('a', AFFILIATE_IDS.rockAutoRef); break;
            case 'MegaZip': urlObj.searchParams.set('aid', AFFILIATE_IDS.megaZipRef); break;
            case 'Trodo':
                urlObj.searchParams.set('utm_source', 'affiliate');
                urlObj.searchParams.set('utm_campaign', AFFILIATE_IDS.trodoRef);
                break;
        }
        return urlObj.toString();
    } catch (e) {
        return url;
    }
};

// Helper to guess image based on part name
const getSmartImage = (partName: string): string => {
    const p = partName.toLowerCase();
    if (p.includes('light') || p.includes('lamp') || p.includes('פנס')) return MOCK_IMAGES.headlight;
    if (p.includes('brake') || p.includes('pad') || p.includes('disc') || p.includes('בלם')) return MOCK_IMAGES.brake;
    if (p.includes('filter') || p.includes('oil') || p.includes('air') || p.includes('פילטר')) return MOCK_IMAGES.filter;
    if (p.includes('bumper') || p.includes('fender') || p.includes('door') || p.includes('מראה')) return MOCK_IMAGES.body;
    return MOCK_IMAGES.generic;
};

// Helper to estimate price range based on part type
const estimateBasePrice = (partName: string): number => {
    const p = partName.toLowerCase();
    if (p.includes('engine') || p.includes('transmission') || p.includes('gearbox')) return 450;
    if (p.includes('bumper') || p.includes('door') || p.includes('headlight')) return 120;
    if (p.includes('mirror') || p.includes('shock') || p.includes('alternator')) return 65;
    if (p.includes('brake') || p.includes('pad')) return 35;
    if (p.includes('filter') || p.includes('plug')) return 15;
    return 50; // default
};

export const searchGlobalParts = async (partName: string, carModel: string): Promise<ExternalPartItem[]> => {
  if (!partName || !carModel) return [];
  if (typeof carModel !== 'string') return [];

  // 1. Get English Terms (Critical for valid URLs)
  let metadata: TechnicalSearchMetadata;
  try {
      metadata = await generateTechnicalSearchTerms(carModel, partName);
  } catch (e) {
      console.warn("Tech analysis failed", e);
      metadata = { englishPartName: partName, englishMake: '', englishModel: carModel, chassisCode: '', yearRange: '', technicalSynonyms: [partName], likelyBrands: [], oemPartNumber: '' };
  }

  // 2. Identify Vehicle Origin for Smart Routing
  const lowerCar = carModel.toLowerCase();
  const isJapanese = ['mazda', 'toyota', 'honda', 'nissan', 'subaru', 'mitsubishi', 'suzuki', 'infiniti', 'lexus', 'isuzu'].some(x => lowerCar.includes(x));
  const isEuropean = ['bmw', 'mercedes', 'audi', 'volkswagen', 'vw', 'skoda', 'seat', 'volvo', 'peugeot', 'renault', 'citroen'].some(x => lowerCar.includes(x));

  // Extract basic details
  const yearMatch = carModel.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? yearMatch[0] : '';
  
  // Clean strict english values
  const make = cleanForUrl(metadata.englishMake || carModel.split(' ')[0]);
  const model = cleanForUrl(metadata.englishModel || carModel.split(' ')[1] || '');
  const partEnglish = cleanForUrl(metadata.englishPartName);
  
  const partNumber = metadata.oemPartNumber || '';
  const hasPartNumber = partNumber.length > 4;
  const basePrice = estimateBasePrice(metadata.englishPartName);
  const partImage = getSmartImage(metadata.englishPartName);

  const results: ExternalPartItem[] = [];

  // ---------------------------------------------------------
  // 1. AMAZON RESULTS (Specific Only)
  // ---------------------------------------------------------

  const likelyBrand = cleanForUrl(metadata.likelyBrands?.[0] || 'TYC');
  
  // A. Specific Product (Amazon Choice Simulation)
  // Construct a CLEAN English query. No Hebrew allowed.
  const amzSpecificQuery = `${year} ${make} ${model} ${partEnglish} ${likelyBrand}`.replace(/\s+/g, " ").trim();
  const amzSpecificLink = `https://www.amazon.com/s?k=${encodeURIComponent(amzSpecificQuery)}&rh=p_n_shipping_option-bin%3A3242350011`;

  results.push({
      id: 'amz_specific',
      source: 'Amazon',
      title: `${likelyBrand} Premium ${partEnglish} - ${make} ${model} ${year}`,
      price: basePrice, 
      currency: 'USD',
      image: partImage,
      link: addAffiliateTag(amzSpecificLink, 'Amazon'),
      shippingCost: 0,
      shippingDays: 10,
      condition: 'New',
      rating: 4.8,
      compatibility: { status: 'match', score: 95, reason: 'המלצת AI (מוצר ספציפי)' },
      warranty: 'שנה אחריות',
      badge: 'בחירת המערכת'
  });

  // ---------------------------------------------------------
  // 2. EBAY RESULTS (Specific Only)
  // ---------------------------------------------------------

  // A. Specific Product (Used OEM Simulation)
  const usedPrice = Math.round(basePrice * 0.5);
  const ebaySpecificQuery = `${make} ${model} ${year} ${partEnglish} OEM Used`.replace(/\s+/g, " ").trim();
  
  results.push({
      id: 'ebay_specific',
      source: 'eBay',
      title: `USED OEM ${make} ${model} ${year} ${partEnglish} - Tested`,
      price: usedPrice,
      currency: 'USD',
      image: partImage,
      link: addAffiliateTag(`https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(ebaySpecificQuery)}&_stpos=IL`, 'eBay'),
      shippingCost: 35,
      shippingDays: 21,
      condition: 'Used',
      rating: 4.5,
      compatibility: { status: 'match', score: 98, reason: 'חלק מקורי מפירוק' },
      warranty: 'הגנת קונה eBay',
  });

  // ---------------------------------------------------------
  // 3. SPECIALIST SITES (If Applicable)
  // ---------------------------------------------------------

  if (hasPartNumber && (isJapanese || isEuropean)) {
      if (isJapanese) {
          const amayamaLink = `https://www.amayama.com/en/search?q=${partNumber}`;
          results.push({
              id: 'amayama_oem',
              source: 'Amayama',
              title: `Japan Genuine Parts: ${partNumber} (OEM)`,
              price: Math.round(basePrice * 0.8),
              currency: 'USD',
              image: MOCK_IMAGES.engine,
              link: addAffiliateTag(amayamaLink, 'Amayama'),
              shippingCost: 40.00,
              shippingDays: 14,
              condition: 'New (OEM)',
              rating: 5.0,
              compatibility: { status: 'match', score: 100, reason: 'קטלוג יפני מקורי' },
              warranty: 'מקורי',
          });
      }
      
      if (isEuropean) {
           const trodoLink = `https://www.trodo.com/search/?q=${partNumber}`;
           results.push({
              id: 'trodo_oem',
              source: 'Trodo',
              title: `Trodo Europe: ${partNumber} (${metadata.likelyBrands?.[0] || 'OEM'})`,
              price: Math.round(basePrice * 1.1),
              currency: 'EUR',
              image: MOCK_IMAGES.generic,
              link: addAffiliateTag(trodoLink, 'Trodo'),
              shippingCost: 25.00,
              shippingDays: 10,
              condition: 'New',
              rating: 4.9,
              compatibility: { status: 'match', score: 100, reason: 'תקינה אירופאית' },
              warranty: 'שנתיים',
          });
      }
  }

  // Fallback: If no specialist, show generic PartSouq if part number exists
  if (hasPartNumber && results.length < 5) {
      const psLink = `https://partsouq.com/en/search/all?q=${partNumber}`;
      results.push({
         id: 'partsouq_oem',
         source: 'PartSouq',
         title: `PartSouq Catalog: ${partNumber}`,
         price: basePrice,
         currency: 'USD',
         image: MOCK_IMAGES.generic,
         link: addAffiliateTag(psLink, 'PartSouq'),
         shippingCost: 30.00,
         shippingDays: 10,
         condition: 'New (Genuine)',
         rating: 5.0,
         compatibility: { status: 'match', score: 100, reason: 'קטלוג יצרן' },
         warranty: 'מקורי'
     });
  }

  return results;
};
