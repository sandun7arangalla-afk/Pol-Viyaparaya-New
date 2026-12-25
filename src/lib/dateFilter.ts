import type { DateFilterPreset, Language } from '../types/ledger';
import { getTodayISO } from './storage';

export function matchesDateFilter(
  entryDate: string,
  preset: DateFilterPreset,
  customFrom: string,
  customTo: string
): boolean {
  if (preset === 'all') return true;
  const today = getTodayISO();

  if (preset === 'today') {
    return entryDate === today;
  }

  if (preset === '7d' || preset === '30d') {
    const days = preset === '7d' ? 6 : 29;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
    return entryDate >= cutoffStr && entryDate <= today;
  }

  if (preset === 'month') {
    const prefix = today.slice(0, 7); // YYYY-MM
    return entryDate.startsWith(prefix);
  }

  if (preset === 'custom') {
    if (customFrom && entryDate < customFrom) return false;
    if (customTo && entryDate > customTo) return false;
    return true;
  }

  return true;
}

export function formatDisplayDateTime(isoString: string, lang: Language): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    return d.toLocaleString(lang === 'si' ? 'si-LK' : 'en-LK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}
