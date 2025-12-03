

export enum PartCondition {
  NEW_ORIGINAL = 'מקורי (OEM)',
  NEW_AFTERMARKET = 'חליפי חדש',
  USED = 'משומש/פירוק',
}

export interface Quote {
  id: string;
  supplierName: string;
  pricePart: number; // כולל מע"מ
  priceInstallation: number;
  condition: PartCondition;
  location: string; // איפה החלק נמצא
  hasWarranty: boolean;
  warrantyPeriod?: string;
  hasShipping: boolean;
  shippingCost?: number; // עלות משלוח
  shippingDays?: number; // זמן משלוח
  isPickupAvailable?: boolean;
  isOutOfStock?: boolean; // New field for "No Stock"
  notes?: string;
  timestamp: Date;
}

export type GlobalSource = 'eBay' | 'Amazon' | 'Amayama' | 'RockAuto' | 'EuroParts' | 'MegaZip' | 'Trodo' | 'PartSouq';

export interface CompatibilityResult {
  status: 'match' | 'mismatch' | 'uncertain';
  score: number; // 0-100
  reason: string;
}

export interface ExternalPartItem {
  id: string;
  source: GlobalSource;
  title: string;
  price: number;
  currency: string;
  image: string;
  link: string;
  shippingCost: number;
  shippingDays: number; // Estimated shipping days
  condition: string;
  rating?: number; // 1-5 stars
  compatibility?: CompatibilityResult;
  warranty?: string; // New field for warranty info
  badge?: string; // e.g. "Amazon Choice", "Best Seller"
}

// Deprecated, aliased for backward compatibility if needed, but we try to use ExternalPartItem
export type EbayItem = ExternalPartItem;

export interface RequestItem {
  id: string; // מספר בקשה
  customerName: string;
  customerPhone?: string; // טלפון לקוח לקבלת עדכונים
  carModel: string;
  partName: string;
  status: 'new' | 'pending' | 'completed';
  dateCreated: Date;
  quotes: Quote[];
  aiAnalysis?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string; // New field for address
}

export type BusinessType = 'garage' | 'body_shop' | 'supplier' | 'guest' | 'private_customer';

export interface UserProfile {
  id: string;
  phone?: string; // Used as "password"
  name: string;
  businessType: BusinessType;
  city?: string;
  isProfileComplete: boolean;
  isGuest: boolean;
}