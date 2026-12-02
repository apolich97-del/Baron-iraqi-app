import { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-md border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-2 text-xs font-bold text-[#E5C158] hover:bg-[#D4AF37]/25 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" />
        <span>تثبيت التطبيق على الهاتف</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-[#16161A] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-[#E5C158] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Smartphone className="h-3.5 w-3.5 text-[#D4AF37]" />
        <span>{isIOS ? 'تثبيت على آيفون' : 'تثبيت كتطبيق'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-lg border border-[#D4AF37]/40 bg-[#141417] p-6 text-right">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-[#F5F2EB]">
                تثبيت تطبيق بارون عراقي على الهاتف
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300 leading-relaxed">
                <li>1. افتح الرابط في متصفح Safari.</li>
                <li>2. اضغط على زر المشاركة (Share) في شريط المتصفح.</li>
                <li>3. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300 leading-relaxed">
                <li>1. افتح الرابط في متصفح Chrome على هاتف الأندرويد.</li>
                <li>2. اضغط على قائمة المتصفح (النقاط الثلاث أعلى الشاشة).</li>
                <li>3. اختر «تثبيت التطبيق» (Install App) أو «إضافة إلى الشاشة الرئيسية».</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-md bg-[#D4AF37] py-2.5 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] cursor-pointer"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-md border border-amber-500/40 bg-[#16161A] px-3.5 py-2 text-xs font-medium text-amber-300 shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>وضع عدم الاتصال — يتم استخدام البيانات المحفوظة</span>
    </div>
  );
}
