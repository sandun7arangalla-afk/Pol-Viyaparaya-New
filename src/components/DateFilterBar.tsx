import React from 'react';
import { Download, Search, X } from 'lucide-react';
import type { TranslationStrings } from '../i18n/translations';
import type { DateFilterPreset } from '../types/ledger';

interface DateFilterBarProps {
  t: TranslationStrings;
  preset: DateFilterPreset;
  onPresetChange: (p: DateFilterPreset) => void;
  customFrom: string;
  customTo: string;
  onCustomFromChange: (v: string) => void;
  onCustomToChange: (v: string) => void;
  searchQuery?: string;
  onSearchChange?: (v: string) => void;
  onExportCsv?: () => void;
  showSearch?: boolean;
}

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  t,
  preset,
  onPresetChange,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
  searchQuery = '',
  onSearchChange,
  onExportCsv,
  showSearch = true,
}) => {
  const presets: { key: DateFilterPreset; label: string }[] = [
    { key: 'all', label: t.filterAll },
    { key: 'today', label: t.filterToday },
    { key: '7d', label: t.filter7Days },
    { key: '30d', label: t.filter30Days },
    { key: 'month', label: t.filterThisMonth },
    { key: 'custom', label: t.filterCustom },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="group"
          aria-label="Date range filter"
        >
          {presets.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onPresetChange(item.key)}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                preset === item.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[220px]">
          {showSearch && onSearchChange && (
            <div className="relative flex-1 max-w-xs min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={t.clearFilter}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-slate-500" />
              <span>{t.exportCsv}</span>
            </button>
          )}
        </div>
      </div>

      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>{t.fromDate}</span>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => onCustomFromChange(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>{t.toDate}</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => onCustomToChange(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </label>
        </div>
      )}
    </div>
  );
};
