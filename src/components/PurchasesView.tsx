import React, { useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { formatCurrency, formatNumber, type TranslationStrings } from '../i18n/translations';
import { matchesDateFilter } from '../lib/dateFilter';
import { downloadCsv, generateId, getTodayISO } from '../lib/storage';
import type {
  DateFilterPreset,
  Language,
  PurchaseEntry,
} from '../types/ledger';
import { ConfirmDialog } from './ConfirmDialog';
import { DateFilterBar } from './DateFilterBar';

interface PurchasesViewProps {
  lang: Language;
  t: TranslationStrings;
  purchases: PurchaseEntry[];
  onSavePurchase: (entry: PurchaseEntry, isEdit: boolean) => void;
  onDeletePurchase: (id: string) => void;
  openModalSignal?: number;
}

export const PurchasesView: React.FC<PurchasesViewProps> = ({
  lang,
  t,
  purchases,
  onSavePurchase,
  onDeletePurchase,
  openModalSignal = 0,
}) => {
  const [preset, setPreset] = useState<DateFilterPreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PurchaseEntry | null>(null);
  const [date, setDate] = useState(getTodayISO());
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pricePerCoconut, setPricePerCoconut] = useState('');
  const [manualTotal, setManualTotal] = useState('');
  const [totalEdited, setTotalEdited] = useState(false);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<PurchaseEntry | null>(null);

  const openNewForm = () => {
    setEditingEntry(null);
    setDate(getTodayISO());
    setName('');
    setQuantity('');
    setPricePerCoconut('');
    setManualTotal('');
    setTotalEdited(false);
    setNotes('');
    setFormError('');
    setFormOpen(true);
  };

  useEffect(() => {
    if (openModalSignal > 0) {
      openNewForm();
    }
  }, [openModalSignal]);

  const openEditForm = (entry: PurchaseEntry) => {
    setEditingEntry(entry);
    setDate(entry.date);
    setName(entry.name);
    setQuantity(String(entry.quantity));
    setPricePerCoconut(String(entry.pricePerCoconut));
    setManualTotal(String(entry.total));
    setTotalEdited(entry.total !== entry.quantity * entry.pricePerCoconut);
    setNotes(entry.notes ?? '');
    setFormError('');
    setFormOpen(true);
  };

  const computedTotal = useMemo(() => {
    const q = Number(quantity);
    const p = Number(pricePerCoconut);
    if (Number.isFinite(q) && Number.isFinite(p) && q > 0 && p > 0) {
      return q * p;
    }
    return 0;
  }, [quantity, pricePerCoconut]);

  const displayedTotal = totalEdited ? manualTotal : computedTotal > 0 ? String(computedTotal) : '';

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return purchases
      .filter((p) => matchesDateFilter(p.date, preset, customFrom, customTo))
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            (p.notes ?? '').toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [purchases, preset, customFrom, customTo, searchQuery]);

  const summary = useMemo(() => {
    const totalNuts = filtered.reduce((s, p) => s + p.quantity, 0);
    const totalSpent = filtered.reduce((s, p) => s + p.total, 0);
    const avgPrice = totalNuts > 0 ? totalSpent / totalNuts : 0;
    return { totalNuts, totalSpent, avgPrice };
  }, [filtered]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = Number(quantity);
    const p = Number(pricePerCoconut);
    const tot = totalEdited ? Number(manualTotal) : q * p;

    if (!date || !name.trim()) {
      setFormError(t.validationRequired);
      return;
    }
    if (!Number.isFinite(q) || q <= 0 || !Number.isFinite(p) || p <= 0 || !Number.isFinite(tot) || tot <= 0) {
      setFormError(t.validationPositiveNumber);
      return;
    }

    const now = new Date().toISOString();
    const entry: PurchaseEntry = {
      id: editingEntry ? editingEntry.id : generateId('pur'),
      date,
      name: name.trim(),
      quantity: q,
      pricePerCoconut: p,
      total: tot,
      notes: notes.trim() || undefined,
      createdAt: editingEntry ? editingEntry.createdAt : now,
      updatedAt: now,
    };

    onSavePurchase(entry, Boolean(editingEntry));
    setFormOpen(false);
  };

  const handleExport = () => {
    downloadCsv(
      `coconut-purchases-${getTodayISO()}.csv`,
      [t.purchaseDate, t.supplierName, t.quantity, t.pricePerCoconut, t.totalAmount, t.notesOptional],
      filtered.map((p) => [p.date, p.name, p.quantity, p.pricePerCoconut, p.total, p.notes ?? ''])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.purchasesTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.purchasesSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{t.addPurchase}</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">{t.summaryTotalNuts}</div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatNumber(summary.totalNuts)} {t.coconutsUnit}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">{t.summaryAvgPrice}</div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatCurrency(summary.avgPrice, lang)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">{t.summaryTotalSpent}</div>
          <div className="mt-1.5 text-xl font-bold text-amber-700 font-mono-num">
            {formatCurrency(summary.totalSpent, lang)}
          </div>
        </div>
      </div>

      <DateFilterBar
        t={t}
        preset={preset}
        onPresetChange={setPreset}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFromChange={setCustomFrom}
        onCustomToChange={setCustomTo}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onExportCsv={handleExport}
      />

      {/* Table or Empty State */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {purchases.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t.purchasesEmptyTitle}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {t.purchasesEmptyDesc}
            </p>
            <button
              type="button"
              onClick={openNewForm}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>{t.logFirstPurchase}</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h2 className="text-base font-semibold text-slate-900">{t.noResultsTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">{t.noResultsDesc}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-6 py-3">{t.purchaseDate}</th>
                  <th className="px-6 py-3">{t.supplierName}</th>
                  <th className="px-6 py-3 text-right">{t.quantity}</th>
                  <th className="px-6 py-3 text-right">{t.pricePerCoconut}</th>
                  <th className="px-6 py-3 text-right">{t.totalAmount}</th>
                  <th className="px-6 py-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 text-xs text-slate-600 font-mono-num whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-900">{entry.name}</div>
                      {entry.notes && (
                        <div className="mt-0.5 text-xs text-slate-500">{entry.notes}</div>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num text-slate-900 whitespace-nowrap">
                      {formatNumber(entry.quantity)}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono-num text-slate-700 whitespace-nowrap">
                      {formatCurrency(entry.pricePerCoconut, lang)}
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold font-mono-num text-slate-900 whitespace-nowrap">
                      {formatCurrency(entry.total, lang)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(entry)}
                          title={t.edit}
                          aria-label={t.edit}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(entry)}
                          title={t.delete}
                          aria-label={t.delete}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Purchase Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingEntry ? t.editPurchase : t.addPurchase}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {t.purchaseDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {t.supplierName}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.supplierPlaceholder}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {t.quantity}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1000"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {t.pricePerCoconut}
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={pricePerCoconut}
                    onChange={(e) => setPricePerCoconut(e.target.value)}
                    placeholder="90.00"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.totalAmount}
                  </label>
                  <span className="text-[11px] text-slate-500">{t.totalAutoHint}</span>
                </div>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={displayedTotal}
                  onChange={(e) => {
                    setTotalEdited(true);
                    setManualTotal(e.target.value);
                  }}
                  placeholder="90000.00"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base font-semibold font-mono-num text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {t.notesOptional}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  {editingEntry ? t.update : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.deleteRecordTitle}
        description={t.deleteRecordDesc}
        details={
          deleteTarget
            ? [
                `${deleteTarget.date} · ${deleteTarget.name}`,
                `${formatNumber(deleteTarget.quantity)} ${t.coconutsUnit} · ${formatCurrency(deleteTarget.total, lang)}`,
              ]
            : undefined
        }
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            onDeletePurchase(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
