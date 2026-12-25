import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  LayoutDashboard,
  Menu,
  Plus,
  Receipt,
  ShoppingBasket,
  TrendingUp,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { ExpensesView } from './components/ExpensesView';
import {
  MobileInstallBanner,
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';
import { PurchasesView } from './components/PurchasesView';
import { SalesView } from './components/SalesView';
import { SyncView } from './components/SyncView';
import { translations } from './i18n/translations';
import {
  deleteLedgerFromDrive,
  findLedgerDriveFile,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
  readLedgerFromDrive,
  saveLedgerToDrive,
} from './lib/googleDrive';
import {
  buildSampleLedger,
  loadLocalLedger,
  loadSavedLanguage,
  saveLanguage,
  saveLocalLedger,
} from './lib/storage';
import type {
  DriveFileMeta,
  ExpenseCategory,
  ExpenseEntry,
  Language,
  LedgerData,
  NavSection,
  PurchaseEntry,
  SaleEntry,
} from './types/ledger';

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadSavedLanguage());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [ledger, setLedger] = useState<LedgerData>(() => loadLocalLedger());

  // Quick-add modal triggers for child views
  const [purchaseModalSignal, setPurchaseModalSignal] = useState(0);
  const [saleModalSignal, setSaleModalSignal] = useState(0);
  const [expenseModalSignal, setExpenseModalSignal] = useState<{
    category: ExpenseCategory;
    nonce: number;
  } | null>(null);

  // Google Drive Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [driveFile, setDriveFile] = useState<DriveFileMeta | null>(null);
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(
    null
  );

  const t = translations[lang];

  const showToast = useCallback(
    (message: string, kind: 'success' | 'error' = 'success') => {
      setToast({ message, kind });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLanguageChange = (next: Language) => {
    setLang(next);
    saveLanguage(next);
    document.documentElement.lang = next;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Handle Android home screen long-press shortcut actions (?action=sale|purchase|expense)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (action === 'purchase') {
        setActiveSection('purchases');
        setPurchaseModalSignal((n) => n + 1);
      } else if (action === 'sale') {
        setActiveSection('sales');
        setSaleModalSignal((n) => n + 1);
      } else if (action === 'expense') {
        setActiveSection('expenses');
        setExpenseModalSignal((prev) => ({
          category: 'transport',
          nonce: (prev?.nonce ?? 0) + 1,
        }));
      }
      if (action) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // ignore URL parsing errors
    }
  }, []);

  const refreshDriveStatus = useCallback(async () => {
    if (!getAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setDriveBusy(true);
    setDriveError(null);
    try {
      const meta = await findLedgerDriveFile();
      setDriveFile(meta);
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toastErrorGeneric;
      if (msg === 'NO_ACCESS_TOKEN' || msg === 'TOKEN_EXPIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(msg);
      }
    } finally {
      setDriveBusy(false);
    }
  }, [t.toastErrorGeneric]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser) => {
        setUser(signedInUser);
        setNeedsAuth(false);
        void refreshDriveStatus();
      },
      (existingUser) => {
        setUser(existingUser);
        setNeedsAuth(true);
        setDriveFile(null);
      }
    );
    return () => unsubscribe();
  }, [refreshDriveStatus]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setDriveError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await refreshDriveStatus();
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toastErrorGeneric;
      setDriveError(msg);
      showToast(t.toastErrorGeneric, 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setDriveFile(null);
    setDriveError(null);
  };

  const handleSyncToDrive = async () => {
    if (!getAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setDriveBusy(true);
    setDriveError(null);
    try {
      const updatedMeta = await saveLedgerToDrive(ledger, driveFile?.id ?? null);
      setDriveFile(updatedMeta);
      showToast(t.toastSyncedToDrive, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toastErrorGeneric;
      if (msg === 'NO_ACCESS_TOKEN' || msg === 'TOKEN_EXPIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(msg);
      }
      showToast(t.toastErrorGeneric, 'error');
    } finally {
      setDriveBusy(false);
    }
  };

  const handleRestoreFromDrive = async () => {
    if (!driveFile || !getAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setDriveBusy(true);
    setDriveError(null);
    try {
      const remoteData = await readLedgerFromDrive(driveFile.id);
      const saved = saveLocalLedger(remoteData);
      setLedger(saved);
      showToast(t.toastRestoredFromDrive, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toastErrorGeneric;
      if (msg === 'NO_ACCESS_TOKEN' || msg === 'TOKEN_EXPIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(msg);
      }
      showToast(t.toastErrorGeneric, 'error');
    } finally {
      setDriveBusy(false);
    }
  };

  const handleDeleteDriveFile = async () => {
    if (!driveFile || !getAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setDriveBusy(true);
    setDriveError(null);
    try {
      await deleteLedgerFromDrive(driveFile.id);
      setDriveFile(null);
      showToast(t.toastDriveDeleted, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.toastErrorGeneric;
      if (msg === 'NO_ACCESS_TOKEN' || msg === 'TOKEN_EXPIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(msg);
      }
      showToast(t.toastErrorGeneric, 'error');
    } finally {
      setDriveBusy(false);
    }
  };

  // Ledger CRUD handlers (local-first persistence)
  const updateLedger = (updater: (prev: LedgerData) => LedgerData) => {
    setLedger((prev) => {
      const next = updater(prev);
      return saveLocalLedger(next);
    });
  };

  const handleSavePurchase = (entry: PurchaseEntry, isEdit: boolean) => {
    updateLedger((prev) => ({
      ...prev,
      purchases: isEdit
        ? prev.purchases.map((p) => (p.id === entry.id ? entry : p))
        : [entry, ...prev.purchases],
    }));
    showToast(t.toastSavedLocal, 'success');
  };

  const handleDeletePurchase = (id: string) => {
    updateLedger((prev) => ({
      ...prev,
      purchases: prev.purchases.filter((p) => p.id !== id),
    }));
    showToast(t.toastDeletedLocal, 'success');
  };

  const handleSaveSale = (entry: SaleEntry, isEdit: boolean) => {
    updateLedger((prev) => ({
      ...prev,
      sales: isEdit
        ? prev.sales.map((s) => (s.id === entry.id ? entry : s))
        : [entry, ...prev.sales],
    }));
    showToast(t.toastSavedLocal, 'success');
  };

  const handleDeleteSale = (id: string) => {
    updateLedger((prev) => ({
      ...prev,
      sales: prev.sales.filter((s) => s.id !== id),
    }));
    showToast(t.toastDeletedLocal, 'success');
  };

  const handleSaveExpense = (entry: ExpenseEntry, isEdit: boolean) => {
    updateLedger((prev) => ({
      ...prev,
      expenses: isEdit
        ? prev.expenses.map((e) => (e.id === entry.id ? entry : e))
        : [entry, ...prev.expenses],
    }));
    showToast(t.toastSavedLocal, 'success');
  };

  const handleDeleteExpense = (id: string) => {
    updateLedger((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    showToast(t.toastDeletedLocal, 'success');
  };

  const handleImportJson = (imported: LedgerData) => {
    const saved = saveLocalLedger(imported);
    setLedger(saved);
    showToast(t.toastImportedJson, 'success');
  };

  const handleLoadSampleData = () => {
    const sample = saveLocalLedger(buildSampleLedger());
    setLedger(sample);
    showToast(t.toastSampleLoaded, 'success');
  };

  const handleQuickAdd = (type: 'purchase' | 'sale' | 'transport' | 'worker') => {
    if (type === 'purchase') {
      setActiveSection('purchases');
      setPurchaseModalSignal((n) => n + 1);
    } else if (type === 'sale') {
      setActiveSection('sales');
      setSaleModalSignal((n) => n + 1);
    } else {
      setActiveSection('expenses');
      setExpenseModalSignal((prev) => ({
        category: type,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    }
    setMobileNavOpen(false);
  };

  const handleTopBarAction = () => {
    if (activeSection === 'purchases') {
      setPurchaseModalSignal((n) => n + 1);
    } else if (activeSection === 'sales') {
      setSaleModalSignal((n) => n + 1);
    } else if (activeSection === 'expenses') {
      setExpenseModalSignal((prev) => ({
        category: 'transport',
        nonce: (prev?.nonce ?? 0) + 1,
      }));
    } else {
      setActiveSection('sales');
      setSaleModalSignal((n) => n + 1);
    }
  };

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'purchases', label: t.navPurchases, icon: ShoppingBasket },
    { id: 'sales', label: t.navSales, icon: TrendingUp },
    { id: 'expenses', label: t.navExpenses, icon: Receipt },
    { id: 'sync', label: t.navSync, icon: Cloud },
  ];

  const currentNavLabel =
    navItems.find((item) => item.id === activeSection)?.label ?? t.navDashboard;

  const topBarActionLabel = (() => {
    if (activeSection === 'purchases') return t.addPurchase;
    if (activeSection === 'sales') return t.addNewEntry;
    if (activeSection === 'expenses') return t.addTransportExpense;
    return t.addNewEntry;
  })();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-4 py-5">
      <div>
        <div className="px-2 pb-5 border-b border-slate-100">
          <div className="text-base font-bold tracking-tight text-slate-900">
            {t.brandName}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 leading-snug">
            {t.brandSubtitle}
          </p>
        </div>

        <nav className="mt-4 space-y-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Language Toggle & Google Drive Quick Status */}
      <div className="space-y-4 border-t border-slate-100 pt-4">
        <div>
          <div className="px-1 text-[11px] font-medium text-slate-500">
            {t.languageLabel}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleLanguageChange('si')}
              className={`h-8 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                lang === 'si'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              සිංහල
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`h-8 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <PWAInstallButton lang={lang} variant="sidebar" />

        <button
          type="button"
          onClick={() => {
            setActiveSection('sync');
            setMobileNavOpen(false);
          }}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left hover:bg-slate-100 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-800 truncate">
              {needsAuth || !user
                ? 'Google Drive'
                : user.email ?? 'Google Drive'}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {needsAuth || !user
                ? lang === 'si'
                  ? 'සම්බන්ධ කරන්න'
                  : 'Connect to sync'
                : driveFile
                ? lang === 'si'
                  ? 'සම්බන්ධයි'
                  : 'Connected'
                : lang === 'si'
                ? 'Sync සූදානම්'
                : 'Ready to sync'}
            </div>
          </div>
          <Cloud
            className={`h-4 w-4 shrink-0 ${
              needsAuth || !user ? 'text-slate-400' : 'text-emerald-700'
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-[260px] max-w-[82vw] h-full">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label={t.close}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action button on right */}
        <header className="sticky top-0 z-30 safe-pt flex min-h-[64px] items-center justify-between gap-4 sm:gap-8 border-b border-slate-200 bg-white/95 px-4 sm:px-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                {t.brandName}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="truncate text-slate-600">{currentNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTopBarAction}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 sm:px-4 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{topBarActionLabel}</span>
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-7xl w-full mx-auto">
          <MobileInstallBanner lang={lang} />

          {activeSection === 'dashboard' && (
            <DashboardView
              lang={lang}
              t={t}
              ledger={ledger}
              onNavigate={setActiveSection}
              onOpenQuickAdd={handleQuickAdd}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeSection === 'purchases' && (
            <PurchasesView
              lang={lang}
              t={t}
              purchases={ledger.purchases}
              onSavePurchase={handleSavePurchase}
              onDeletePurchase={handleDeletePurchase}
              openModalSignal={purchaseModalSignal}
            />
          )}

          {activeSection === 'sales' && (
            <SalesView
              lang={lang}
              t={t}
              sales={ledger.sales}
              onSaveSale={handleSaveSale}
              onDeleteSale={handleDeleteSale}
              openModalSignal={saleModalSignal}
            />
          )}

          {activeSection === 'expenses' && (
            <ExpensesView
              lang={lang}
              t={t}
              expenses={ledger.expenses}
              onSaveExpense={handleSaveExpense}
              onDeleteExpense={handleDeleteExpense}
              openModalSignal={expenseModalSignal}
            />
          )}

          {activeSection === 'sync' && (
            <SyncView
              lang={lang}
              t={t}
              ledger={ledger}
              user={user}
              needsAuth={needsAuth}
              isLoggingIn={isLoggingIn}
              driveFile={driveFile}
              driveBusy={driveBusy}
              driveError={driveError}
              onGoogleLogin={handleGoogleLogin}
              onGoogleLogout={handleGoogleLogout}
              onRefreshDriveStatus={refreshDriveStatus}
              onSyncToDrive={handleSyncToDrive}
              onRestoreFromDrive={handleRestoreFromDrive}
              onDeleteDriveFile={handleDeleteDriveFile}
              onImportJson={handleImportJson}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200/70 px-4 py-4 text-center text-xs text-slate-400">
          Made by Sandun Arangalla
        </footer>
      </div>

      {/* Android / Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-sm lg:hidden safe-pb"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setMobileNavOpen(false);
              }}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium transition-colors ${
                active ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  active ? 'text-emerald-700' : 'text-slate-400'
                }`}
              />
              <span className="max-w-full truncate leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Offline Indicator */}
      <OfflineIndicator lang={lang} />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-50 rounded-lg border px-4 py-3 text-xs font-medium shadow-md ${
            toast.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-white text-slate-900'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
