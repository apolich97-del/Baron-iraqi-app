import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Instagram,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  Search,
  User,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  APPROVED_PAYMENT_ACCOUNTS,
  BARON_ASSETS,
  SALON_CONTACT,
  TIME_SLOTS,
} from '../data/salonData';
import { Appointment, Barber, PaymentMethod, SalonService, ServiceCategory } from '../types';
import {
  formatArabicDate,
  formatYer,
  getTodayDateKey,
  getUpcomingDays,
  isValidYemeniPhone,
  normalizeYemeniPhone,
  PAYMENT_LABELS,
  STATUS_META,
} from '../utils/formatters';

interface BookingStorefrontProps {
  services: SalonService[];
  barbers: Barber[];
  appointments: Appointment[];
  onCreateAppointment: (
    payload: Omit<Appointment, 'id' | 'bookingCode' | 'createdAt' | 'status' | 'source'>,
  ) => Appointment;
  onCancelAppointment: (appointmentId: string) => void;
}

export function BookingStorefront({
  services,
  barbers,
  appointments,
  onCreateAppointment,
  onCancelAppointment,
}: BookingStorefrontProps) {
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const upcomingDays = useMemo(() => getUpcomingDays(7), []);

  const [categoryFilter, setCategoryFilter] = useState<'all' | ServiceCategory>('all');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() =>
    activeServices[0] ? [activeServices[0].id] : [],
  );
  const [selectedBarberId, setSelectedBarberId] = useState<string>(() => {
    const firstAvail = barbers.find((b) => b.availableToday);
    return firstAvail?.id ?? barbers[0]?.id ?? '';
  });
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDays[0]?.dateKey ?? getTodayDateKey());
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('cash');
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);

  const [lookupQuery, setLookupQuery] = useState('');

  const handleCopyAccount = (accountNumber: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(accountNumber).catch(() => {});
    }
    setCopiedAccount(accountNumber);
    window.setTimeout(() => {
      setCopiedAccount((curr) => (curr === accountNumber ? null : curr));
    }, 2000);
  };

  const filteredServices = useMemo(() => {
    if (categoryFilter === 'all') return activeServices;
    return activeServices.filter((s) => s.category === categoryFilter);
  }, [activeServices, categoryFilter]);

  const selectedServices = useMemo(
    () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
    [activeServices, selectedServiceIds],
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.priceYer, 0),
    [selectedServices],
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0),
    [selectedServices],
  );

  const occupiedSlotsForSelection = useMemo(() => {
    const occupied = new Set<string>();
    appointments.forEach((apt) => {
      if (
        apt.barberId === selectedBarberId &&
        apt.date === selectedDate &&
        apt.status !== 'cancelled'
      ) {
        occupied.add(apt.timeSlot);
      }
    });
    return occupied;
  }, [appointments, selectedBarberId, selectedDate]);

  const todayKey = getTodayDateKey();
  const todayActiveCount = useMemo(
    () =>
      appointments.filter((a) => a.date === todayKey && a.status !== 'cancelled').length,
    [appointments, todayKey],
  );

  const matchedAppointments = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return [];
    const normalizedPhoneQuery = normalizeYemeniPhone(q);
    return appointments.filter(
      (apt) =>
        apt.bookingCode.toLowerCase().includes(q) ||
        normalizeYemeniPhone(apt.clientPhone).includes(normalizedPhoneQuery) ||
        apt.clientName.toLowerCase().includes(q),
    );
  }, [appointments, lookupQuery]);

  const toggleService = (id: string) => {
    setConfirmedBooking(null);
    setFormError(null);
    setSelectedServiceIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const selectServiceAndScroll = (id: string) => {
    setConfirmedBooking(null);
    setFormError(null);
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectBarberAndScroll = (barberId: string) => {
    setConfirmedBooking(null);
    setFormError(null);
    setSelectedBarberId(barberId);
    setSelectedSlot('');
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedServices.length === 0) {
      setFormError('يرجى اختيار خدمة واحدة على الأقل.');
      return;
    }

    const chosenBarber = barbers.find((b) => b.id === selectedBarberId);
    if (!chosenBarber) {
      setFormError('يرجى اختيار الحلاق.');
      return;
    }

    if (selectedDate === todayKey && !chosenBarber.availableToday) {
      setFormError(`الحلاق ${chosenBarber.name} في إجازة اليوم. يرجى اختيار تاريخ آخر أو حلاق متاح.`);
      return;
    }

    if (!selectedSlot) {
      setFormError('يرجى اختيار الوقت المناسب للموعد.');
      return;
    }

    if (occupiedSlotsForSelection.has(selectedSlot)) {
      setFormError('عذراً، هذا الموعد تم حجزه للتو. يرجى اختيار وقت آخر.');
      return;
    }

    if (clientName.trim().length < 2) {
      setFormError('يرجى إدخال الاسم الكامل.');
      return;
    }

    if (!isValidYemeniPhone(clientPhone)) {
      setFormError('يرجى إدخال رقم هاتف يمني صحيح (مثال: 775358109).');
      return;
    }

    const created = onCreateAppointment({
      clientName: clientName.trim(),
      clientPhone: normalizeYemeniPhone(clientPhone),
      barberId: selectedBarberId,
      serviceIds: selectedServices.map((s) => s.id),
      date: selectedDate,
      timeSlot: selectedSlot,
      totalDurationMinutes: totalDuration,
      totalPriceYer: totalPrice,
      paymentMethod: selectedPaymentMethod,
      notes: clientNotes.trim() || undefined,
    });

    setConfirmedBooking(created);
    setSelectedSlot('');
    setClientName('');
    setClientPhone('');
    setClientNotes('');
  };

  const getAvailableSlotsCountForBarberToday = (barber: Barber) => {
    if (!barber.availableToday) return 0;
    const bookedCount = appointments.filter(
      (a) => a.barberId === barber.id && a.date === todayKey && a.status !== 'cancelled',
    ).length;
    return Math.max(0, TIME_SLOTS.length - bookedCount);
  };

  return (
    <main>
      {/* HERO SECTION */}
      <section className="border-b border-white/10 bg-[#0B0B0C]">
        <div className="mx-auto max-w-[1280px] px-5 pt-10 pb-12 lg:px-8 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm text-[#D4AF37] font-medium tracking-wide">
                  {SALON_CONTACT.address}
                </p>
                <h1 className="mt-4 text-3xl sm:text-5xl font-bold leading-[1.2] text-[#F5F2EB] text-balance">
                  أناقة الشباب اليمني في مقعد أنس العراقي
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
                  وجهتك الأولى في تعز للقصات الشبابية الحديثة، التدرج الدقيق (Fade)، ونحت
                  اللحية بأسلوب احترافي — احجز كرسيك الآن دون انتظار.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#booking"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#D4AF37] px-7 py-3.5 text-sm font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors whitespace-nowrap"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>احجز موعدك الآن</span>
                  </a>
                  <a
                    href={SALON_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-white/15 bg-[#16161A] px-5 py-3.5 text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                    <span>واتساب مباشر</span>
                  </a>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>{SALON_CONTACT.address}</span>
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${SALON_CONTACT.phoneTel}`}
                  className="inline-flex items-center gap-1.5 tabular-nums hover:text-[#E5C158] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span dir="ltr">{SALON_CONTACT.phoneDisplay}</span>
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={SALON_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#E5C158] transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span dir="ltr">{SALON_CONTACT.instagramHandle}</span>
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${SALON_CONTACT.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#E5C158] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span dir="ltr">{SALON_CONTACT.email}</span>
                </a>
              </div>
            </div>

            {/* Hero Visual Column */}
            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px] rounded-lg overflow-hidden border border-[#D4AF37]/25 bg-[#16161A]">
              <img
                src={BARON_ASSETS.heroLounge}
                alt="داخل صالون بارون عراقي بتصميمه الفخم بالأسود والذهبي"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/25 to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-latin-serif text-xl tracking-[0.18em] text-[#E5C158] font-semibold">
                    BARON IRAQI
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">
                    تعز · حوض الأشراف — قصات شبابية، تجهيز عرسان، وتعقيم متكامل
                  </p>
                </div>
                <div className="hidden sm:block h-16 w-16 shrink-0 overflow-hidden rounded-md border border-[#D4AF37]/50 bg-[#0B0B0C]">
                  <img
                    src={BARON_ASSETS.logo}
                    alt="شعار بارون عراقي"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Studio Strip Below Hero */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/10 pt-8">
            <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
              <p className="text-xs text-zinc-400">ساعات العمل اليومية</p>
              <p className="mt-1.5 text-lg font-bold text-[#F5F2EB] tabular-nums">
                10:00 ص – 11:00 م
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
              <p className="text-xs text-zinc-400">الحجوزات المسجلة اليوم</p>
              <p className="mt-1.5 text-lg font-bold text-[#E5C158] tabular-nums">
                {todayActiveCount} مواعيد نشطة
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
              <p className="text-xs text-zinc-400">نخبة الحلاقين</p>
              <p className="mt-1.5 text-lg font-bold text-[#F5F2EB] tabular-nums">
                {barbers.filter((b) => b.availableToday).length} من {barbers.length} متاحين اليوم
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
              <p className="text-xs text-zinc-400">تأكيد الموعد</p>
              <p className="mt-1.5 text-lg font-bold text-[#F5F2EB]">
                فوري مع رمز متابعة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES MENU SECTION */}
      <section id="services" className="border-b border-white/10 bg-[#0E0E11] py-14 lg:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#D4AF37]">قائمة العناية والأسعار</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
                خدمات صُممت بدقة البارون
              </h2>
            </div>

            {/* Functional Segmented Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#16161A] p-1">
              {[
                { key: 'all', label: 'جميع الخدمات' },
                { key: 'hair', label: 'قص الشعر' },
                { key: 'beard', label: 'اللحية والبشرة' },
                { key: 'vip', label: 'باقات VIP' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategoryFilter(tab.key as 'all' | ServiceCategory)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab.key
                      ? 'bg-[#D4AF37] text-[#0B0B0C] font-bold'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Editorial Service Photography Pair */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#16161A] flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#1D1D22]">
                <img
                  src={BARON_ASSETS.haircutPrecision}
                  alt="قصة الشعر الاحترافية والتدرج الدقيق"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span>قص الشعر والتدرج</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">45 دقيقة</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[#F5F2EB]">
                    تدرج متقن وقصات كلاسيكية وعصرية
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    عناية هندسية بخطوط الرأس وتنعيم التدرج بدون أثر، مع تشطيب بمستحضرات
                    طبيعية تحافظ على صحة فروة الرأس.
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#16161A] flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#1D1D22]">
                <img
                  src={BARON_ASSETS.beardRitual}
                  alt="طقوس نحت اللحية والمنشفة الساخنة"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span>اللحية والاسترخاء</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">30 دقيقة</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[#F5F2EB]">
                    طقوس المنشفة الساخنة ونحت اللحية بالموس
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    جلسة استرخاء بالبخار العطري وتحديد زوايا اللحية بدقة عالية لمنع
                    التهيج وإبراز ملامح الوجه.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Numbered Editorial Services Directory */}
          <div className="mt-10 divide-y divide-white/10 rounded-lg border border-white/10 bg-[#141417]">
            {filteredServices.map((service, idx) => {
              const isSelected = selectedServiceIds.includes(service.id);
              const numberPrefix = String(idx + 1).padStart(2, '0');
              return (
                <div
                  key={service.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 transition-colors hover:bg-[#19191E]"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-[#D4AF37] tabular-nums">
                        {numberPrefix}.
                      </span>
                      <h3 className="text-base font-bold text-[#F5F2EB]">
                        {service.name}
                      </h3>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed pr-8">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 pr-8">
                      <span className="tabular-nums">{service.durationMinutes} دقيقة</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-latin-serif text-zinc-500">
                        {service.englishName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pr-8 sm:pr-0">
                    <span className="text-base font-bold text-[#E5C158] tabular-nums whitespace-nowrap">
                      {formatYer(service.priceYer)}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectServiceAndScroll(service.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#0B0B0C]'
                          : 'border border-[#D4AF37]/40 text-[#E5C158] hover:bg-[#D4AF37]/10'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>مختارة للحجز</span>
                        </>
                      ) : (
                        <span>اختيار للحجز</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BARBERS TEAM SECTION */}
      <section id="barbers" className="border-b border-white/10 bg-[#0B0B0C] py-14 lg:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37]">فريق العمل</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
              حلاقون بخبرة تتوارث الحرفة
            </h2>
            <p className="mt-3 text-sm text-zinc-400">
              اختر الحلاق المفضل لديك لتعرض المواعيد المتاحة له مباشرة في جدول الحجز.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {barbers.map((barber) => {
              const slotsLeftToday = getAvailableSlotsCountForBarberToday(barber);
              const isSelected = selectedBarberId === barber.id;
              return (
                <div
                  key={barber.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-lg border transition-colors bg-[#141417] ${
                    isSelected ? 'border-[#D4AF37]' : 'border-white/10'
                  }`}
                >
                  <div>
                    <div className="aspect-square w-full overflow-hidden bg-[#18181D]">
                      {barber.portraitUrl ? (
                        <img
                          src={barber.portraitUrl}
                          alt={barber.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1B1B20] via-[#121215] to-[#0B0B0C] p-8 text-center">
                          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0B0B0C] text-2xl font-bold text-[#E5C158]">
                            {barber.monogram}
                          </div>
                          <p className="mt-4 text-sm font-medium text-zinc-300">
                            {barber.role}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            أخصائي جناح كبار الشخصيات
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span>{barber.role}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">خبرة {barber.experienceYears} سنوات</span>
                      </div>
                      <h3 className="mt-2 text-xl font-bold text-[#F5F2EB]">
                        {barber.name}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                        {barber.specialty}
                      </p>

                      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                        <span className="text-zinc-400 tabular-nums">{barber.shiftLabel}</span>
                        {barber.availableToday ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400 tabular-nums">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>متاح اليوم ({slotsLeftToday} موعد)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>إجازة اليوم</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => selectBarberAndScroll(barber.id)}
                      className={`w-full rounded-md py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#0B0B0C]'
                          : 'border border-white/15 bg-[#1B1B20] text-[#F5F2EB] hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {isSelected ? 'الحلاق المختار للحجز' : `احجز مع ${barber.name}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE BOOKING WORKBENCH */}
      <section id="booking" className="border-b border-white/10 bg-[#0E0E11] py-14 lg:py-18">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37]">الحجز الإلكتروني المباشر</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
              احجز موعدك في دقيقة واحدة
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              المواعيد المحجوزة مسبقاً تُغلق تلقائياً لضمان التزامنا التام بوقتك.
            </p>
          </div>

          {confirmedBooking ? (
            <div className="mt-8 rounded-lg border border-[#D4AF37]/50 bg-[#141417] p-6 sm:p-8 max-w-2xl">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#D4AF37]/15 text-[#E5C158]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#E5C158]">
                    تم تسجيل الحجز بنجاح
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-[#F5F2EB]">
                    أهلاً بك، {confirmedBooking.clientName}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">
                    يرجى الاحتفاظ برمز الحجز أدناه لتسريع استقبالك عند الوصول.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-white/10 py-5">
                <div>
                  <p className="text-xs text-zinc-400">رمز الحجز</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#E5C158] tabular-nums">
                    {confirmedBooking.bookingCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-400">التاريخ والوقت</p>
                  <p className="mt-1 text-sm font-bold text-[#F5F2EB] tabular-nums">
                    {formatArabicDate(confirmedBooking.date)} · {confirmedBooking.timeSlot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-400">الحلاق</p>
                  <p className="mt-1 text-sm font-bold text-[#F5F2EB]">
                    {barbers.find((b) => b.id === confirmedBooking.barberId)?.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-400">التكلفة الإجمالية</p>
                  <p className="mt-1 text-sm font-bold text-[#E5C158] tabular-nums">
                    {formatYer(confirmedBooking.totalPriceYer)}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-md border border-white/10 bg-[#0B0B0C] p-4 text-xs text-zinc-300 space-y-1.5">
                <p>
                  <span className="text-zinc-400">وسيلة الدفع المختارة: </span>
                  <span className="font-bold text-[#F5F2EB]">
                    {confirmedBooking.paymentMethod
                      ? PAYMENT_LABELS[confirmedBooking.paymentMethod]
                      : PAYMENT_LABELS.cash}
                  </span>
                </p>
                {confirmedBooking.paymentMethod &&
                  confirmedBooking.paymentMethod.startsWith('kuraimi') && (
                    <p className="text-zinc-400">
                      حساب بنك الكريمي باسم:{' '}
                      <span className="text-[#E5C158] font-medium">
                        {APPROVED_PAYMENT_ACCOUNTS.beneficiaryName}
                      </span>
                    </p>
                  )}
                {confirmedBooking.paymentMethod === 'hasib' && (
                  <p className="text-zinc-400">
                    نقطة حاسب باسم:{' '}
                    <span className="text-[#E5C158] font-medium">
                      {APPROVED_PAYMENT_ACCOUNTS.hasibPoint.accountName}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="rounded-md bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors cursor-pointer"
                >
                  حجز موعد جديد
                </button>
                <a
                  href="#track"
                  onClick={() => setLookupQuery(confirmedBooking.bookingCode)}
                  className="rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:border-[#D4AF37]/50 transition-colors"
                >
                  عرض في متابعة الحجز
                </a>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleConfirmBooking}
              className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Booking Configuration Steps (8 cols) */}
              <div className="lg:col-span-8 space-y-8">
                {/* Step 1: Select Services */}
                <div className="rounded-lg border border-white/10 bg-[#141417] p-6">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-base font-bold text-[#F5F2EB]">
                      1. اختر الخدمة أو الباقة
                    </h3>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      تم اختيار {selectedServices.length} خدمة
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeServices.map((srv) => {
                      const active = selectedServiceIds.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.id)}
                          className={`flex items-start justify-between gap-3 rounded-md border p-4 text-right transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                              : 'border-white/10 bg-[#19191E] hover:border-white/25'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-bold text-[#F5F2EB]">{srv.name}</p>
                            <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                              {srv.durationMinutes} دقيقة
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[#E5C158] tabular-nums whitespace-nowrap">
                            {formatYer(srv.priceYer)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Select Barber */}
                <div className="rounded-lg border border-white/10 bg-[#141417] p-6">
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    2. اختر الحلاق
                  </h3>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {barbers.map((barber) => {
                      const active = selectedBarberId === barber.id;
                      return (
                        <button
                          key={barber.id}
                          type="button"
                          onClick={() => {
                            setSelectedBarberId(barber.id);
                            setSelectedSlot('');
                          }}
                          className={`flex items-center gap-3 rounded-md border p-3.5 text-right transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                              : 'border-white/10 bg-[#19191E] hover:border-white/25'
                          }`}
                        >
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#0B0B0C] flex items-center justify-center text-xs font-bold text-[#E5C158]">
                            {barber.portraitUrl ? (
                              <img
                                src={barber.portraitUrl}
                                alt={barber.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              barber.monogram
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#F5F2EB] truncate">
                              {barber.name}
                            </p>
                            <p className="text-xs text-zinc-400 truncate">
                              {barber.availableToday ? 'متاح اليوم' : 'إجازة اليوم'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Select Date & Time Slot */}
                <div className="rounded-lg border border-white/10 bg-[#141417] p-6">
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    3. اختر التاريخ والوقت
                  </h3>

                  {/* 7-day strip */}
                  <div className="mt-4 grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {upcomingDays.map((day) => {
                      const active = selectedDate === day.dateKey;
                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          onClick={() => {
                            setSelectedDate(day.dateKey);
                            setSelectedSlot('');
                          }}
                          className={`rounded-md border py-2.5 px-2 text-center transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C]'
                              : 'border-white/10 bg-[#19191E] text-zinc-200 hover:border-white/25'
                          }`}
                        >
                          <p className="text-[11px] font-medium opacity-85">{day.dayName}</p>
                          <p className="mt-0.5 text-base font-bold tabular-nums">
                            {day.dayNumber}
                          </p>
                          <p className="text-[11px] opacity-80">{day.monthLabel}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Time slots */}
                  {selectedDate === todayKey &&
                  barbers.find((b) => b.id === selectedBarberId)?.availableToday === false ? (
                    <div className="mt-5 rounded-md border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
                      الحلاق المختار في إجازة اليوم. يرجى اختيار تاريخ الغد أو التبديل إلى حلاق
                      متاح اليوم.
                    </div>
                  ) : (
                    <div className="mt-5 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const isOccupied = occupiedSlotsForSelection.has(slot);
                        const isChosen = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isOccupied}
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-md border py-2.5 text-sm font-mono tabular-nums transition-colors ${
                              isOccupied
                                ? 'border-white/5 bg-[#101013] text-zinc-600 line-through cursor-not-allowed'
                                : isChosen
                                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0B0C] font-bold cursor-pointer'
                                  : 'border-white/10 bg-[#19191E] text-zinc-200 hover:border-[#D4AF37]/60 cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Step 4: Client Info */}
                <div className="rounded-lg border border-white/10 bg-[#141417] p-6">
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    4. بيانات العميل
                  </h3>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        الاسم الكامل
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="مثال: علي حسين الربيعي"
                        className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        رقم الهاتف أو الواتساب (اليمن)
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        dir="ltr"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="775358109"
                        className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-left font-mono text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      ملاحظات إضافية (اختياري)
                    </label>
                    <input
                      id="booking-notes"
                      type="text"
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="مثال: نوع القصة المفضلة أو تجهيز مناسبة خاصة"
                      className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sticky Summary Panel (4 cols) */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 rounded-lg border border-[#D4AF37]/30 bg-[#141417] p-6">
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
                  <Scissors className="h-4 w-4 text-[#D4AF37]" />
                  <h3 className="text-base font-bold text-[#F5F2EB]">ملخص الحجز</h3>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-400">الحلاق</span>
                    <span className="font-bold text-[#F5F2EB]">
                      {barbers.find((b) => b.id === selectedBarberId)?.name ?? '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-400">التاريخ</span>
                    <span className="font-medium text-[#F5F2EB] tabular-nums">
                      {formatArabicDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-400">الساعة</span>
                    <span className="font-mono font-bold text-[#E5C158] tabular-nums">
                      {selectedSlot || 'لم يُختر بعد'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-zinc-400 mb-2.5">
                    الخدمات المختارة ({selectedServices.length})
                  </p>
                  <ul className="space-y-2">
                    {selectedServices.map((srv) => (
                      <li
                        key={srv.id}
                        className="flex items-center justify-between gap-2 text-xs text-zinc-200"
                      >
                        <span className="truncate">{srv.name}</span>
                        <span className="tabular-nums text-zinc-300 shrink-0">
                          {formatYer(srv.priceYer)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>المدة التقديرية</span>
                    <span className="tabular-nums">{totalDuration} دقيقة</span>
                  </div>
                  <div className="flex items-center justify-between text-base font-bold">
                    <span className="text-[#F5F2EB]">الإجمالي</span>
                    <span className="text-[#E5C158] tabular-nums">
                      {formatYer(totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <label
                    htmlFor="booking-payment-method"
                    className="block text-xs font-medium text-zinc-300 mb-2"
                  >
                    وسيلة الدفع المفضلة
                  </label>
                  <select
                    id="booking-payment-method"
                    value={selectedPaymentMethod}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2.5 text-xs text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="cash">{PAYMENT_LABELS.cash}</option>
                    <option value="kuraimi_yer_new">{PAYMENT_LABELS.kuraimi_yer_new}</option>
                    <option value="kuraimi_yer_old">{PAYMENT_LABELS.kuraimi_yer_old}</option>
                    <option value="kuraimi_sar_new">{PAYMENT_LABELS.kuraimi_sar_new}</option>
                    <option value="kuraimi_sar_old">{PAYMENT_LABELS.kuraimi_sar_old}</option>
                    <option value="hasib">{PAYMENT_LABELS.hasib}</option>
                  </select>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-md border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300"
                  >
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-6 w-full rounded-md bg-[#D4AF37] py-3.5 text-sm font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors cursor-pointer"
                >
                  تأكيد حجز الموعد
                </button>
                <p className="mt-3 text-center text-xs text-zinc-500">
                  يمكن الدفع نقداً في الصالون أو التحويل عبر حسابات الكريمي ونقطة حاسب المعتمدة أدناه.
                </p>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* APPROVED PAYMENT METHODS SECTION */}
      <section id="payments" className="border-b border-white/10 bg-[#0B0B0C] py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#D4AF37]">الحسابات الرسمية للتحويل</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
                وسائل الدفع المعتمدة
              </h2>
            </div>
            <p className="text-sm text-zinc-300">
              حسابات بنك الكريمي باسم:{' '}
              <span className="font-bold text-[#E5C158]">
                {APPROVED_PAYMENT_ACCOUNTS.beneficiaryName}
              </span>
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Kuraimi Bank Accounts (8 cols) */}
            <div className="lg:col-span-8 rounded-lg border border-white/10 bg-[#141417] p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Landmark className="h-5 w-5 text-[#D4AF37]" />
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    حسابات بنك الكريمي
                  </h3>
                </div>
                <span className="text-xs text-zinc-400">
                  باسم / {APPROVED_PAYMENT_ACCOUNTS.beneficiaryName}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {APPROVED_PAYMENT_ACCOUNTS.kuraimiAccounts.map((acc) => {
                  const isCopied = copiedAccount === acc.accountNumber;
                  return (
                    <div
                      key={acc.accountNumber}
                      className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-[#19191E] p-4"
                    >
                      <div>
                        <p className="text-xs text-zinc-400">{acc.label}</p>
                        <p
                          dir="ltr"
                          className="mt-1 font-mono text-base font-bold text-[#E5C158] tabular-nums text-right"
                        >
                          {acc.accountNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">{acc.currency}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyAccount(acc.accountNumber)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                          isCopied
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-white/15 bg-[#0B0B0C] text-zinc-200 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Hasib Point & Cash Card (4 cols) */}
            <div className="lg:col-span-4 rounded-lg border border-[#D4AF37]/30 bg-[#141417] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
                  <Wallet className="h-5 w-5 text-[#D4AF37]" />
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    {APPROVED_PAYMENT_ACCOUNTS.hasibPoint.title}
                  </h3>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-md border border-white/10 bg-[#19191E] p-4">
                    <p className="text-xs text-zinc-400">اسم نقطة حاسب المعتمدة</p>
                    <p className="mt-1.5 text-lg font-bold text-[#E5C158]">
                      {APPROVED_PAYMENT_ACCOUNTS.hasibPoint.accountName}
                    </p>
                  </div>

                  <div className="rounded-md border border-white/10 bg-[#19191E] p-4">
                    <p className="text-xs text-zinc-400">الدفع الحضوري</p>
                    <p className="mt-1 text-sm font-medium text-[#F5F2EB]">
                      متاح الدفع النقدي (كاش) مباشرة عند الانتهاء من الخدمة في الصالون.
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={SALON_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/10 py-2.5 text-xs font-bold text-[#E5C158] hover:bg-[#D4AF37]/20 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>إرسال إشعار التحويل عبر واتساب</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TRACK OR CANCEL BOOKING SECTION */}
      <section id="track" className="bg-[#0B0B0C] py-14">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="rounded-lg border border-white/10 bg-[#141417] p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="text-xl font-bold text-[#F5F2EB]">
                  متابعة حالة الحجز أو إلغاؤه
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  أدخل رقم هاتفك أو رمز الحجز (مثال: BRN-4819) للتحقق الفوري.
                </p>
              </div>

              <div className="relative w-full md:w-96">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="ابحث برمز الحجز أو رقم الهاتف..."
                  className="w-full rounded-md border border-white/15 bg-[#0B0B0C] pr-10 pl-4 py-2.5 text-sm text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            {lookupQuery.trim() && (
              <div className="mt-6 border-t border-white/10 pt-6">
                {matchedAppointments.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    لا توجد حجوزات مطابقة لـ "{lookupQuery}".
                  </p>
                ) : (
                  <div className="space-y-3">
                    {matchedAppointments.map((apt) => {
                      const statusMeta = STATUS_META[apt.status];
                      const barberName =
                        barbers.find((b) => b.id === apt.barberId)?.name ?? 'غير محدد';
                      return (
                        <div
                          key={apt.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-md border border-white/10 bg-[#19191E] p-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="font-mono text-sm font-bold text-[#E5C158] tabular-nums">
                                {apt.bookingCode}
                              </span>
                              <span className="text-sm font-bold text-[#F5F2EB] inline-flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5 text-zinc-400" />
                                {apt.clientName}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${statusMeta.borderClass} ${statusMeta.colorClass}`}
                              >
                                {statusMeta.label}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 tabular-nums">
                              {formatArabicDate(apt.date)} الساعة {apt.timeSlot} · مع {barberName} ·{' '}
                              {formatYer(apt.totalPriceYer)}
                            </p>
                          </div>

                          {(apt.status === 'pending' || apt.status === 'confirmed') && (
                            <button
                              type="button"
                              onClick={() => onCancelAppointment(apt.id)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/35 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>إلغاء الموعد</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
