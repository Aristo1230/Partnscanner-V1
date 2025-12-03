
import { EbayItem } from "../types";
import { translateToEnglish } from "./geminiService";

// Note: In a real production environment, this would call a backend proxy 
// that handles the OAuth flow with eBay's API to avoid exposing keys 
// and to handle CORS.
// For this demo, we simulate a smart response based on the input query.

export const searchEbayItems = async (partName: string, carModel: string): Promise<EbayItem[]> => {
  
  // 1. Translate Hebrew inputs to English using Gemini
  const hebrewQuery = `${carModel} ${partName}`;
  let englishQuery = hebrewQuery;
  
  try {
      // e.g., "פולקסווגן פאסאט פנס" -> "Volkswagen Passat Headlight"
      englishQuery = await translateToEnglish(hebrewQuery);
  } catch (e) {
      console.warn("Translation failed, using original query", e);
  }

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 2. Use the English query to generate realistic mock results
  const keywords = englishQuery;
  
  // Generating realistic mock data based on the TRANSLATED query
  return [
    {
      id: 'ebay_1',
      source: 'eBay',
      title: `${keywords} - OEM Genuine Part`,
      price: 120.00,
      currency: 'USD',
      image: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&q=80&w=300&h=300',
      link: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(keywords)}`,
      shippingCost: 35.00,
      shippingDays: 14,
      condition: 'New'
    },
    {
      id: 'ebay_2',
      source: 'eBay',
      title: `Aftermarket ${keywords} High Quality Replacement`,
      price: 65.50,
      currency: 'USD',
      image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=300&h=300',
      link: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(keywords)}`,
      shippingCost: 25.00,
      shippingDays: 21,
      condition: 'New (Other)'
    },
    {
      id: 'ebay_3',
      source: 'eBay',
      title: `Used ${keywords} - Good Condition (Tested)`,
      price: 45.00,
      currency: 'USD',
      image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&q=80&w=300&h=300',
      link: `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(keywords)}`,
      shippingCost: 20.00,
      shippingDays: 30,
      condition: 'Used'
    }
  ];
};
