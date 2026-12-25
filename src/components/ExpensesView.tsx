import React, { useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, Truck, Users, X } from 'lucide-react';
import { formatCurrency, type TranslationStrings } from '../i18n/translations';
import { matchesDateFilter } from '../lib/dateFilter';
import { downloadCsv, generateId, getTodayISO } from '../lib/storage';
import type {
  DateFilterPreset,
  ExpenseCategory,
  ExpenseEntry,
  Language,
} from '../types/ledger';
import { ConfirmDialog } from './ConfirmDialog';
import { DateFilterBar } from './DateFilterBar';

interface ExpensesViewProps {
  lang: Language;
  t: TranslationStrings;
  expenses: ExpenseEntry[];
  onSaveExpense: (entry: ExpenseEntry, isEdit: boolean) => void;
  onDeleteExpense: (id: string) => void;
  openModalSignal?: { category: ExpenseCategory; nonce: number } | null;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  lang,
  t,
  expenses,
  onSaveExpense,
  onDeleteExpense,
  openModalSignal = null,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | ExpenseCategory>('all');
  const [preset, setPreset] = useState<DateFilterPreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExpenseEntry | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>('transport');
  const [date, setDate] = useState(getTodayISO());
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<ExpenseEntry | null>(null);

  const openNewForm = (initialCat: ExpenseCategory) => {
    setEditingEntry(null);
    setCategory(initialCat);
    setDate(getTodayISO());
    setName('');
    setAmount('');
    setNotes('');
    setFormError('');
    setFormOpen(true);
  };

  useEffect(() => {
    if (openModalSignal && openModalSignal.nonce > 0) {
      openNewForm(openModalSignal.category);
    }
  }, [openModalSignal]);

  const openEditForm = (entry: ExpenseEntry) => {
    setEditingEntry(entry);
    setCategory(entry.category);
    setDate(entry.date);
    setName(entry.name);
    setAmount(String(entry.amount));
    setNotes(entry.notes ?? '');
    setFormError('');
    setFormOpen(true);
  };

  const dateAndSearchFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses
      .filter((e) => matchesDateFilter(e.date, preset, customFrom, customTo))
      .filter((e) =>
        q
          ? e.name.toLowerCase().includes(q) ||
            (e.notes ?? '').toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [expenses, preset, customFrom, customTo, searchQuery]);

  const tabFiltered = useMemo(() => {
    if (activeTab === 'all') return dateAndSearchFiltered;
    return dateAndSearchFiltered.filter((e) => e.category === activeTab);
  }, [dateAndSearchFiltered, activeTab]);

  const summary = useMemo(() => {
    const transportTotal = dateAndSearchFiltered
      .filter((e) => e.category === 'transport')
      .reduce((s, e) => s + e.amount, 0);
    const workerTotal = dateAndSearchFiltered
      .filter((e) => e.category === 'worker')
      .reduce((s, e) => s + e.amount, 0);
    return {
      transportTotal,
      workerTotal,
      allTotal: transportTotal + workerTotal,
    };
  }, [dateAndSearchFiltered]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!date || !name.trim()) {
      setFormError(t.validationRequired);
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setFormError(t.validationPositiveNumber);
      return;
    }

    const now = new Date().toISOString();
    const entry: ExpenseEntry = {
      id: editingEntry ? editingEntry.id : generateId('exp'),
      category,
      date,
      name: name.trim(),
      amount: amt,
      notes: notes.trim() || undefined,
      createdAt: editingEntry ? editingEntry.createdAt : now,
      updatedAt: now,
    };
    onSaveExpense(entry, Boolean(editingEntry));
    setFormOpen(false);
  };

  const handleExport = () => {
    downloadCsv(
      `coconut-expenses-${getTodayISO()}.csv`,
      [t.expenseDate, t.expenseCategory, t.transportNameLabel, t.expenseAmount, t.notesOptional],
      tabFiltered.map((e) => [
        e.date,
        e.category === 'transport' ? t.transportTab : t.workerTab,
        e.name,
        e.amount,
        e.notes ?? '',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.expensesTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.expensesSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openNewForm('transport')}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Truck className="h-4 w-4 text-amber-600" />
            <span>{t.addTransportExpense}</span>
          </button>
          <button
            type="button"
            onClick={() => openNewForm('worker')}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Users className="h-4 w-4" />
            <span>{t.addWorkerExpense}</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryTransportTotal}
          </div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatCurrency(summary.transportTotal, lang)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryWorkerTotal}
          </div>
          <div className="mt-1.5 text-xl font-bold text-slate-900 font-mono-num">
            {formatCurrency(summary.workerTotal, lang)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {t.summaryAllExpenses}
          </div>
          <div className="mt-1.5 text-xl font-bold text-red-600 font-mono-num">
            {formatCurrency(summary.allTotal, lang)}
          </div>
        </div>
      </div>

      {/* Category Segmented Tabs + Date Filter */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`min-h-[36px] rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.allExpensesTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('transport')}
            className={`min-h-[36px] rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'transport'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.transportTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('worker')}
            className={`min-h-[36px] rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'worker'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.workerTab}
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

      {/* Expenses Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {expenses.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t.expensesEmptyTitle}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {t.expensesEmptyDesc}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openNewForm('transport')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                <span>{t.addTransportExpense}</span>
              </button>
              <button
                type="button"
                onClick={() => openNewForm('worker')}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" />
                <span>{t.addWorkerExpense}</span>
              </button>
            </div>
          </div>
        ) : tabFiltered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h2 className="text-base font-semibold text-slate-900">{t.noResultsTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">{t.noResultsDesc}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-6 py-3">{t.expenseDate}</th>
                  <th className="px-6 py-3">{t.expenseCategory}</th>
                  <th className="px-6 py-3">
                    {lang === 'si' ? 'නම / විස්තරය' : 'Name / Description'}
                  </th>
                  <th className="px-6 py-3 text-right">{t.expenseAmount}</th>
                  <th className="px-6 py-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tabFiltered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 text-xs text-slate-600 font-mono-num whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {entry.category === 'transport' ? t.typeTransport : t.typeWorker}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-900">{entry.name}</div>
                      {entry.notes && (
                        <div className="mt-0.5 text-xs text-slate-500">{entry.notes}</div>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold font-mono-num text-red-600 whitespace-nowrap">
                      {formatCurrency(entry.amount, lang)}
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

      {/* Add / Edit Expense Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingEntry
                  ? t.editExpense
                  : category === 'transport'
                  ? t.addTransportExpense
                  : t.addWorkerExpense}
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

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {t.expenseCategory}
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCategory('transport')}
                    className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors ${
                      category === 'transport'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    <span>{t.transportTab}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('worker')}
                    className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors ${
                      category === 'worker'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    <span>{t.workerTab}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {t.expenseDate}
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
                    {t.expenseAmount}
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000.00"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {category === 'transport'
                    ? t.transportNameLabel
                    : t.workerNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    category === 'transport'
                      ? t.transportNamePlaceholder
                      : t.workerNamePlaceholder
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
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
                `${deleteTarget.date} · ${
                  deleteTarget.category === 'transport' ? t.typeTransport : t.typeWorker
                }`,
                `${deleteTarget.name} · ${formatCurrency(deleteTarget.amount, lang)}`,
              ]
            : undefined
        }
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteExpense(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
