import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/ledger';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'sidebar' | 'card';
}

const MOBILE_BANNER_DISMISSED_KEY = 'pol_vyapara_mobile_banner_dismissed';

export const MobileInstallGuideModal: React.FC<{
  open: boolean;
  onClose: () => void;
  lang: Language;
  isIOS: boolean;
  isIOSSafari: boolean;
  isAndroid: boolean;
  isAndroidChrome: boolean;
  isInstallable: boolean;
  onInstall: () => Promise<boolean>;
}> = ({
  open,
  onClose,
  lang,
  isIOS,
  isIOSSafari,
  isAndroid,
  isAndroidChrome,
  isInstallable,
  onInstall,
}) => {
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>(() =>
    isIOS ? 'ios' : 'android'
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setPlatformTab(isIOS ? 'ios' : 'android');
    }
  }, [open, isIOS]);

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    if (!open || isIOS || isAndroid || !shareUrl) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, isIOS, isAndroid, shareUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDirectInstall = async () => {
    const accepted = await onInstall();
    if (accepted) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg my-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {platformTab === 'android'
                ? lang === 'si'
                  ? 'Android App එකක් ලෙස Install කරන්න'
                  : 'Install as an Android App'
                : lang === 'si'
                ? 'iPhone මත App එකක් ලෙස Install කරන ආකාරය'
                : 'Install as an App on iPhone'}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {platformTab === 'android'
                ? lang === 'si'
                  ? 'Play Store නොමැතිව ඔබේ Android දුරකථනයේ සෘජුවම App එකක් ලෙස ස්ථාපනය කර Offline වුවද භාවිතා කරන්න.'
                  : 'Install directly onto your Android Home Screen & App Drawer and run full-screen offline.'
                : lang === 'si'
                ? 'App Store නොමැතිව ඔබේ iPhone Home Screen එකට එක් කර Offline වුවද භාවිතා කරන්න.'
                : 'Add to your iPhone Home Screen and run full-screen even offline.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'si' ? 'වසන්න' : 'Close'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Platform Toggle: Android vs iPhone */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPlatformTab('android')}
            className={`h-8 rounded-md text-xs font-medium transition-colors ${
              platformTab === 'android'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Android
          </button>
          <button
            type="button"
            onClick={() => setPlatformTab('ios')}
            className={`h-8 rounded-md text-xs font-medium transition-colors ${
              platformTab === 'ios'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            iPhone / iOS
          </button>
        </div>

        {/* Desktop helper: QR code + Copy link to open on Android/iPhone */}
        {!isIOS && !isAndroid && shareUrl && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Mobile App QR Code"
                  className="h-28 w-28 shrink-0 rounded-lg border border-slate-200 bg-white p-1"
                />
              )}
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="text-xs font-semibold text-slate-900">
                  {lang === 'si'
                    ? 'දුරකථනයෙන් scan කරන්න (හෝ link එක copy කරන්න)'
                    : 'Scan with phone camera (or copy link)'}
                </div>
                <p className="mt-1 text-[11px] text-slate-600 break-all font-mono-num">
                  {shareUrl}
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{lang === 'si' ? 'Copy විය' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      <span>{lang === 'si' ? 'Link එක Copy කරන්න' : 'Copy Link'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {platformTab === 'android' ? (
          <>
            {isInstallable && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="text-xs font-semibold text-emerald-950">
                  {lang === 'si'
                    ? 'ඔබේ Android දුරකථනය සූදානම්!'
                    : 'Ready to install on your Android device'}
                </div>
                <p className="mt-1 text-[11px] text-emerald-800">
                  {lang === 'si'
                    ? 'පහත බොත්තම ඔබා එක් පියවරකින් Android App එක install කරගන්න.'
                    : 'Tap below to install PolVyapara directly onto your Android device.'}
                </p>
                <button
                  type="button"
                  onClick={() => void handleDirectInstall()}
                  className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-medium text-white hover:bg-emerald-800 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {lang === 'si'
                      ? 'Android App එක Install කරන්න'
                      : 'Install Android App'}
                  </span>
                </button>
              </div>
            )}

            {isAndroid && !isAndroidChrome && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                {lang === 'si'
                  ? 'Android App එකක් ලෙස නිවැරදිව install කිරීමට ඉහළ ⋮ මෙනුවෙන් "Open in Chrome" තෝරා Google Chrome හි විවෘත කරන්න.'
                  : 'For native Android WebAPK installation, tap ⋮ and choose "Open in Chrome".'}
              </div>
            )}

            <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  1
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si' ? (
                    <>
                      ඔබේ Android දුරකථනයේ <strong>Google Chrome</strong> browser එකෙන් මෙම app එක විවෘත කරන්න.
                    </>
                  ) : (
                    <>
                      Open this link in <strong>Google Chrome</strong> on your Android phone.
                    </>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  2
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si' ? (
                    <>
                      Chrome හි ඉහළ දකුණු කෙළවරේ ඇති{' '}
                      <span className="inline-flex items-center gap-0.5 font-semibold text-slate-900">
                        <MoreVertical className="h-3.5 w-3.5 text-emerald-700" /> (Menu)
                      </span>{' '}
                      tap කර <strong>Install app</strong> හෝ <strong>Add to Home screen</strong> තෝරන්න.
                    </>
                  ) : (
                    <>
                      Tap the top-right{' '}
                      <span className="inline-flex items-center gap-0.5 font-semibold text-slate-900">
                        <MoreVertical className="h-3.5 w-3.5 text-emerald-700" /> Menu
                      </span>{' '}
                      and select <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
                    </>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  3
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si'
                    ? '"Install" tap කරන්න. තත්පර කිහිපයකින් PolVyapara app icon එක ඔබේ Android App Drawer සහ Home Screen එකට එක්වේ — Offline ද වැඩ කරයි.'
                    : 'Tap "Install". Chrome compiles it as a standalone Android WebAPK with its own icon, shortcuts, and offline support.'}
                </div>
              </li>
            </ol>
          </>
        ) : (
          <>
            {isIOS && !isIOSSafari && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                {lang === 'si'
                  ? 'iPhone එකේ Home Screen එකට install කිරීමට කරුණාකර මෙම link එක Safari browser එකෙන් විවෘත කරන්න.'
                  : 'Please open this link in Safari on your iPhone to add it to your Home Screen.'}
              </div>
            )}

            <ol className="mt-4 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  1
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si' ? (
                    <>
                      iPhone හි <strong>Safari</strong> browser එකෙන් මෙම app එක open කර, පහළ ඇති{' '}
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                        <Share className="h-3.5 w-3.5 text-emerald-700" /> Share
                      </span>{' '}
                      බොත්තම tap කරන්න.
                    </>
                  ) : (
                    <>
                      Open in <strong>Safari</strong> on your iPhone and tap the{' '}
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                        <Share className="h-3.5 w-3.5 text-emerald-700" /> Share
                      </span>{' '}
                      button at the bottom.
                    </>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  2
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si' ? (
                    <>
                      පහළට scroll කර{' '}
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                        <PlusSquare className="h-3.5 w-3.5 text-emerald-700" /> Add to Home Screen
                      </span>{' '}
                      තෝරන්න.
                    </>
                  ) : (
                    <>
                      Scroll down and tap{' '}
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                        <PlusSquare className="h-3.5 w-3.5 text-emerald-700" /> Add to Home Screen
                      </span>
                      .
                    </>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-xs font-semibold text-white">
                  3
                </span>
                <div className="text-xs leading-relaxed">
                  {lang === 'si'
                    ? 'දකුණු ඉහළ කෙළවරේ "Add" tap කරන්න. දැන් ඔබේ iPhone Home Screen එකේ PolVyapara app icon එක දිස්වේ.'
                    : 'Tap "Add" at the top right. PolVyapara will appear on your iPhone Home Screen as a standalone app.'}
                </div>
              </li>
            </ol>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-10 w-full rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
        >
          {lang === 'si' ? 'හරි, තේරුණා' : 'Got it'}
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'sidebar',
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSSafari,
    isAndroid,
    isAndroidChrome,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleAction = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  const buttonLabel = isInstallable
    ? isAndroid
      ? lang === 'si'
        ? 'Android App Install කරන්න'
        : 'Install Android App'
      : lang === 'si'
      ? 'App එක Install කරන්න'
      : 'Install App'
    : isAndroid
    ? lang === 'si'
      ? 'Android App Install කරන්න'
      : 'Install Android App'
    : isIOS
    ? lang === 'si'
      ? 'iPhone හි Install කරන්න'
      : 'Install on iPhone'
    : lang === 'si'
    ? 'Android / iPhone App Install'
    : 'Install on Android / iPhone';

  const buttonClass =
    variant === 'sidebar'
      ? 'flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-2.5 text-left text-xs font-medium text-emerald-900 hover:bg-emerald-100 transition-colors'
      : 'inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap';

  return (
    <>
      <button type="button" onClick={handleAction} className={buttonClass}>
        <span className="truncate">{buttonLabel}</span>
        {isInstallable ? (
          <Download className="h-4 w-4 shrink-0" />
        ) : (
          <Smartphone className="h-4 w-4 shrink-0" />
        )}
      </button>

      <MobileInstallGuideModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        lang={lang}
        isIOS={isIOS}
        isIOSSafari={isIOSSafari}
        isAndroid={isAndroid}
        isAndroidChrome={isAndroidChrome}
        isInstallable={isInstallable}
        onInstall={install}
      />
    </>
  );
};

export const MobileInstallBanner: React.FC<{ lang: Language }> = ({ lang }) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSSafari,
    isAndroid,
    isAndroidChrome,
    install,
  } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MOBILE_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showGuide, setShowGuide] = useState(false);

  const shouldShow = (isAndroid || isIOS || isInstallable) && !isInstalled && !dismissed;

  if (!shouldShow) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(MOBILE_BANNER_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handlePrimaryClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  const title = isAndroid || isInstallable
    ? lang === 'si'
      ? 'Android App එකක් ලෙස Install කරන්න'
      : 'Install PolVyapara Android App'
    : lang === 'si'
    ? 'iPhone Home Screen එකට Install කරන්න'
    : 'Install PolVyapara on your iPhone';

  const subtitle = isAndroid || isInstallable
    ? lang === 'si'
      ? 'Home Screen සහ App Drawer වෙත එක් කර Offline වුවද භාවිතා කරන්න'
      : 'Add to your Android Home Screen & App Drawer for full-screen offline use'
    : lang === 'si'
    ? 'Safari Share → Add to Home Screen මගින් app එකක් ලෙස භාවිතා කරන්න'
    : 'Tap Share → Add to Home Screen in Safari to use as a standalone app';

  const actionText = isInstallable
    ? lang === 'si'
      ? 'Install කරන්න'
      : 'Install App'
    : lang === 'si'
    ? 'පියවර බලන්න'
    : 'How to Install';

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
            {isInstallable ? (
              <Download className="h-4 w-4" />
            ) : (
              <Smartphone className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-emerald-950">{title}</div>
            <div className="text-[11px] text-emerald-800">{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="h-9 rounded-lg bg-emerald-700 px-3.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
          >
            {actionText}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={lang === 'si' ? 'වසන්න' : 'Dismiss'}
            className="rounded-lg p-2 text-emerald-800 hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <MobileInstallGuideModal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        lang={lang}
        isIOS={isIOS}
        isIOSSafari={isIOSSafari}
        isAndroid={isAndroid}
        isAndroidChrome={isAndroidChrome}
        isInstallable={isInstallable}
        onInstall={install}
      />
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 lg:bottom-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
      <span>
        {lang === 'si'
          ? 'Offline ආකාරය — දත්ත මෙම උපාංගයේ සුරැකේ'
          : 'Offline Mode — Changes saved locally on device'}
      </span>
    </div>
  );
};
