import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit2,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { formatCurrency, formatNumber, type TranslationStrings } from '../i18n/translations';
import { matchesDateFilter } from '../lib/dateFilter';
import { downloadCsv, generateId, getTodayISO } from '../lib/storage';
import type {
  DateFilterPreset,
  Language,
  PaymentStatus,
  SaleEntry,
  SalePriceTier,
} from '../types/ledger';
import { ConfirmDialog } from './ConfirmDialog';
import { DateFilterBar } from './DateFilterBar';

interface SalesViewProps {
  lang: Language;
  t: TranslationStrings;
  sales: SaleEntry[];
  onSaveSale: (entry: SaleEntry, isEdit: boolean) => void;
  onDeleteSale: (id: string) => void;
  openModalSignal?: number;
}

interface TierDraft {
  id: string;
  quantity: string;
  pricePerCoconut: string;
  paymentStatus: PaymentStatus;
}

function getTierStatus(
  tier: SalePriceTier,
  entryFallback?: PaymentStatus
): PaymentStatus {
  return tier.paymentStatus ?? entryFallback ?? 'paid';
}

export function summarizeSalePayments(entry: SaleEntry): {
  status: 'paid' | 'unpaid' | 'partial';
  unpaidAmount: number;
  paidAmount: number;
} {
  let paidAmount = 0;
  let unpaidAmount = 0;
  entry.tiers.forEach((tier) => {
    const lineTotal = tier.quantity * tier.pricePerCoconut;
    if (getTierStatus(tier, entry.paymentStatus) === 'unpaid') {
      unpaidAmount += lineTotal;
    } else {
      paidAmount += lineTotal;
    }
  });

  if (unpaidAmount === 0) {
    return { status: 'paid', unpaidAmount: 0, paidAmount };
  }
  if (paidAmount === 0) {
    return { status: 'unpaid', unpaidAmount, paidAmount: 0 };
  }
  return { status: 'partial', unpaidAmount, paidAmount };
}

export const SalesView: React.FC<SalesViewProps> = ({
  lang,
  t,
  sales,
  onSaveSale,
  onDeleteSale,
  openModalSignal = 0,
}) => {
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [preset, setPreset] = useState<DateFilterPreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentStatus>('all');

  // Inline Form State
  const [editingEntry, setEditingEntry] = useState<SaleEntry | null>(null);
  const [date, setDate] = useState(getTodayISO());
  const [name, setName] = useState('');
  const [givenCoconuts, setGivenCoconuts] = useState('');
  const [tiers, setTiers] = useState<TierDraft[]>([
    {
      id: generateId('tier'),
      quantity: '',
      pricePerCoconut: '',
      paymentStatus: 'paid',
    },
  ]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<SaleEntry | null>(null);

  const resetForm = () => {
    setEditingEntry(null);
    setDate(getTodayISO());
    setName('');
    setGivenCoconuts('');
    setTiers([
      {
        id: generateId('tier'),
        quantity: '',
        pricePerCoconut: '',
        paymentStatus: 'paid',
      },
    ]);
    setNotes('');
    setFormError('');
  };

  useEffect(() => {
    if (openModalSignal > 0) {
      resetForm();
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => nameInputRef.current?.focus(), 200);
    }
  }, [openModalSignal]);

  const startEdit = (entry: SaleEntry) => {
    setEditingEntry(entry);
    setDate(entry.date);
    setName(entry.name);
    setGivenCoconuts(String(entry.totalCoconuts));
    setTiers(
      entry.tiers.map((tier) => ({
        id: tier.id,
        quantity: String(tier.quantity),
        pricePerCoconut: String(tier.pricePerCoconut),
        paymentStatus: getTierStatus(tier, entry.paymentStatus),
      }))
    );
    setNotes(entry.notes ?? '');
    setFormError('');
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => nameInputRef.current?.focus(), 200);
  };

  const addTierRow = () => {
    setTiers((prev) => [
      ...prev,
      {
        id: generateId('tier'),
        quantity: '',
        pricePerCoconut: '',
        paymentStatus: 'paid',
      },
    ]);
  };

  const removeTierRow = (id: string) => {
    setTiers((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const updateTierField = (
    id: string,
    field: 'pricePerCoconut' | 'quantity' | 'paymentStatus',
    value: string
  ) => {
    setTiers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const liveTotals = useMemo(() => {
    let soldCoconuts = 0;
    let grandTotal = 0;
    tiers.forEach((tier) => {
      const p = Number(tier.pricePerCoconut);
      const q = Number(tier.quantity);
      if (Number.isFinite(p) && p > 0 && Number.isFinite(q) && q > 0) {
        soldCoconuts += q;
        grandTotal += p * q;
      }
    });
    return { soldCoconuts, grandTotal };
  }, [tiers]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sales
      .filter((s) => matchesDateFilter(s.date, preset, customFrom, customTo))
      .filter((s) => {
        if (paymentFilter === 'all') return true;
        const summary = summarizeSalePayments(s);
        if (paymentFilter === 'paid') return summary.status === 'paid';
        return summary.unpaidAmount > 0;
      })
      .filter((s) =>
        q
          ? s.name.toLowerCase().includes(q) ||
            (s.notes ?? '').toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [sales, preset, customFrom, customTo, searchQuery, paymentFilter]);

  const summary = useMemo(() => {
    const totalGiven = filtered.reduce((s, item) => s + item.totalCoconuts, 0);
    const totalSold = filtered.reduce(
      (s, item) => s + (item.soldCoconuts ?? item.totalCoconuts),
      0
    );
    const totalRevenue = filtered.reduce((s, item) => s + item.total, 0);
    const unpaidTotal = filtered.reduce(
      (s, item) => s + summarizeSalePayments(item).unpaidAmount,
      0
    );
    return { totalGiven, totalSold, totalRevenue, unpaidTotal };
  }, [filtered]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const givenNum = Number(givenCoconuts);

    if (!date || !name.trim()) {
      setFormError(t.validationRequired);
      return;
    }

    if (!Number.isFinite(givenNum) || givenNum <= 0) {
      setFormError(t.validationPositiveNumber);
      return;
    }

    const parsedTiers: SalePriceTier[] = [];
    for (const draft of tiers) {
      const p = Number(draft.pricePerCoconut);
      const q = Number(draft.quantity);
      if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(q) || q <= 0) {
        setFormError(t.validationAtLeastOneTier);
        return;
      }
      parsedTiers.push({
        id: draft.id,
        pricePerCoconut: p,
        quantity: q,
        paymentStatus: draft.paymentStatus,
      });
    }

    if (parsedTiers.length === 0) {
      setFormError(t.validationAtLeastOneTier);
      return;
    }

    const soldCoconuts = parsedTiers.reduce((s, tier) => s + tier.quantity, 0);
    const total = parsedTiers.reduce(
      (s, tier) => s + tier.quantity * tier.pricePerCoconut,
      0
    );
    const allPaid = parsedTiers.every((tier) => tier.paymentStatus === 'paid');

    const now = new Date().toISOString();
    const entry: SaleEntry = {
      id: editingEntry ? editingEntry.id : generateId('sal'),
      date,
      name: name.trim(),
      totalCoconuts: givenNum,
      soldCoconuts,
      tiers: parsedTiers,
      paymentStatus: allPaid ? 'paid' : 'unpaid',
      total,
      notes: notes.trim() || undefined,
      createdAt: editingEntry ? editingEntry.createdAt : now,
      updatedAt: now,
    };

    onSaveSale(entry, Boolean(editingEntry));
    resetForm();
  };

  const handleExport = () => {
    downloadCsv(
      `coconut-sales-${getTodayISO()}.csv`,
      [
        t.saleDate,
        t.buyerName,
        t.totalCoconutsGiven,
        t.soldCoconutsCount,
        t.priceBreakdownCol,
        t.paymentStatusLabel,
        t.grandTotal,
        t.notesOptional,
      ],
      filtered.map((s) => {
        const paySummary = summarizeSalePayments(s);
        const statusText =
          paySummary.status === 'paid'
            ? t.paymentPaid
            : paySummary.status === 'unpaid'
            ? t.paymentUnpaid
            : t.paymentPartial;
        return [
          s.date,
          s.name,
          s.totalCoconuts,
          s.soldCoconuts ?? s.totalCoconuts,
          s.tiers
            .map(
              (tier) =>
                `${tier.quantity} × ${tier.pricePerCoconut} (${
                  getTierStatus(tier, s.paymentStatus) === 'paid'
                    ? t.paymentPaid
                    : t.paymentUnpaid
                })`
            )
            .join(' | '),
          statusText,
          s.total,
          s.notes ?? '',
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.salesTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.salesSubtitle}</p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.totalCoconutsGiven}
          </div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatNumber(summary.totalGiven)} {t.coconutsUnit}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryTotalSoldNuts}
          </div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatNumber(summary.totalSold)} {t.coconutsUnit}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryTotalRevenue}
          </div>
          <div className="mt-1.5 text-xl font-bold text-emerald-700 font-mono-num">
            {formatCurrency(summary.totalRevenue, lang)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryUnpaidTotal}
          </div>
          <div
            className={`mt-1.5 text-xl font-bold font-mono-num ${
              summary.unpaidTotal > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {formatCurrency(summary.unpaidTotal, lang)}
          </div>
        </div>
      </div>

      {/* Inline Sales Entry / Edit Form */}
      <section
        ref={formCardRef}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-base font-semibold text-slate-900">
            {editingEntry ? t.saleFormTitleEdit : t.saleFormTitleAdd}
          </h2>
          {editingEntry && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.cancel}</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          {/* Row 1: Date, Name, Total Coconuts Given */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700">
                {t.saleDate}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-slate-700">
                {t.buyerName}
              </label>
              <input
                ref={nameInputRef}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.buyerPlaceholder}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700">
                {t.totalCoconutsGiven}
              </label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={givenCoconuts}
                onChange={(e) => setGivenCoconuts(e.target.value)}
                placeholder="1000"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 2: Sold Coconuts, Price per Coconut & Payment Status inside Price Tiers */}
          <div className="border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.priceTierSectionTitle}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {t.priceTierSectionDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={addTierRow}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.addPriceTier}</span>
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {tiers.map((tier, idx) => {
                const p = Number(tier.pricePerCoconut);
                const q = Number(tier.quantity);
                const subtotal =
                  Number.isFinite(p) && p > 0 && Number.isFinite(q) && q > 0
                    ? p * q
                    : 0;
                return (
                  <div
                    key={tier.id}
                    className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 lg:grid-cols-12 lg:items-end"
                  >
                    <div className="lg:col-span-3">
                      <label className="block text-[11px] font-medium text-slate-600">
                        {idx === 0
                          ? t.tierQuantitySold
                          : `${t.tierQuantitySold} #${idx + 1}`}
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={tier.quantity}
                        onChange={(e) =>
                          updateTierField(tier.id, 'quantity', e.target.value)
                        }
                        placeholder="950"
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                      />
                    </div>

                    <div className="lg:col-span-3">
                      <label className="block text-[11px] font-medium text-slate-600">
                        {t.tierPricePerNut}
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        value={tier.pricePerCoconut}
                        onChange={(e) =>
                          updateTierField(tier.id, 'pricePerCoconut', e.target.value)
                        }
                        placeholder="110.00"
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                      />
                    </div>

                    <div className="lg:col-span-3">
                      <label className="block text-[11px] font-medium text-slate-600">
                        {t.paymentStatusLabel}
                      </label>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateTierField(tier.id, 'paymentStatus', 'paid')
                          }
                          className={`flex h-9 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                            tier.paymentStatus === 'paid'
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{t.paymentPaid}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateTierField(tier.id, 'paymentStatus', 'unpaid')
                          }
                          className={`flex h-9 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                            tier.paymentStatus === 'unpaid'
                              ? 'border-amber-600 bg-amber-50 text-amber-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{t.paymentUnpaid}</span>
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-2 flex flex-col justify-end">
                      <span className="text-[11px] text-slate-500">
                        {t.tierSubtotal}
                      </span>
                      <span className="mt-1 text-sm font-semibold font-mono-num text-slate-900">
                        {formatCurrency(subtotal, lang)}
                      </span>
                    </div>

                    <div className="lg:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeTierRow(tier.id)}
                        disabled={tiers.length <= 1}
                        title={t.removePriceTier}
                        aria-label={t.removePriceTier}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Notes + Grand Total + Save Action */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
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

            <div className="md:col-span-4 flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2">
              <div>
                <div className="text-[11px] text-slate-500">
                  {t.soldCoconutsCount}
                </div>
                <div className="text-sm font-semibold text-slate-900 font-mono-num">
                  {formatNumber(liveTotals.soldCoconuts)} {t.coconutsUnit}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-500">{t.grandTotal}</div>
                <div className="text-base font-bold text-emerald-700 font-mono-num">
                  {formatCurrency(liveTotals.grandTotal, lang)}
                </div>
              </div>
            </div>

            <div className="md:col-span-3 flex items-center justify-end gap-2">
              {editingEntry && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {t.cancel}
                </button>
              )}
              <button
                type="submit"
                className="h-10 flex-1 md:flex-none rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
              >
                {editingEntry ? t.update : t.addSale}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Filter Bar (Payment Filter + Date Filter + Search + CSV) */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setPaymentFilter('all')}
            className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              paymentFilter === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.paymentFilterAll}
          </button>
          <button
            type="button"
            onClick={() => setPaymentFilter('paid')}
            className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              paymentFilter === 'paid'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.paymentPaid}
          </button>
          <button
            type="button"
            onClick={() => setPaymentFilter('unpaid')}
            className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              paymentFilter === 'unpaid'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.paymentUnpaid}
          </button>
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
      </div>

      {/* Sales Data Table Below Form */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {sales.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t.salesEmptyTitle}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {t.salesEmptyDesc}
            </p>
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
                  <th className="px-5 py-3">{t.saleDate}</th>
                  <th className="px-5 py-3">{t.buyerName}</th>
                  <th className="px-5 py-3 text-right">{t.totalCoconutsGiven}</th>
                  <th className="px-5 py-3 text-right">{t.soldCoconutsCount}</th>
                  <th className="px-5 py-3">{t.priceBreakdownCol}</th>
                  <th className="px-5 py-3">{t.paymentStatusLabel}</th>
                  <th className="px-5 py-3 text-right">{t.grandTotal}</th>
                  <th className="px-5 py-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((entry) => {
                  const soldQty = entry.soldCoconuts ?? entry.totalCoconuts;
                  const paySummary = summarizeSalePayments(entry);
                  const isEditingThis = editingEntry?.id === entry.id;
                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors ${
                        isEditingThis ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-5 py-3.5 text-xs text-slate-600 font-mono-num whitespace-nowrap align-top">
                        {entry.date}
                      </td>
                      <td className="px-5 py-3.5 align-top">
                        <div className="font-medium text-slate-900">{entry.name}</div>
                        {entry.notes && (
                          <div className="mt-0.5 text-xs text-slate-500">{entry.notes}</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-num text-slate-700 whitespace-nowrap align-top">
                        {formatNumber(entry.totalCoconuts)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-num font-medium text-slate-900 whitespace-nowrap align-top">
                        {formatNumber(soldQty)}
                      </td>
                      <td className="px-5 py-3.5 align-top">
                        <div className="space-y-1 text-xs font-mono-num">
                          {entry.tiers.map((tier) => {
                            const tierPaid =
                              getTierStatus(tier, entry.paymentStatus) === 'paid';
                            return (
                              <div
                                key={tier.id}
                                className="flex flex-wrap items-center gap-x-2 text-slate-700"
                              >
                                <span>
                                  {formatNumber(tier.quantity)} ×{' '}
                                  {formatCurrency(tier.pricePerCoconut, lang)}
                                </span>
                                <span aria-hidden="true" className="text-slate-300">
                                  ·
                                </span>
                                <span
                                  className={
                                    tierPaid
                                      ? 'font-sans font-medium text-emerald-700'
                                      : 'font-sans font-medium text-amber-700'
                                  }
                                >
                                  {tierPaid ? t.paymentPaid : t.paymentUnpaid}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            paySummary.status === 'paid'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {paySummary.status === 'paid' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>
                            {paySummary.status === 'paid'
                              ? t.paymentPaid
                              : paySummary.status === 'unpaid'
                              ? t.paymentUnpaid
                              : t.paymentPartial}
                          </span>
                        </span>
                        {paySummary.status === 'partial' && (
                          <div className="mt-0.5 text-[11px] font-mono-num text-amber-700">
                            {t.paymentUnpaid}: {formatCurrency(paySummary.unpaidAmount, lang)}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold font-mono-num text-emerald-700 whitespace-nowrap align-top">
                        {formatCurrency(entry.total, lang)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap align-top">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            title={t.edit}
                            aria-label={t.edit}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(entry)}
                            title={t.delete}
                            aria-label={t.delete}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.deleteRecordTitle}
        description={t.deleteRecordDesc}
        details={
          deleteTarget
            ? [
                `${deleteTarget.date} · ${deleteTarget.name}`,
                `${t.totalCoconutsGiven}: ${formatNumber(deleteTarget.totalCoconuts)} · ${t.soldCoconutsCount}: ${formatNumber(deleteTarget.soldCoconuts ?? deleteTarget.totalCoconuts)} · ${formatCurrency(deleteTarget.total, lang)}`,
              ]
            : undefined
        }
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            if (editingEntry?.id === deleteTarget.id) {
              resetForm();
            }
            onDeleteSale(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
