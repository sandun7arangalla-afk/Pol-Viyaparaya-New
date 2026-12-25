import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Database,
  Download,
  Package,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatCurrency, formatNumber, type TranslationStrings } from '../i18n/translations';
import { matchesDateFilter } from '../lib/dateFilter';
import { downloadCsv, getTodayISO } from '../lib/storage';
import type {
  DateFilterPreset,
  Language,
  LedgerData,
  NavSection,
} from '../types/ledger';
import { DateFilterBar } from './DateFilterBar';
import { summarizeSalePayments } from './SalesView';

interface DashboardViewProps {
  lang: Language;
  t: TranslationStrings;
  ledger: LedgerData;
  onNavigate: (section: NavSection) => void;
  onOpenQuickAdd: (type: 'purchase' | 'sale' | 'transport' | 'worker') => void;
  onLoadSampleData: () => void;
}

interface DayBucket {
  date: string;
  sales: number;
  purchases: number;
  expenses: number;
}

interface MonthBucket {
  month: string; // YYYY-MM
  sales: number;
  purchases: number;
  expenses: number;
  profit: number;
  margin: number;
}

function formatMonthLabel(ym: string, lang: Language): string {
  const [yStr, mStr] = ym.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return ym;
  try {
    const d = new Date(y, m - 1, 1);
    return d.toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-US', {
      year: 'numeric',
      month: 'short',
    });
  } catch {
    return ym;
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  t,
  ledger,
  onNavigate,
  onOpenQuickAdd,
  onLoadSampleData,
}) => {
  const [preset, setPreset] = useState<DateFilterPreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [hoveredDay, setHoveredDay] = useState<DayBucket | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [hoveredMonth, setHoveredMonth] = useState<MonthBucket | null>(null);

  const isCompletelyEmpty =
    ledger.purchases.length === 0 &&
    ledger.sales.length === 0 &&
    ledger.expenses.length === 0;

  const filtered = useMemo(() => {
    const purchases = ledger.purchases.filter((p) =>
      matchesDateFilter(p.date, preset, customFrom, customTo)
    );
    const sales = ledger.sales.filter((s) =>
      matchesDateFilter(s.date, preset, customFrom, customTo)
    );
    const expenses = ledger.expenses.filter((e) =>
      matchesDateFilter(e.date, preset, customFrom, customTo)
    );
    return { purchases, sales, expenses };
  }, [ledger, preset, customFrom, customTo]);

  const metrics = useMemo(() => {
    const totalSales = filtered.sales.reduce((sum, s) => sum + s.total, 0);
    const totalCoconutsSold = filtered.sales.reduce(
      (sum, s) => sum + s.totalCoconuts,
      0
    );
    const totalPurchases = filtered.purchases.reduce((sum, p) => sum + p.total, 0);
    const totalCoconutsBought = filtered.purchases.reduce(
      (sum, p) => sum + p.quantity,
      0
    );
    const transportExpenses = filtered.expenses
      .filter((e) => e.category === 'transport')
      .reduce((sum, e) => sum + e.amount, 0);
    const workerExpenses = filtered.expenses
      .filter((e) => e.category === 'worker')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalExpenses = transportExpenses + workerExpenses;
    const netProfit = totalSales - totalPurchases - totalExpenses;
    const profitMargin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0;

    // Stock balance is always calculated across all-time inventory unless filtered
    const allBought = ledger.purchases.reduce((sum, p) => sum + p.quantity, 0);
    const allSold = ledger.sales.reduce((sum, s) => sum + s.totalCoconuts, 0);
    const stockBalance = allBought - allSold;

    const totalCoconutsBilled = filtered.sales.reduce(
      (sum, s) => sum + (s.soldCoconuts ?? s.totalCoconuts),
      0
    );

    const avgBuyPrice =
      totalCoconutsBought > 0 ? totalPurchases / totalCoconutsBought : 0;
    const avgSellPrice =
      totalCoconutsBilled > 0 ? totalSales / totalCoconutsBilled : 0;
    const avgSpread =
      avgBuyPrice > 0 && avgSellPrice > 0 ? avgSellPrice - avgBuyPrice : 0;

    return {
      totalSales,
      totalCoconutsSold,
      totalPurchases,
      totalCoconutsBought,
      transportExpenses,
      workerExpenses,
      totalExpenses,
      netProfit,
      profitMargin,
      stockBalance,
      avgBuyPrice,
      avgSellPrice,
      avgSpread,
    };
  }, [filtered, ledger.purchases, ledger.sales]);

  const dailyBuckets = useMemo(() => {
    const map = new Map<string, DayBucket>();
    const ensure = (date: string) => {
      let bucket = map.get(date);
      if (!bucket) {
        bucket = { date, sales: 0, purchases: 0, expenses: 0 };
        map.set(date, bucket);
      }
      return bucket;
    };
    filtered.sales.forEach((s) => {
      ensure(s.date).sales += s.total;
    });
    filtered.purchases.forEach((p) => {
      ensure(p.date).purchases += p.total;
    });
    filtered.expenses.forEach((e) => {
      ensure(e.date).expenses += e.amount;
    });
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10);
  }, [filtered]);

  const recentActivity = useMemo(() => {
    type ActivityRow = {
      id: string;
      date: string;
      updatedAt: string;
      type: 'purchase' | 'sale' | 'transport' | 'worker';
      name: string;
      meta: string;
      amount: number;
      isInflow: boolean;
      targetSection: NavSection;
    };

    const rows: ActivityRow[] = [
      ...filtered.purchases.map((p) => ({
        id: p.id,
        date: p.date,
        updatedAt: p.updatedAt,
        type: 'purchase' as const,
        name: p.name,
        meta: `${formatNumber(p.quantity)} ${t.coconutsUnit} × ${formatCurrency(p.pricePerCoconut, lang)}`,
        amount: p.total,
        isInflow: false,
        targetSection: 'purchases' as const,
      })),
      ...filtered.sales.map((s) => {
        const pay = summarizeSalePayments(s);
        const payLabel =
          pay.status === 'paid'
            ? t.paymentPaid
            : pay.status === 'unpaid'
            ? t.paymentUnpaid
            : t.paymentPartial;
        return {
          id: s.id,
          date: s.date,
          updatedAt: s.updatedAt,
          type: 'sale' as const,
          name: s.name,
          meta: `${formatNumber(s.soldCoconuts ?? s.totalCoconuts)} / ${formatNumber(s.totalCoconuts)} ${t.coconutsUnit} · ${payLabel}`,
          amount: s.total,
          isInflow: true,
          targetSection: 'sales' as const,
        };
      }),
      ...filtered.expenses.map((e) => ({
        id: e.id,
        date: e.date,
        updatedAt: e.updatedAt,
        type: e.category,
        name: e.name,
        meta: e.category === 'transport' ? t.typeTransport : t.typeWorker,
        amount: e.amount,
        isInflow: false,
        targetSection: 'expenses' as const,
      })),
    ];

    return rows
      .sort((a, b) => {
        const d = b.date.localeCompare(a.date);
        return d !== 0 ? d : b.updatedAt.localeCompare(a.updatedAt);
      })
      .slice(0, 8);
  }, [filtered, lang, t]);

  const maxChartValue = useMemo(() => {
    let max = 0;
    dailyBuckets.forEach((b) => {
      max = Math.max(max, b.sales, b.purchases, b.expenses);
    });
    return max > 0 ? max : 1;
  }, [dailyBuckets]);

  const allMonthlyBuckets = useMemo<MonthBucket[]>(() => {
    const map = new Map<string, { sales: number; purchases: number; expenses: number }>();
    const ensure = (dateStr: string) => {
      const ym = dateStr.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) return null;
      let bucket = map.get(ym);
      if (!bucket) {
        bucket = { sales: 0, purchases: 0, expenses: 0 };
        map.set(ym, bucket);
      }
      return bucket;
    };
    ledger.sales.forEach((s) => {
      const b = ensure(s.date);
      if (b) b.sales += s.total;
    });
    ledger.purchases.forEach((p) => {
      const b = ensure(p.date);
      if (b) b.purchases += p.total;
    });
    ledger.expenses.forEach((e) => {
      const b = ensure(e.date);
      if (b) b.expenses += e.amount;
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => {
        const profit = v.sales - v.purchases - v.expenses;
        const margin = v.sales > 0 ? (profit / v.sales) * 100 : 0;
        return {
          month,
          sales: v.sales,
          purchases: v.purchases,
          expenses: v.expenses,
          profit,
          margin,
        };
      });
  }, [ledger.purchases, ledger.sales, ledger.expenses]);

  const availableYears = useMemo(() => {
    const set = new Set<string>();
    allMonthlyBuckets.forEach((b) => set.add(b.month.slice(0, 4)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [allMonthlyBuckets]);

  const monthlyBuckets = useMemo(() => {
    if (selectedYear === 'all') return allMonthlyBuckets;
    return allMonthlyBuckets.filter((b) => b.month.startsWith(`${selectedYear}-`));
  }, [allMonthlyBuckets, selectedYear]);

  const monthlyTotals = useMemo(() => {
    const sales = monthlyBuckets.reduce((s, b) => s + b.sales, 0);
    const purchases = monthlyBuckets.reduce((s, b) => s + b.purchases, 0);
    const expenses = monthlyBuckets.reduce((s, b) => s + b.expenses, 0);
    const profit = sales - purchases - expenses;
    const margin = sales > 0 ? (profit / sales) * 100 : 0;
    return { sales, purchases, expenses, profit, margin };
  }, [monthlyBuckets]);

  const maxMonthlyAbsProfit = useMemo(() => {
    let max = 0;
    monthlyBuckets.forEach((b) => {
      max = Math.max(max, Math.abs(b.profit));
    });
    return max > 0 ? max : 1;
  }, [monthlyBuckets]);

  const handleExportMonthlyCsv = () => {
    downloadCsv(
      `monthly-profit-${getTodayISO()}.csv`,
      [
        t.monthCol,
        t.chartSalesLegend,
        t.chartPurchasesLegend,
        t.chartExpensesLegend,
        t.monthlyProfitCol,
        t.monthlyMarginCol,
      ],
      monthlyBuckets.map((b) => [
        b.month,
        b.sales,
        b.purchases,
        b.expenses,
        b.profit,
        `${b.margin.toFixed(1)}%`,
      ])
    );
  };

  const handleSelectMonthFilter = (ym: string) => {
    const [yStr, mStr] = ym.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    const lastDay = new Date(y, m, 0).getDate();
    const from = `${ym}-01`;
    const to = `${ym}-${String(lastDay).padStart(2, '0')}`;
    if (preset === 'custom' && customFrom === from && customTo === to) {
      setPreset('all');
      setCustomFrom('');
      setCustomTo('');
    } else {
      setPreset('custom');
      setCustomFrom(from);
      setCustomTo(to);
    }
  };

  const isProfit = metrics.netProfit >= 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.dashboardTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.dashboardSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenQuickAdd('purchase')}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 text-amber-600" />
            <span>{t.navPurchases}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('sale')}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.navSales}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('transport')}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 text-red-600" />
            <span>{t.navExpenses}</span>
          </button>
        </div>
      </div>

      {isCompletelyEmpty && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              {lang === 'si'
                ? 'ඔබේ පොල් ව්‍යාපාර ගිණුම් ආරම්භ කිරීමට සූදානම්'
                : 'Ready to track your coconut business'}
            </h2>
            <p className="text-sm text-slate-600">
              {lang === 'si'
                ? 'මිලදී ගැනීම්, විකිණීම් හෝ වියදම් සටහන් එක් කරන්න — නැතහොත් පද්ධතිය අත්හදා බැලීමට නියැදි දත්ත පූරණය කරන්න.'
                : 'Log your first purchase, sale, or expense entry — or load sample records to preview how the ledger works.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Database className="h-4 w-4 text-emerald-700" />
              <span>{t.loadSampleData}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickAdd('purchase')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{t.logFirstPurchase}</span>
            </button>
          </div>
        </div>
      )}

      <DateFilterBar
        t={t}
        preset={preset}
        onPresetChange={setPreset}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFromChange={setCustomFrom}
        onCustomToChange={setCustomTo}
        showSearch={false}
      />

      {/* 5-card KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.kpiTotalSales}</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 font-mono-num">
            {formatCurrency(metrics.totalSales, lang)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            {t.kpiNutsSold}: {formatNumber(metrics.totalCoconutsSold)} {t.coconutsUnit}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.kpiTotalPurchases}</span>
            <ArrowDownRight className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 font-mono-num">
            {formatCurrency(metrics.totalPurchases, lang)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            {t.kpiNutsBought}: {formatNumber(metrics.totalCoconutsBought)} {t.coconutsUnit}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.kpiTotalExpenses}</span>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 font-mono-num">
            {formatCurrency(metrics.totalExpenses, lang)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num truncate">
            {t.kpiTransportSplit}: {formatCurrency(metrics.transportExpenses, lang)} · {t.kpiWorkerSplit}:{' '}
            {formatCurrency(metrics.workerExpenses, lang)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{isProfit ? t.kpiNetProfit : t.kpiNetLoss}</span>
            {isProfit ? (
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </div>
          <div
            className={`mt-2.5 text-2xl font-bold tracking-tight font-mono-num ${
              isProfit ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {formatCurrency(metrics.netProfit, lang)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono-num">
            {t.kpiProfitMargin}: {metrics.profitMargin.toFixed(1)}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.kpiStockBalance}</span>
            <Package className="h-4 w-4 text-slate-500" />
          </div>
          <div
            className={`mt-2.5 text-2xl font-bold tracking-tight font-mono-num ${
              metrics.stockBalance < 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {formatNumber(metrics.stockBalance)} {t.coconutsUnit}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {metrics.stockBalance < 0 ? t.kpiStockDeficit : t.kpiStockDesc}
          </div>
        </div>
      </div>

      {/* Charts + Benchmarks Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
        {/* Daily Cashflow SVG Bar Chart */}
        <div className="lg:col-span-2 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {t.chartCashflowTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{t.chartCashflowDesc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                {t.chartSalesLegend}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                {t.chartPurchasesLegend}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
                {t.chartExpensesLegend}
              </span>
            </div>
          </div>

          {dailyBuckets.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-slate-400">
              {t.chartNoData}
            </div>
          ) : (
            <div className="mt-6">
              {hoveredDay && (
                <div className="mb-3 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-2 text-xs font-mono-num text-slate-700">
                  <span className="font-semibold text-slate-900">{hoveredDay.date}</span>
                  <span className="text-emerald-700">
                    {t.chartSalesLegend}: {formatCurrency(hoveredDay.sales, lang)}
                  </span>
                  <span className="text-amber-700">
                    {t.chartPurchasesLegend}: {formatCurrency(hoveredDay.purchases, lang)}
                  </span>
                  <span className="text-red-600">
                    {t.chartExpensesLegend}: {formatCurrency(hoveredDay.expenses, lang)}
                  </span>
                </div>
              )}

              <div className="w-full overflow-x-auto">
                <div className="min-w-[480px]">
                  <svg
                    viewBox={`0 0 ${Math.max(dailyBuckets.length * 68, 480)} 210`}
                    className="h-56 w-full"
                    role="img"
                    aria-label={t.chartCashflowTitle}
                  >
                    {/* Horizontal guide lines */}
                    {[0.25, 0.5, 0.75, 1].map((ratio) => {
                      const y = 175 - ratio * 150;
                      return (
                        <line
                          key={ratio}
                          x1={0}
                          y1={y}
                          x2={Math.max(dailyBuckets.length * 68, 480)}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray="3 3"
                          strokeWidth={1}
                        />
                      );
                    })}
                    <line
                      x1={0}
                      y1={175}
                      x2={Math.max(dailyBuckets.length * 68, 480)}
                      y2={175}
                      stroke="#cbd5e1"
                      strokeWidth={1}
                    />

                    {dailyBuckets.map((b, idx) => {
                      const slotWidth =
                        Math.max(dailyBuckets.length * 68, 480) / dailyBuckets.length;
                      const centerX = idx * slotWidth + slotWidth / 2;
                      const barW = 12;
                      const salesH = (b.sales / maxChartValue) * 150;
                      const purH = (b.purchases / maxChartValue) * 150;
                      const expH = (b.expenses / maxChartValue) * 150;

                      return (
                        <g
                          key={b.date}
                          onMouseEnter={() => setHoveredDay(b)}
                          onMouseLeave={() => setHoveredDay(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={centerX - slotWidth / 2}
                            y={10}
                            width={slotWidth}
                            height={180}
                            fill="transparent"
                          />
                          <rect
                            x={centerX - barW * 1.6}
                            y={175 - salesH}
                            width={barW}
                            height={Math.max(salesH, b.sales > 0 ? 3 : 0)}
                            rx={2}
                            fill="#16a34a"
                          />
                          <rect
                            x={centerX - barW * 0.5}
                            y={175 - purH}
                            width={barW}
                            height={Math.max(purH, b.purchases > 0 ? 3 : 0)}
                            rx={2}
                            fill="#f59e0b"
                          />
                          <rect
                            x={centerX + barW * 0.6}
                            y={175 - expH}
                            width={barW}
                            height={Math.max(expH, b.expenses > 0 ? 3 : 0)}
                            rx={2}
                            fill="#ef4444"
                          />
                          <text
                            x={centerX}
                            y={196}
                            textAnchor="middle"
                            fill="#64748b"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {b.date.slice(5)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Unit Price Benchmarks & Expense Breakdown */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.unitEconomicsTitle}
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-slate-600">{t.avgBuyPrice}</span>
                <span className="text-sm font-semibold text-slate-900 font-mono-num">
                  {formatCurrency(metrics.avgBuyPrice, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-slate-600">{t.avgSellPrice}</span>
                <span className="text-sm font-semibold text-emerald-700 font-mono-num">
                  {formatCurrency(metrics.avgSellPrice, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-slate-600">{t.avgSpreadPerNut}</span>
                <span
                  className={`text-sm font-semibold font-mono-num ${
                    metrics.avgSpread >= 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {formatCurrency(metrics.avgSpread, lang)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.expenseShareTitle}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{t.transportTab}</span>
                  <span className="font-mono-num font-medium text-slate-900">
                    {formatCurrency(metrics.transportExpenses, lang)}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{
                      width: `${
                        metrics.totalExpenses > 0
                          ? (metrics.transportExpenses / metrics.totalExpenses) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{t.workerTab}</span>
                  <span className="font-mono-num font-medium text-slate-900">
                    {formatCurrency(metrics.workerExpenses, lang)}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-700 transition-all"
                    style={{
                      width: `${
                        metrics.totalExpenses > 0
                          ? (metrics.workerExpenses / metrics.totalExpenses) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Profit Section (Chart + Breakdown Table) */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.monthlyProfitTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{t.monthlyProfitDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {availableYears.length > 1 && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSelectedYear('all')}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedYear === 'all'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.monthlyAllYears}
                </button>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`h-8 rounded-md px-3 text-xs font-medium font-mono-num transition-colors whitespace-nowrap ${
                      selectedYear === yr
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}

            {monthlyBuckets.length > 0 && (
              <button
                type="button"
                onClick={handleExportMonthlyCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" />
                <span>{t.exportCsv}</span>
              </button>
            )}
          </div>
        </div>

        {monthlyBuckets.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            {t.monthlyNoData}
          </div>
        ) : (
          <div>
            {/* Monthly Profit Bar Chart */}
            <div className="px-6 pt-5 pb-4">
              {hoveredMonth && (
                <div className="mb-3 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-2 text-xs font-mono-num text-slate-700">
                  <span className="font-semibold text-slate-900">
                    {formatMonthLabel(hoveredMonth.month, lang)}
                  </span>
                  <span
                    className={
                      hoveredMonth.profit >= 0
                        ? 'font-semibold text-emerald-700'
                        : 'font-semibold text-red-600'
                    }
                  >
                    {t.monthlyProfitCol}: {formatCurrency(hoveredMonth.profit, lang)}
                  </span>
                  <span className="text-slate-600">
                    {t.chartSalesLegend}: {formatCurrency(hoveredMonth.sales, lang)}
                  </span>
                  <span className="text-slate-600">
                    {t.chartPurchasesLegend}: {formatCurrency(hoveredMonth.purchases, lang)}
                  </span>
                  <span className="text-slate-600">
                    {t.chartExpensesLegend}: {formatCurrency(hoveredMonth.expenses, lang)}
                  </span>
                </div>
              )}

              <div className="w-full overflow-x-auto">
                <div className="min-w-[420px]">
                  <svg
                    viewBox={`0 0 ${Math.max(monthlyBuckets.length * 86, 480)} 180`}
                    className="h-44 w-full"
                    role="img"
                    aria-label={t.monthlyProfitTitle}
                  >
                    <line
                      x1={0}
                      y1={140}
                      x2={Math.max(monthlyBuckets.length * 86, 480)}
                      y2={140}
                      stroke="#cbd5e1"
                      strokeWidth={1}
                    />
                    {[0.33, 0.66, 1].map((ratio) => {
                      const y = 140 - ratio * 115;
                      return (
                        <line
                          key={ratio}
                          x1={0}
                          y1={y}
                          x2={Math.max(monthlyBuckets.length * 86, 480)}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray="3 3"
                          strokeWidth={1}
                        />
                      );
                    })}

                    {monthlyBuckets.map((b, idx) => {
                      const totalW = Math.max(monthlyBuckets.length * 86, 480);
                      const slotW = totalW / monthlyBuckets.length;
                      const cx = idx * slotW + slotW / 2;
                      const barW = Math.min(34, slotW * 0.48);
                      const barH = Math.max(
                        (Math.abs(b.profit) / maxMonthlyAbsProfit) * 115,
                        b.profit !== 0 ? 4 : 2
                      );
                      const isPositive = b.profit >= 0;

                      return (
                        <g
                          key={b.month}
                          onMouseEnter={() => setHoveredMonth(b)}
                          onMouseLeave={() => setHoveredMonth(null)}
                          onClick={() => handleSelectMonthFilter(b.month)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={cx - slotW / 2}
                            y={8}
                            width={slotW}
                            height={160}
                            fill="transparent"
                          />
                          <rect
                            x={cx - barW / 2}
                            y={140 - barH}
                            width={barW}
                            height={barH}
                            rx={3}
                            fill={isPositive ? '#16a34a' : '#dc2626'}
                          />
                          <text
                            x={cx}
                            y={162}
                            textAnchor="middle"
                            fill="#64748b"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {b.month}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>

            {/* Monthly Breakdown Table */}
            <div className="overflow-x-auto border-t border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-6 py-3">{t.monthCol}</th>
                    <th className="px-6 py-3 text-right">{t.chartSalesLegend}</th>
                    <th className="px-6 py-3 text-right">{t.chartPurchasesLegend}</th>
                    <th className="px-6 py-3 text-right">{t.chartExpensesLegend}</th>
                    <th className="px-6 py-3 text-right">{t.monthlyProfitCol}</th>
                    <th className="px-6 py-3 text-right">{t.monthlyMarginCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...monthlyBuckets].reverse().map((b) => {
                    const isMonthPositive = b.profit >= 0;
                    const isActiveMonth =
                      preset === 'custom' &&
                      customFrom.startsWith(b.month) &&
                      customTo.startsWith(b.month);
                    return (
                      <tr
                        key={b.month}
                        onClick={() => handleSelectMonthFilter(b.month)}
                        className={`cursor-pointer transition-colors ${
                          isActiveMonth ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-6 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                          <span>{formatMonthLabel(b.month, lang)}</span>
                          <span className="ml-2 text-xs text-slate-400 font-mono-num">
                            {b.month}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono-num text-slate-800 whitespace-nowrap">
                          {formatCurrency(b.sales, lang)}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono-num text-slate-700 whitespace-nowrap">
                          {formatCurrency(b.purchases, lang)}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono-num text-slate-700 whitespace-nowrap">
                          {formatCurrency(b.expenses, lang)}
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right font-semibold font-mono-num whitespace-nowrap ${
                            isMonthPositive ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {formatCurrency(b.profit, lang)}
                        </td>
                        <td className="px-6 py-3.5 text-right text-xs font-mono-num text-slate-600 whitespace-nowrap">
                          {b.margin.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50/70 text-xs font-semibold">
                  <tr>
                    <td className="px-6 py-3 text-slate-900">{t.monthlyTotalRow}</td>
                    <td className="px-6 py-3 text-right font-mono-num text-slate-900 whitespace-nowrap">
                      {formatCurrency(monthlyTotals.sales, lang)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-num text-slate-900 whitespace-nowrap">
                      {formatCurrency(monthlyTotals.purchases, lang)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-num text-slate-900 whitespace-nowrap">
                      {formatCurrency(monthlyTotals.expenses, lang)}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-mono-num whitespace-nowrap ${
                        monthlyTotals.profit >= 0 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(monthlyTotals.profit, lang)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-num text-slate-700 whitespace-nowrap">
                      {monthlyTotals.margin.toFixed(1)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Recent Ledger Activity Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t.recentActivityTitle}
          </h2>
          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigate('purchases')}
              className="text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              {t.navPurchases}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              {t.navSales}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              {t.navExpenses}
            </button>
          </div>
        </div>

        {recentActivity.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            {t.noResultsTitle}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-6 py-3">{t.purchaseDate}</th>
                  <th className="px-6 py-3">{t.expenseCategory}</th>
                  <th className="px-6 py-3">
                    {lang === 'si' ? 'නම / විස්තරය' : 'Party / Description'}
                  </th>
                  <th className="px-6 py-3 text-right">
                    {lang === 'si' ? 'මුදල' : 'Amount'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentActivity.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onNavigate(row.targetSection)}
                    className="cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-3.5 text-xs text-slate-600 font-mono-num whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {row.type === 'purchase' && t.typePurchase}
                      {row.type === 'sale' && t.typeSale}
                      {row.type === 'transport' && t.typeTransport}
                      {row.type === 'worker' && t.typeWorker}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-900">{row.name}</div>
                      <div className="text-xs text-slate-500 font-mono-num">
                        {row.meta}
                      </div>
                    </td>
                    <td
                      className={`px-6 py-3.5 text-right font-semibold font-mono-num whitespace-nowrap ${
                        row.isInflow ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {row.isInflow ? '+' : '-'} {formatCurrency(row.amount, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
