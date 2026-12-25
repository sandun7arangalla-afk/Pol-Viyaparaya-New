import React, { useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  HardDrive,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import type { TranslationStrings } from '../i18n/translations';
import { formatDisplayDateTime } from '../lib/dateFilter';
import { getTodayISO } from '../lib/storage';
import type { DriveFileMeta, Language, LedgerData } from '../types/ledger';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';
import { PWAInstallButton } from './PWAInstallButton';

interface SyncViewProps {
  lang: Language;
  t: TranslationStrings;
  ledger: LedgerData;
  user: User | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  driveFile: DriveFileMeta | null;
  driveBusy: boolean;
  driveError: string | null;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onRefreshDriveStatus: () => void;
  onSyncToDrive: () => Promise<void>;
  onRestoreFromDrive: () => Promise<void>;
  onDeleteDriveFile: () => Promise<void>;
  onImportJson: (data: LedgerData) => void;
}

export const SyncView: React.FC<SyncViewProps> = ({
  lang,
  t,
  ledger,
  user,
  needsAuth,
  isLoggingIn,
  driveFile,
  driveBusy,
  driveError,
  onGoogleLogin,
  onGoogleLogout,
  onRefreshDriveStatus,
  onSyncToDrive,
  onRestoreFromDrive,
  onDeleteDriveFile,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmMode, setConfirmMode] = useState<
    'sync_drive' | 'restore_drive' | 'delete_drive' | 'import_json' | null
  >(null);
  const [pendingJson, setPendingJson] = useState<LedgerData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(ledger, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pol-business-backup-${getTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<LedgerData>;
        if (
          !Array.isArray(parsed.purchases) ||
          !Array.isArray(parsed.sales) ||
          !Array.isArray(parsed.expenses)
        ) {
          setImportError(t.toastErrorGeneric);
          return;
        }
        setPendingJson({
          version: 1,
          updatedAt:
            typeof parsed.updatedAt === 'string'
              ? parsed.updatedAt
              : new Date().toISOString(),
          purchases: parsed.purchases,
          sales: parsed.sales,
          expenses: parsed.expenses,
        });
        setConfirmMode('import_json');
      } catch {
        setImportError(t.toastErrorGeneric);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const syncComparisonLabel = (() => {
    if (!driveFile) return t.syncStatusNoRemote;
    const localTs = new Date(ledger.updatedAt).getTime();
    const driveTs = new Date(driveFile.modifiedTime).getTime();
    if (Math.abs(localTs - driveTs) <= 60_000) return t.syncStatusInSync;
    return localTs > driveTs ? t.syncStatusDeviceNewer : t.syncStatusDriveNewer;
  })();

  const totalRecords =
    ledger.purchases.length + ledger.sales.length + ledger.expenses.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.syncTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.syncSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
        {/* Local Device Storage Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                <HardDrive className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {t.deviceStorageTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{t.deviceStorageDesc}</p>
              </div>
            </div>

            <div className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
              <div className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-500">{t.lastUpdatedDevice}</span>
                <span className="font-mono-num text-xs font-medium text-slate-900">
                  {formatDisplayDateTime(ledger.updatedAt, lang)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-500">{t.recordsSummary}</span>
                <span className="font-mono-num text-xs font-medium text-slate-900">
                  {ledger.purchases.length} {t.navPurchases} · {ledger.sales.length}{' '}
                  {t.navSales} · {ledger.expenses.length} {t.navExpenses}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-500">
                  {lang === 'si' ? 'තත්ත්වය' : 'Status'}
                </span>
                <span className="text-xs font-medium text-emerald-700">
                  {t.deviceStatusSaved}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            {importError && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {importError}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <PWAInstallButton lang={lang} variant="card" />
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>{t.exportJsonBackup}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <Upload className="h-4 w-4 text-slate-500" />
                <span>{t.importJsonBackup}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        </section>

        {/* Google Drive Sync Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-emerald-700">
                <Cloud className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {t.driveSyncTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{t.driveSyncDesc}</p>
              </div>
            </div>

            {driveError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {driveError}
              </div>
            )}

            {needsAuth || !user ? (
              <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm text-slate-700">{t.driveAuthPrompt}</p>
                <div className="mt-4">
                  <GoogleSignInButton
                    onClick={onGoogleLogin}
                    disabled={isLoggingIn}
                    label="Sign in with Google"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
                <div className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-slate-500">{t.driveSignedInAs}</span>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="truncate text-xs font-medium text-slate-900">
                      {user.email ?? user.displayName}
                    </span>
                    <button
                      type="button"
                      onClick={onGoogleLogout}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 whitespace-nowrap shrink-0"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t.signOut}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-slate-500">{t.driveFileLabel}</span>
                  <span className="font-mono-num text-xs font-medium text-slate-900">
                    {driveFile ? driveFile.name : t.driveNotFound}
                  </span>
                </div>

                {driveFile && (
                  <div className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span className="text-slate-500">{t.driveLastModified}</span>
                    <span className="font-mono-num text-xs font-medium text-slate-900">
                      {formatDisplayDateTime(driveFile.modifiedTime, lang)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-slate-500">
                    {lang === 'si' ? 'Sync තත්ත්වය' : 'Sync Status'}
                  </span>
                  <span className="text-xs font-medium text-slate-800">
                    {syncComparisonLabel}
                  </span>
                </div>
              </div>
            )}
          </div>

          {!needsAuth && user && (
            <div className="mt-6 border-t border-slate-100 pt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={driveBusy}
                onClick={() => {
                  if (driveFile) {
                    setConfirmMode('sync_drive');
                  } else {
                    void onSyncToDrive();
                  }
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-medium text-white hover:bg-emerald-800 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <CloudUpload className="h-4 w-4" />
                <span>{t.syncToDriveBtn}</span>
              </button>

              {driveFile && (
                <button
                  type="button"
                  disabled={driveBusy}
                  onClick={() => setConfirmMode('restore_drive')}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <CloudDownload className="h-4 w-4 text-slate-500" />
                  <span>{t.restoreFromDriveBtn}</span>
                </button>
              )}

              <button
                type="button"
                disabled={driveBusy}
                onClick={onRefreshDriveStatus}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${driveBusy ? 'animate-spin' : ''}`} />
                <span>{t.driveCheckStatus}</span>
              </button>

              {driveFile && (
                <button
                  type="button"
                  disabled={driveBusy}
                  onClick={() => setConfirmMode('delete_drive')}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60 whitespace-nowrap ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.deleteDriveFileBtn}</span>
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Confirm Update Existing Drive File */}
      <ConfirmDialog
        open={confirmMode === 'sync_drive'}
        title={t.driveSyncConfirmTitle}
        description={t.driveSyncConfirmDesc}
        details={[
          `Device records: ${totalRecords} (${ledger.purchases.length} purchases, ${ledger.sales.length} sales, ${ledger.expenses.length} expenses)`,
          `Device updated: ${formatDisplayDateTime(ledger.updatedAt, lang)}`,
          driveFile
            ? `Drive file updated: ${formatDisplayDateTime(driveFile.modifiedTime, lang)}`
            : '',
        ].filter(Boolean)}
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        busy={driveBusy}
        onConfirm={async () => {
          await onSyncToDrive();
          setConfirmMode(null);
        }}
        onCancel={() => setConfirmMode(null)}
      />

      {/* Confirm Restore from Drive */}
      <ConfirmDialog
        open={confirmMode === 'restore_drive'}
        title={t.driveRestoreConfirmTitle}
        description={t.driveRestoreConfirmDesc}
        details={
          driveFile
            ? [
                `Drive file: ${driveFile.name}`,
                `Drive updated: ${formatDisplayDateTime(driveFile.modifiedTime, lang)}`,
                `Current device records (${totalRecords}) will be replaced`,
              ]
            : undefined
        }
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        busy={driveBusy}
        onConfirm={async () => {
          await onRestoreFromDrive();
          setConfirmMode(null);
        }}
        onCancel={() => setConfirmMode(null)}
      />

      {/* Confirm Delete Drive File */}
      <ConfirmDialog
        open={confirmMode === 'delete_drive'}
        title={t.driveDeleteConfirmTitle}
        description={t.driveDeleteConfirmDesc}
        details={driveFile ? [`File: ${driveFile.name}`] : undefined}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        variant="danger"
        busy={driveBusy}
        onConfirm={async () => {
          await onDeleteDriveFile();
          setConfirmMode(null);
        }}
        onCancel={() => setConfirmMode(null)}
      />

      {/* Confirm Import Local JSON Backup */}
      <ConfirmDialog
        open={confirmMode === 'import_json'}
        title={t.importConfirmTitle}
        description={t.importConfirmDesc}
        details={
          pendingJson
            ? [
                `Backup records: ${pendingJson.purchases.length} purchases, ${pendingJson.sales.length} sales, ${pendingJson.expenses.length} expenses`,
                `Backup timestamp: ${formatDisplayDateTime(pendingJson.updatedAt, lang)}`,
              ]
            : undefined
        }
        confirmLabel={t.confirm}
        cancelLabel={t.cancel}
        onConfirm={() => {
          if (pendingJson) {
            onImportJson(pendingJson);
            setPendingJson(null);
          }
          setConfirmMode(null);
        }}
        onCancel={() => {
          setPendingJson(null);
          setConfirmMode(null);
        }}
      />
    </div>
  );
};
