import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types';
import { BARON_ASSETS } from '../data/salonData';

interface NavbarProps {
  activeView: AppView;
  onNavigateView: (view: AppView, sectionId?: string) => void;
}

export function Navbar({ activeView, onNavigateView }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0C]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-5 py-3.5 lg:px-8">
        {/* Zone 1: Brand Wordmark (single line, no clutter) */}
        <button
          type="button"
          onClick={() => handleLinkClick('client')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-md"
        >
          <img
            src={BARON_ASSETS.logo}
            alt="شعار صالون بارون عراقي"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-md object-cover border border-[#D4AF37]/40"
          />
          <span className="text-lg font-bold tracking-tight text-[#F5F2EB] whitespace-nowrap shrink-0">
            بارون عراقي
          </span>
        </button>

        {/* Zone 2: 4 Single-Line Navigation Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'services')}
            className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37] hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            الخدمات
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'barbers')}
            className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37] hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            فريق الحلاقين
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'track')}
            className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37] hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            متابعة الحجز
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'border-[#D4AF37] text-[#E5C158]'
                : 'border-transparent hover:border-[#D4AF37] hover:text-[#F5F2EB]'
            }`}
          >
            إدارة الصالون
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              activeView === 'admin'
                ? handleLinkClick('client', 'booking')
                : handleLinkClick('client', 'booking')
            }
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
          >
            احجز موعدك
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border border-white/15 text-zinc-200 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#121215] px-5 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'services')}
            className="block w-full text-right py-2.5 text-sm font-medium text-zinc-200 hover:text-[#D4AF37]"
          >
            الخدمات والأسعار
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'barbers')}
            className="block w-full text-right py-2.5 text-sm font-medium text-zinc-200 hover:text-[#D4AF37]"
          >
            فريق الحلاقين
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'track')}
            className="block w-full text-right py-2.5 text-sm font-medium text-zinc-200 hover:text-[#D4AF37]"
          >
            متابعة أو إلغاء الحجز
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('admin')}
            className="block w-full text-right py-2.5 text-sm font-medium text-[#E5C158]"
          >
            لوحة إدارة الصالون
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('client', 'booking')}
            className="mt-2 w-full rounded-md bg-[#D4AF37] py-3 text-center text-sm font-bold text-[#0B0B0C]"
          >
            احجز موعدك الآن
          </button>
        </div>
      )}
    </header>
  );
}
