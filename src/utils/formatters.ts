import { Appointment, AppointmentStatus, Barber, PaymentMethod, SalonService } from '../types';

export function formatYer(amount: number): string {
  return `${new Intl.NumberFormat('en-US').format(amount)} ر.ي`;
}

export function getUpcomingDays(count = 7): Array<{
  dateKey: string;
  dayName: string;
  dayNumber: string;
  monthLabel: string;
  isToday: boolean;
}> {
  const days = [];
  const formatterDay = new Intl.DateTimeFormat('ar-YE', { weekday: 'short' });
  const formatterMonth = new Intl.DateTimeFormat('ar-YE', { month: 'short' });

  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    days.push({
      dateKey: `${year}-${month}-${day}`,
      dayName: i === 0 ? 'اليوم' : i === 1 ? 'غداً' : formatterDay.format(d),
      dayNumber: day,
      monthLabel: formatterMonth.format(d),
      isToday: i === 0,
    });
  }
  return days;
}

export function getTodayDateKey(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatArabicDate(dateKey: string): string {
  if (!dateKey) return '';
  const today = getTodayDateKey();
  if (dateKey === today) return `اليوم (${dateKey})`;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('ar-YE', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

export function generateBookingCode(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BRN-${random}`;
}

export function normalizeYemeniPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function isValidYemeniPhone(raw: string): boolean {
  const cleaned = normalizeYemeniPhone(raw);
  return /^(7[01378]\d{7}|07[01378]\d{7}|(\+|00)?9677[01378]\d{7})$/.test(cleaned);
}

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; colorClass: string; borderClass: string }
> = {
  pending: {
    label: 'قيد الانتظار',
    colorClass: 'text-amber-400',
    borderClass: 'border-amber-500/30 bg-amber-500/10',
  },
  confirmed: {
    label: 'مؤكد',
    colorClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/30 bg-emerald-500/10',
  },
  in_chair: {
    label: 'في الكرسي',
    colorClass: 'text-[#E5C158]',
    borderClass: 'border-[#D4AF37]/40 bg-[#D4AF37]/15',
  },
  completed: {
    label: 'مكتمل',
    colorClass: 'text-zinc-300',
    borderClass: 'border-zinc-600/40 bg-zinc-800/70',
  },
  cancelled: {
    label: 'ملغي',
    colorClass: 'text-rose-400',
    borderClass: 'border-rose-500/30 bg-rose-500/10',
  },
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'نقدي في الصالون (كاش)',
  kuraimi_yer_new: 'كريمي — يمني جديد (3076043492)',
  kuraimi_yer_old: 'كريمي — يمني قديم (3194584562)',
  kuraimi_sar_new: 'كريمي — سعودي جديد (3218443337)',
  kuraimi_sar_old: 'كريمي — سعودي قديم (3158129301)',
  hasib: 'نقطة حاسب — باسم / أنس العراقي',
};

export function exportAppointmentsCsv(
  appointments: Appointment[],
  barbers: Barber[],
  services: SalonService[],
): void {
  const barberMap = new Map(barbers.map((b) => [b.id, b.name]));
  const serviceMap = new Map(services.map((s) => [s.id, s.name]));

  const headers = [
    'رمز الحجز',
    'العميل',
    'رقم الهاتف',
    'الحلاق',
    'الخدمات',
    'التاريخ',
    'الوقت',
    'المدة (دقيقة)',
    'المبلغ (ر.ي)',
    'الحالة',
    'طريقة الدفع',
  ];

  const rows = appointments.map((apt) => [
    apt.bookingCode,
    apt.clientName,
    apt.clientPhone,
    barberMap.get(apt.barberId) ?? apt.barberId,
    apt.serviceIds.map((id) => serviceMap.get(id) ?? id).join(' + '),
    apt.date,
    apt.timeSlot,
    String(apt.totalDurationMinutes),
    String(apt.totalPriceYer),
    STATUS_META[apt.status].label,
    apt.paymentMethod ? PAYMENT_LABELS[apt.paymentMethod] : 'غير محدد',
  ]);

  const escapeCell = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `baron-taiz-appointments-${getTodayDateKey()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
