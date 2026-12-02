import { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { APPROVED_PAYMENT_ACCOUNTS, TIME_SLOTS } from '../data/salonData';
import {
  Appointment,
  AppointmentStatus,
  Barber,
  PaymentMethod,
  SalonService,
  ServiceCategory,
} from '../types';
import {
  exportAppointmentsCsv,
  formatArabicDate,
  formatYer,
  getTodayDateKey,
  normalizeYemeniPhone,
  PAYMENT_LABELS,
  STATUS_META,
} from '../utils/formatters';

interface ManagementConsoleProps {
  services: SalonService[];
  barbers: Barber[];
  appointments: Appointment[];
  onUpdateStatus: (
    appointmentId: string,
    status: AppointmentStatus,
    paymentMethod?: PaymentMethod,
  ) => void;
  onDeleteAppointment: (appointmentId: string) => void;
  onAddWalkIn: (
    payload: Omit<Appointment, 'id' | 'bookingCode' | 'createdAt' | 'status' | 'source'>,
  ) => void;
  onToggleBarberAvailability: (barberId: string) => void;
  onUpdateService: (serviceId: string, patch: Partial<SalonService>) => void;
  onAddService: (service: Omit<SalonService, 'id'>) => void;
  onResetDemoData: () => void;
}

type AdminTab = 'appointments' | 'services' | 'barbers' | 'reports';

export function ManagementConsole({
  services,
  barbers,
  appointments,
  onUpdateStatus,
  onDeleteAppointment,
  onAddWalkIn,
  onToggleBarberAvailability,
  onUpdateService,
  onAddService,
  onResetDemoData,
}: ManagementConsoleProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [barberFilter, setBarberFilter] = useState<string>('all');

  // Walk-in modal state
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInBarberId, setWalkInBarberId] = useState(barbers[0]?.id ?? '');
  const [walkInServiceId, setWalkInServiceId] = useState(services[0]?.id ?? '');
  const [walkInDate, setWalkInDate] = useState(getTodayDateKey());
  const [walkInTime, setWalkInTime] = useState(TIME_SLOTS[4]);

  // Checkout payment modal state
  const [checkoutTargetId, setCheckoutTargetId] = useState<string | null>(null);
  const [checkoutMethod, setCheckoutMethod] = useState<PaymentMethod>('cash');

  // New service form state
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvEnglish, setNewSrvEnglish] = useState('');
  const [newSrvCategory, setNewSrvCategory] = useState<ServiceCategory>('hair');
  const [newSrvPrice, setNewSrvPrice] = useState('2500');
  const [newSrvDuration, setNewSrvDuration] = useState('40');
  const [newSrvDesc, setNewSrvDesc] = useState('');

  // Inline service price editing state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editPriceVal, setEditPriceVal] = useState('');
  const [editDurationVal, setEditDurationVal] = useState('');

  const todayKey = getTodayDateKey();
  const barberMap = useMemo(() => new Map(barbers.map((b) => [b.id, b])), [barbers]);
  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);

  const kpis = useMemo(() => {
    const todayApts = appointments.filter((a) => a.date === todayKey);
    const activeToday = todayApts.filter((a) => a.status !== 'cancelled').length;
    const inChair = todayApts.filter((a) => a.status === 'in_chair').length;
    const completedRevenueToday = todayApts
      .filter((a) => a.status === 'completed')
      .reduce((sum, a) => sum + a.totalPriceYer, 0);
    const expectedRevenueToday = todayApts
      .filter((a) => a.status === 'pending' || a.status === 'confirmed' || a.status === 'in_chair')
      .reduce((sum, a) => sum + a.totalPriceYer, 0);

    return { activeToday, inChair, completedRevenueToday, expectedRevenueToday };
  }, [appointments, todayKey]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments
      .filter((apt) => {
        if (statusFilter !== 'all' && apt.status !== statusFilter) return false;
        if (barberFilter !== 'all' && apt.barberId !== barberFilter) return false;
        if (q) {
          const matchesCode = apt.bookingCode.toLowerCase().includes(q);
          const matchesName = apt.clientName.toLowerCase().includes(q);
          const matchesPhone = apt.clientPhone.includes(normalizeYemeniPhone(q));
          if (!matchesCode && !matchesName && !matchesPhone) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.timeSlot.localeCompare(b.timeSlot);
      });
  }, [appointments, statusFilter, barberFilter, searchQuery]);

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const srv = services.find((s) => s.id === walkInServiceId);
    if (!srv || !walkInName.trim()) return;

    onAddWalkIn({
      clientName: walkInName.trim(),
      clientPhone: walkInPhone.trim() || 'حضوري بدون رقم',
      barberId: walkInBarberId,
      serviceIds: [srv.id],
      date: walkInDate,
      timeSlot: walkInTime,
      totalDurationMinutes: srv.durationMinutes,
      totalPriceYer: srv.priceYer,
      notes: 'حجز مسجل من الاستقبال',
    });

    setShowWalkInModal(false);
    setWalkInName('');
    setWalkInPhone('');
  };

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvName.trim()) return;
    onAddService({
      name: newSrvName.trim(),
      englishName: newSrvEnglish.trim() || 'Custom Grooming Service',
      category: newSrvCategory,
      description: newSrvDesc.trim() || 'خدمة عناية متخصصة في صالون بارون عراقي.',
      durationMinutes: Math.max(15, Number(newSrvDuration) || 30),
      priceYer: Math.max(500, Number(newSrvPrice) || 2000),
      active: true,
    });
    setNewSrvName('');
    setNewSrvEnglish('');
    setNewSrvDesc('');
  };

  const completedAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'completed'),
    [appointments],
  );

  const totalCompletedRevenue = useMemo(
    () => completedAppointments.reduce((sum, a) => sum + a.totalPriceYer, 0),
    [completedAppointments],
  );

  const revenueByPayment = useMemo(() => {
    const totals: Record<PaymentMethod, number> = {
      cash: 0,
      kuraimi_yer_new: 0,
      kuraimi_yer_old: 0,
      kuraimi_sar_new: 0,
      kuraimi_sar_old: 0,
      hasib: 0,
    };
    completedAppointments.forEach((a) => {
      const m = a.paymentMethod ?? 'cash';
      totals[m] = (totals[m] ?? 0) + a.totalPriceYer;
    });
    return totals;
  }, [completedAppointments]);

  const kuraimiTotalRevenue =
    revenueByPayment.kuraimi_yer_new +
    revenueByPayment.kuraimi_yer_old +
    revenueByPayment.kuraimi_sar_new +
    revenueByPayment.kuraimi_sar_old;

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof CalendarDays }> = [
    { id: 'appointments', label: 'جدول المواعيد', icon: CalendarDays },
    { id: 'services', label: 'الخدمات والأسعار', icon: Scissors },
    { id: 'barbers', label: 'الحلاقون والورديات', icon: Users },
    { id: 'reports', label: 'المالية والتقارير', icon: BarChart3 },
  ];

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#0B0B0C]">
      <div className="mx-auto max-w-[1440px] px-5 py-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 xl:col-span-2 rounded-lg border border-white/10 bg-[#141417] p-3">
            <div className="px-3 py-2 border-b border-white/10 mb-2">
              <p className="text-xs text-zinc-400">لوحة الإدارة</p>
              <p className="text-sm font-bold text-[#F5F2EB] mt-0.5">إدارة محل بارون عراقي</p>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#D4AF37] text-[#0B0B0C] font-bold'
                        : 'text-zinc-300 hover:bg-[#1C1C21] hover:text-[#F5F2EB]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 pt-3 border-t border-white/10 px-2">
              <button
                type="button"
                onClick={() => exportAppointmentsCsv(appointments, barbers, services)}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#19191E] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>تصدير CSV</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace */}
          <section className="lg:col-span-9 xl:col-span-10 space-y-6">
            {/* Top Workspace Header & KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-lg border border-white/10 bg-[#141417] p-4">
                <p className="text-xs text-zinc-400">مواعيد اليوم النشطة</p>
                <p className="mt-1.5 text-2xl font-bold text-[#F5F2EB] tabular-nums">
                  {kpis.activeToday}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#141417] p-4">
                <p className="text-xs text-zinc-400">في الكرسي الآن</p>
                <p className="mt-1.5 text-2xl font-bold text-[#E5C158] tabular-nums">
                  {kpis.inChair}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#141417] p-4">
                <p className="text-xs text-zinc-400">الإيراد المحصل اليوم</p>
                <p className="mt-1.5 text-2xl font-bold text-emerald-400 tabular-nums">
                  {formatYer(kpis.completedRevenueToday)}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#141417] p-4">
                <p className="text-xs text-zinc-400">المتوقع تحصيله اليوم</p>
                <p className="mt-1.5 text-2xl font-bold text-zinc-200 tabular-nums">
                  {formatYer(kpis.expectedRevenueToday)}
                </p>
              </div>
            </div>

            {/* TAB 1: APPOINTMENTS */}
            {activeTab === 'appointments' && (
              <div className="rounded-lg border border-white/10 bg-[#141417]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 p-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#F5F2EB]">
                      سجل المواعيد والانتظار
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      متابعة الحجوزات الإلكترونية وحجوزات الاستقبال وتحديث حالتها لحظياً.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowWalkInModal(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة حجز حضوري</span>
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 bg-[#111114]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { key: 'all', label: 'الكل' },
                      { key: 'pending', label: 'قيد الانتظار' },
                      { key: 'confirmed', label: 'مؤكد' },
                      { key: 'in_chair', label: 'في الكرسي' },
                      { key: 'completed', label: 'مكتمل' },
                      { key: 'cancelled', label: 'ملغي' },
                    ].map((st) => (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => setStatusFilter(st.key as 'all' | AppointmentStatus)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          statusFilter === st.key
                            ? 'bg-[#D4AF37] text-[#0B0B0C] font-bold'
                            : 'text-zinc-300 hover:bg-white/5'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="بحث بالاسم، الهاتف، أو الرمز..."
                        className="w-56 rounded-md border border-white/15 bg-[#0B0B0C] pr-8 pl-3 py-1.5 text-xs text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>

                    <select
                      value={barberFilter}
                      onChange={(e) => setBarberFilter(e.target.value)}
                      aria-label="تصفية حسب الحلاق"
                      className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-1.5 text-xs text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                    >
                      <option value="all">جميع الحلاقين</option>
                      {barbers.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Appointments Table */}
                {filteredAppointments.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm text-zinc-400">
                      لا توجد مواعيد مطابقة لمعايير التصفية الحالية.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-xs text-zinc-400 bg-[#121215]">
                          <th className="py-3 px-4 font-medium">الرمز</th>
                          <th className="py-3 px-4 font-medium">العميل</th>
                          <th className="py-3 px-4 font-medium">الخدمات</th>
                          <th className="py-3 px-4 font-medium">الحلاق</th>
                          <th className="py-3 px-4 font-medium">الموعد</th>
                          <th className="py-3 px-4 font-medium">المبلغ</th>
                          <th className="py-3 px-4 font-medium">الحالة</th>
                          <th className="py-3 px-4 font-medium">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-sm">
                        {filteredAppointments.map((apt) => {
                          const statusMeta = STATUS_META[apt.status];
                          const barber = barberMap.get(apt.barberId);
                          const serviceNames = apt.serviceIds
                            .map((id) => serviceMap.get(id)?.name ?? id)
                            .join(' + ');

                          return (
                            <tr
                              key={apt.id}
                              className="hover:bg-[#19191E] transition-colors"
                            >
                              <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#E5C158] tabular-nums whitespace-nowrap">
                                {apt.bookingCode}
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-bold text-[#F5F2EB] whitespace-nowrap">
                                  {apt.clientName}
                                </p>
                                <p
                                  dir="ltr"
                                  className="text-xs text-zinc-400 font-mono tabular-nums text-right"
                                >
                                  {apt.clientPhone}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 max-w-[230px]">
                                <p className="text-xs text-zinc-200 truncate" title={serviceNames}>
                                  {serviceNames}
                                </p>
                                <p className="text-[11px] text-zinc-500 tabular-nums">
                                  {apt.totalDurationMinutes} دقيقة ·{' '}
                                  {apt.source === 'walk_in' ? 'استقبال' : 'أونلاين'}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-zinc-200 whitespace-nowrap">
                                {barber?.name ?? '—'}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <p className="text-xs text-[#F5F2EB] tabular-nums">
                                  {formatArabicDate(apt.date)}
                                </p>
                                <p className="font-mono text-xs text-[#D4AF37] tabular-nums">
                                  {apt.timeSlot}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 font-bold text-xs text-[#E5C158] tabular-nums whitespace-nowrap">
                                {formatYer(apt.totalPriceYer)}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium ${statusMeta.borderClass} ${statusMeta.colorClass}`}
                                >
                                  {statusMeta.label}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  {apt.status === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(apt.id, 'confirmed')}
                                      className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                                    >
                                      تأكيد
                                    </button>
                                  )}
                                  {apt.status === 'confirmed' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(apt.id, 'in_chair')}
                                      className="rounded border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-medium text-[#E5C158] hover:bg-[#D4AF37]/25 cursor-pointer"
                                    >
                                      بدء الجلسة
                                    </button>
                                  )}
                                  {(apt.status === 'in_chair' || apt.status === 'confirmed') && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCheckoutTargetId(apt.id);
                                        setCheckoutMethod('cash');
                                      }}
                                      className="rounded bg-[#D4AF37] px-2.5 py-1 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] cursor-pointer"
                                    >
                                      إكمال ودفع
                                    </button>
                                  )}
                                  {(apt.status === 'pending' || apt.status === 'confirmed') && (
                                    <button
                                      type="button"
                                      title="إلغاء الموعد"
                                      onClick={() => onUpdateStatus(apt.id, 'cancelled')}
                                      className="rounded border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    title="حذف السجل"
                                    onClick={() => onDeleteAppointment(apt.id)}
                                    className="rounded border border-white/10 p-1 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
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
            )}

            {/* TAB 2: SERVICES & PRICING */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <div className="rounded-lg border border-white/10 bg-[#141417]">
                  <div className="border-b border-white/10 p-5">
                    <h2 className="text-lg font-bold text-[#F5F2EB]">
                      قائمة الخدمات والأسعار
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      أي تعديل في الأسعار أو إيقاف خدمة ينعكس فوراً على صفحة حجز العملاء.
                    </p>
                  </div>

                  <div className="divide-y divide-white/10">
                    {services.map((srv) => {
                      const isEditing = editingServiceId === srv.id;
                      return (
                        <div
                          key={srv.id}
                          className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5"
                        >
                          <div className="max-w-xl">
                            <div className="flex items-center gap-2.5">
                              <h3 className="text-sm font-bold text-[#F5F2EB]">
                                {srv.name}
                              </h3>
                              <span
                                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                                  srv.active
                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                    : 'border-zinc-600 bg-zinc-800 text-zinc-400'
                                }`}
                              >
                                {srv.active ? 'مفعلة' : 'موقوفة'}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-400">{srv.description}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {isEditing ? (
                              <>
                                <input
                                  type="number"
                                  step={500}
                                  value={editPriceVal}
                                  onChange={(e) => setEditPriceVal(e.target.value)}
                                  className="w-28 rounded border border-[#D4AF37] bg-[#0B0B0C] px-2.5 py-1.5 text-xs font-mono text-[#F5F2EB]"
                                  aria-label="السعر بالريال اليمني"
                                />
                                <input
                                  type="number"
                                  step={5}
                                  value={editDurationVal}
                                  onChange={(e) => setEditDurationVal(e.target.value)}
                                  className="w-20 rounded border border-[#D4AF37] bg-[#0B0B0C] px-2.5 py-1.5 text-xs font-mono text-[#F5F2EB]"
                                  aria-label="المدة بالدقائق"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    onUpdateService(srv.id, {
                                      priceYer: Math.max(500, Number(editPriceVal) || srv.priceYer),
                                      durationMinutes: Math.max(
                                        10,
                                        Number(editDurationVal) || srv.durationMinutes,
                                      ),
                                    });
                                    setEditingServiceId(null);
                                  }}
                                  className="rounded bg-[#D4AF37] px-3 py-1.5 text-xs font-bold text-[#0B0B0C] cursor-pointer"
                                >
                                  حفظ
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingServiceId(null)}
                                  className="rounded border border-white/15 px-3 py-1.5 text-xs text-zinc-300 cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </>
                            ) : (
                              <>
                                <span className="text-xs text-zinc-400 tabular-nums">
                                  {srv.durationMinutes} دقيقة
                                </span>
                                <span className="text-sm font-bold text-[#E5C158] tabular-nums">
                                  {formatYer(srv.priceYer)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingServiceId(srv.id);
                                    setEditPriceVal(String(srv.priceYer));
                                    setEditDurationVal(String(srv.durationMinutes));
                                  }}
                                  className="rounded border border-white/15 px-3 py-1.5 text-xs text-zinc-200 hover:border-[#D4AF37]/60 cursor-pointer"
                                >
                                  تعديل السعر
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateService(srv.id, { active: !srv.active })
                                  }
                                  className="rounded border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30 cursor-pointer"
                                >
                                  {srv.active ? 'إيقاف مؤقت' : 'تفعيل'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add New Service Form */}
                <form
                  onSubmit={handleCreateService}
                  className="rounded-lg border border-white/10 bg-[#141417] p-5"
                >
                  <h3 className="text-base font-bold text-[#F5F2EB]">
                    إضافة خدمة جديدة إلى القائمة
                  </h3>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={newSrvName}
                      onChange={(e) => setNewSrvName(e.target.value)}
                      placeholder="اسم الخدمة بالعربي"
                      className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newSrvEnglish}
                      onChange={(e) => setNewSrvEnglish(e.target.value)}
                      placeholder="الاسم بالإنجليزي (اختياري)"
                      className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                    <select
                      value={newSrvCategory}
                      onChange={(e) => setNewSrvCategory(e.target.value as ServiceCategory)}
                      className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                    >
                      <option value="hair">قص الشعر</option>
                      <option value="beard">اللحية والبشرة</option>
                      <option value="vip">باقات VIP</option>
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step={500}
                        required
                        value={newSrvPrice}
                        onChange={(e) => setNewSrvPrice(e.target.value)}
                        placeholder="السعر ر.ي"
                        className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs font-mono text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                      />
                      <input
                        type="number"
                        step={5}
                        required
                        value={newSrvDuration}
                        onChange={(e) => setNewSrvDuration(e.target.value)}
                        placeholder="الدقائق"
                        className="rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs font-mono text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={newSrvDesc}
                      onChange={(e) => setNewSrvDesc(e.target.value)}
                      placeholder="وصف مختصر للخدمة..."
                      className="flex-1 rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB] placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] transition-colors cursor-pointer shrink-0"
                    >
                      إضافة الخدمة
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 3: BARBERS & SHIFTS */}
            {activeTab === 'barbers' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {barbers.map((barber) => {
                  const todayCount = appointments.filter(
                    (a) =>
                      a.barberId === barber.id &&
                      a.date === todayKey &&
                      a.status !== 'cancelled',
                  ).length;
                  const barberRevenue = appointments
                    .filter((a) => a.barberId === barber.id && a.status === 'completed')
                    .reduce((sum, a) => sum + a.totalPriceYer, 0);

                  return (
                    <div
                      key={barber.id}
                      className="rounded-lg border border-white/10 bg-[#141417] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-3.5">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/40 bg-[#0B0B0C] flex items-center justify-center text-sm font-bold text-[#E5C158]">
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
                          <div>
                            <h3 className="text-base font-bold text-[#F5F2EB]">
                              {barber.name}
                            </h3>
                            <p className="text-xs text-zinc-400">{barber.role}</p>
                          </div>
                        </div>

                        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400">ساعات العمل</span>
                            <span className="text-zinc-200 tabular-nums">
                              {barber.shiftLabel}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400">حجوزات اليوم</span>
                            <span className="font-bold text-[#F5F2EB] tabular-nums">
                              {todayCount} مواعيد
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400">إجمالي الإيراد المحقق</span>
                            <span className="font-bold text-[#E5C158] tabular-nums">
                              {formatYer(barberRevenue)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            barber.availableToday ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {barber.availableToday ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>متاح للحجز</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3.5 w-3.5" />
                              <span>في إجازة اليوم</span>
                            </>
                          )}
                        </span>

                        <button
                          type="button"
                          onClick={() => onToggleBarberAvailability(barber.id)}
                          className="rounded border border-white/15 bg-[#1B1B20] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 cursor-pointer"
                        >
                          {barber.availableToday ? 'تحويل لإجازة' : 'تفعيل الدوام'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: FINANCIAL REPORTS */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
                    <p className="text-xs text-zinc-400">إجمالي الإيرادات المكتملة</p>
                    <p className="mt-2 text-2xl font-bold text-[#E5C158] tabular-nums">
                      {formatYer(totalCompletedRevenue)}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 tabular-nums">
                      من أصل {completedAppointments.length} جلسة مكتملة
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
                    <p className="text-xs text-zinc-400">تحصيلات الكريمي ونقطة حاسب</p>
                    <p className="mt-2 text-2xl font-bold text-[#F5F2EB] tabular-nums">
                      {formatYer(kuraimiTotalRevenue + revenueByPayment.hasib)}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 tabular-nums">
                      نقدي: {formatYer(revenueByPayment.cash)} · حاسب:{' '}
                      {formatYer(revenueByPayment.hasib)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#141417] p-5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">تصدير وإدارة البيانات</p>
                      <p className="mt-1 text-xs text-zinc-300">
                        تحميل سجل المواعيد والفواتير بصيغة Excel CSV.
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => exportAppointmentsCsv(appointments, barbers, services)}
                        className="inline-flex items-center gap-1.5 rounded bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>تصدير التقرير</span>
                      </button>
                      <button
                        type="button"
                        onClick={onResetDemoData}
                        className="inline-flex items-center gap-1.5 rounded border border-white/15 px-3 py-2 text-xs text-zinc-300 hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>استعادة البيانات الافتراضية</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#141417] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <h3 className="text-sm font-bold text-[#F5F2EB]">
                      مرجع الحسابات المعتمدة — باسم / {APPROVED_PAYMENT_ACCOUNTS.beneficiaryName}
                    </h3>
                    <span className="text-xs text-[#E5C158]">
                      نقطة حاسب: {APPROVED_PAYMENT_ACCOUNTS.hasibPoint.accountName}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {APPROVED_PAYMENT_ACCOUNTS.kuraimiAccounts.map((acc) => (
                      <div
                        key={acc.accountNumber}
                        className="rounded border border-white/10 bg-[#0B0B0C] p-3"
                      >
                        <p className="text-zinc-400">كريمي · {acc.label}</p>
                        <p
                          dir="ltr"
                          className="mt-1 font-mono font-bold text-[#E5C158] tabular-nums text-right"
                        >
                          {acc.accountNumber}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#141417] overflow-hidden">
                  <div className="border-b border-white/10 p-5">
                    <h3 className="text-base font-bold text-[#F5F2EB]">
                      سجل الفواتير المكتملة
                    </h3>
                  </div>
                  {completedAppointments.length === 0 ? (
                    <p className="p-8 text-center text-sm text-zinc-400">
                      لا توجد جلسات مكتملة مسجلة بعد.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-xs text-zinc-400 bg-[#121215]">
                            <th className="py-3 px-4 font-medium">رمز الفاتورة</th>
                            <th className="py-3 px-4 font-medium">العميل</th>
                            <th className="py-3 px-4 font-medium">الحلاق</th>
                            <th className="py-3 px-4 font-medium">التاريخ</th>
                            <th className="py-3 px-4 font-medium">طريقة الدفع</th>
                            <th className="py-3 px-4 font-medium">المبلغ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-xs">
                          {completedAppointments.map((apt) => (
                            <tr key={apt.id}>
                              <td className="py-3 px-4 font-mono text-[#E5C158] tabular-nums">
                                {apt.bookingCode}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#F5F2EB]">
                                {apt.clientName}
                              </td>
                              <td className="py-3 px-4 text-zinc-300">
                                {barberMap.get(apt.barberId)?.name ?? '—'}
                              </td>
                              <td className="py-3 px-4 text-zinc-400 tabular-nums">
                                {apt.date} · {apt.timeSlot}
                              </td>
                              <td className="py-3 px-4 text-zinc-300">
                                {apt.paymentMethod
                                  ? PAYMENT_LABELS[apt.paymentMethod]
                                  : 'نقدي (كاش)'}
                              </td>
                              <td className="py-3 px-4 font-bold text-emerald-400 tabular-nums">
                                {formatYer(apt.totalPriceYer)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* WALK-IN MODAL */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#D4AF37]/40 bg-[#141417] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-[#F5F2EB]">تسجيل حجز حضوري</h3>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">اسم العميل</label>
                <input
                  type="text"
                  required
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-300 mb-1">رقم الهاتف (اختياري)</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  placeholder="775358109"
                  className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-sm font-mono text-left text-[#F5F2EB]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">الحلاق</label>
                  <select
                    value={walkInBarberId}
                    onChange={(e) => setWalkInBarberId(e.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB]"
                  >
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">الخدمة</label>
                  <select
                    value={walkInServiceId}
                    onChange={(e) => setWalkInServiceId(e.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB]"
                  >
                    {services
                      .filter((s) => s.active)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatYer(s.priceYer)})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">التاريخ</label>
                  <input
                    type="date"
                    value={walkInDate}
                    onChange={(e) => setWalkInDate(e.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-[#F5F2EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">الساعة</label>
                  <select
                    value={walkInTime}
                    onChange={(e) => setWalkInTime(e.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs font-mono text-[#F5F2EB]"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="rounded-md border border-white/15 px-4 py-2 text-xs text-zinc-300 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] cursor-pointer"
                >
                  حفظ الموعد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHECKOUT / COMPLETE APPOINTMENT MODAL */}
      {checkoutTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-lg border border-[#D4AF37]/40 bg-[#141417] p-6">
            <h3 className="text-base font-bold text-[#F5F2EB]">
              تأكيد إكمال الجلسة واستلام الدفع
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              اختر وسيلة الدفع لتسجيل الفاتورة في التقارير اليومية.
            </p>

            <div className="mt-4 space-y-2 max-h-[320px] overflow-y-auto">
              {(
                [
                  'cash',
                  'kuraimi_yer_new',
                  'kuraimi_yer_old',
                  'kuraimi_sar_new',
                  'kuraimi_sar_old',
                  'hasib',
                ] as PaymentMethod[]
              ).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setCheckoutMethod(method)}
                  className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                    checkoutMethod === method
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E5C158] font-bold'
                      : 'border-white/10 bg-[#0B0B0C] text-zinc-200'
                  }`}
                >
                  <span>{PAYMENT_LABELS[method]}</span>
                  {checkoutMethod === method && <Check className="h-4 w-4 shrink-0" />}
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCheckoutTargetId(null)}
                className="rounded-md border border-white/15 px-4 py-2 text-xs text-zinc-300 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateStatus(checkoutTargetId, 'completed', checkoutMethod);
                  setCheckoutTargetId(null);
                }}
                className="rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-bold text-[#0B0B0C] hover:bg-[#E5C158] cursor-pointer"
              >
                تأكيد وإصدار الفاتورة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
