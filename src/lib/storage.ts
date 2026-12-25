import type { Language, LedgerData } from '../types/ledger';

const STORAGE_KEY = 'pol_vyapara_ledger_v1';
const LANG_KEY = 'pol_vyapara_lang_v1';

export function createEmptyLedger(): LedgerData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    purchases: [],
    sales: [],
    expenses: [],
  };
}

export function loadLocalLedger(): LedgerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyLedger();
    const parsed = JSON.parse(raw) as Partial<LedgerData>;
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return createEmptyLedger();
  }
}

export function saveLocalLedger(data: LedgerData): LedgerData {
  const next: LedgerData = {
    ...data,
    version: 1,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
  return next;
}

export function loadSavedLanguage(): Language {
  try {
    const raw = window.localStorage.getItem(LANG_KEY);
    if (raw === 'en' || raw === 'si') return raw;
  } catch {
    // ignore
  }
  return 'si';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildSampleLedger(): LedgerData {
  const today = new Date();
  const dayOffset = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const nowIso = new Date().toISOString();

  return {
    version: 1,
    updatedAt: nowIso,
    purchases: [
      {
        id: 'pur_sample_1',
        date: dayOffset(6),
        name: 'කුලියාපිටිය වත්ත (Saman)',
        quantity: 2500,
        pricePerCoconut: 88,
        total: 220000,
        notes: 'පළමු කඩුල්ල - ලොකු සහ මධ්‍යම ගෙඩි',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'pur_sample_2',
        date: dayOffset(3),
        name: 'මාදම්පේ වත්ත (Bandara)',
        quantity: 1800,
        pricePerCoconut: 92,
        total: 165600,
        notes: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'pur_sample_3',
        date: dayOffset(1),
        name: 'දංකොටුව ගොවිපළ (Ruwan)',
        quantity: 1200,
        pricePerCoconut: 90,
        total: 108000,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    sales: [
      {
        id: 'sal_sample_1',
        date: dayOffset(5),
        name: 'කොළඹ මැනිං තොග වෙළඳසැල',
        totalCoconuts: 2250,
        soldCoconuts: 2200,
        tiers: [
          { id: 't1', pricePerCoconut: 112, quantity: 1500, paymentStatus: 'paid' },
          { id: 't2', pricePerCoconut: 98, quantity: 700, paymentStatus: 'paid' },
        ],
        paymentStatus: 'paid',
        total: 1500 * 112 + 700 * 98,
        notes: 'ලොකු ගෙඩි 1500, කුඩා ගෙඩි 700 (නරක් වූ 50)',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'sal_sample_2',
        date: dayOffset(2),
        name: 'ගම්පහ සුපිරි වෙළඳසැල',
        totalCoconuts: 1600,
        soldCoconuts: 1600,
        tiers: [
          { id: 't3', pricePerCoconut: 115, quantity: 1000, paymentStatus: 'paid' },
          { id: 't4', pricePerCoconut: 104, quantity: 600, paymentStatus: 'unpaid' },
        ],
        paymentStatus: 'unpaid',
        total: 1000 * 115 + 600 * 104,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'sal_sample_3',
        date: dayOffset(0),
        name: 'නිමල් තෙල් මෝල',
        totalCoconuts: 950,
        soldCoconuts: 900,
        tiers: [{ id: 't5', pricePerCoconut: 108, quantity: 900, paymentStatus: 'unpaid' }],
        paymentStatus: 'unpaid',
        total: 900 * 108,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    expenses: [
      {
        id: 'exp_sample_1',
        category: 'transport',
        date: dayOffset(5),
        name: 'ලොරි කුලිය - කුලියාපිටිය සිට කොළඹ',
        amount: 18500,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'exp_sample_2',
        category: 'worker',
        date: dayOffset(5),
        name: 'කමල් සහ සුනිල් (පොල් පැටවීම සහ බෑම)',
        amount: 7500,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'exp_sample_3',
        category: 'transport',
        date: dayOffset(2),
        name: 'ඩීසල් සහ වාහන කුලිය - ගම්පහ',
        amount: 11200,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'exp_sample_4',
        category: 'worker',
        date: dayOffset(1),
        name: 'රුවන් (ගබඩා තේරීම)',
        amount: 4500,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  };
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + // UTF-8 BOM for Sinhala Excel support
    [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
