export type Language = 'si' | 'en';

export type NavSection = 'dashboard' | 'purchases' | 'sales' | 'expenses' | 'sync';

export interface PurchaseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string; // Supplier / Estate name
  quantity: number; // Number of coconuts
  pricePerCoconut: number; // LKR per coconut
  total: number; // Total LKR
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = 'paid' | 'unpaid';

export interface SalePriceTier {
  id: string;
  pricePerCoconut: number; // Pol gediyak sadaha mila
  quantity: number; // Ema mudalata dun pol pramanaya
  paymentStatus?: PaymentStatus; // Mudal dunnada nadda (Paid / Unpaid)
}

export interface SaleEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string; // Buyer / Customer name
  totalCoconuts: number; // Labadun mulu pol ganana (Total coconuts given)
  soldCoconuts?: number; // Wikinu pol ganana (Total coconuts sold)
  tiers: SalePriceTier[]; // Sold quantity + price per coconut
  paymentStatus?: PaymentStatus; // Mudal dunnada nadda (Paid / Unpaid)
  total: number; // Mulu ekathuwa (LKR)
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory = 'transport' | 'worker';

export interface ExpenseEntry {
  id: string;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  name: string; // Driver/vehicle or Worker/task name
  amount: number; // Wiyadama (LKR)
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerData {
  version: 1;
  updatedAt: string;
  purchases: PurchaseEntry[];
  sales: SaleEntry[];
  expenses: ExpenseEntry[];
}

export interface DriveFileMeta {
  id: string;
  name: string;
  modifiedTime: string;
  size?: string;
}

export type DateFilterPreset = 'all' | 'today' | '7d' | '30d' | 'month' | 'custom';
