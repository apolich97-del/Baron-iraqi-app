import { useEffect, useState } from 'react';
import { BookingStorefront } from './components/BookingStorefront';
import { ManagementConsole } from './components/ManagementConsole';
import { Navbar } from './components/Navbar';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  BARON_ASSETS,
  createInitialAppointments,
  INITIAL_BARBERS,
  INITIAL_SERVICES,
  SALON_CONTACT,
} from './data/salonData';
import {
  Appointment,
  AppointmentStatus,
  AppView,
  Barber,
  PaymentMethod,
  SalonService,
} from './types';
import { generateBookingCode } from './utils/formatters';

const STORAGE_KEYS = {
  services: 'baron_iraqi_taiz_services_v2',
  barbers: 'baron_iraqi_taiz_barbers_v2',
  appointments: 'baron_iraqi_taiz_appointments_v2',
} as const;

function loadStored<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('client');
  const [services, setServices] = useState<SalonService[]>(() =>
    loadStored(STORAGE_KEYS.services, () => INITIAL_SERVICES),
  );
  const [barbers, setBarbers] = useState<Barber[]>(() =>
    loadStored(STORAGE_KEYS.barbers, () => INITIAL_BARBERS),
  );
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadStored(STORAGE_KEYS.appointments, createInitialAppointments),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.services, JSON.stringify(services));
    } catch {
      // Ignore storage quota errors
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.barbers, JSON.stringify(barbers));
    } catch {
      // Ignore storage quota errors
    }
  }, [barbers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
    } catch {
      // Ignore storage quota errors
    }
  }, [appointments]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleNavigateView = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'client' && sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateAppointment = (
    payload: Omit<Appointment, 'id' | 'bookingCode' | 'createdAt' | 'status' | 'source'>,
  ): Appointment => {
    const created: Appointment = {
      ...payload,
      id: `apt-${Date.now()}`,
      bookingCode: generateBookingCode(),
      status: 'confirmed',
      source: 'online',
      createdAt: new Date().toISOString(),
    };
    setAppointments((prev) => [created, ...prev]);
    showToast(`تم تأكيد الموعد برمز ${created.bookingCode}`);
    return created;
  };

  const handleAddWalkIn = (
    payload: Omit<Appointment, 'id' | 'bookingCode' | 'createdAt' | 'status' | 'source'>,
  ) => {
    const created: Appointment = {
      ...payload,
      id: `apt-${Date.now()}`,
      bookingCode: generateBookingCode(),
      status: 'confirmed',
      source: 'walk_in',
      createdAt: new Date().toISOString(),
    };
    setAppointments((prev) => [created, ...prev]);
    showToast(`تم تسجيل الحجز الحضوري (${created.bookingCode})`);
  };

  const handleUpdateStatus = (
    appointmentId: string,
    status: AppointmentStatus,
    paymentMethod?: PaymentMethod,
  ) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId
          ? { ...apt, status, ...(paymentMethod ? { paymentMethod } : {}) }
          : apt,
      ),
    );
    showToast('تم تحديث حالة الموعد بنجاح');
  };

  const handleCancelAppointment = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt,
      ),
    );
    showToast('تم إلغاء الموعد وتحرير الوقت للحجز');
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    setAppointments((prev) => prev.filter((apt) => apt.id !== appointmentId));
    showToast('تم حذف السجل');
  };

  const handleToggleBarberAvailability = (barberId: string) => {
    setBarbers((prev) =>
      prev.map((b) =>
        b.id === barberId ? { ...b, availableToday: !b.availableToday } : b,
      ),
    );
    showToast('تم تحديث حالة دوام الحلاق');
  };

  const handleUpdateService = (serviceId: string, patch: Partial<SalonService>) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...patch } : s)),
    );
    showToast('تم تحديث بيانات الخدمة');
  };

  const handleAddService = (service: Omit<SalonService, 'id'>) => {
    const created: SalonService = {
      ...service,
      id: `srv-${Date.now()}`,
    };
    setServices((prev) => [...prev, created]);
    showToast(`تمت إضافة "${created.name}" إلى القائمة`);
  };

  const handleResetDemoData = () => {
    setServices(INITIAL_SERVICES);
    setBarbers(INITIAL_BARBERS);
    setAppointments(createInitialAppointments());
    showToast('تمت استعادة البيانات الافتراضية للصالون');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0C] text-[#F5F2EB]">
      <Navbar activeView={activeView} onNavigateView={handleNavigateView} />

      <div className="flex-1">
        {activeView === 'client' ? (
          <BookingStorefront
            services={services}
            barbers={barbers}
            appointments={appointments}
            onCreateAppointment={handleCreateAppointment}
            onCancelAppointment={handleCancelAppointment}
          />
        ) : (
          <ManagementConsole
            services={services}
            barbers={barbers}
            appointments={appointments}
            onUpdateStatus={handleUpdateStatus}
            onDeleteAppointment={handleDeleteAppointment}
            onAddWalkIn={handleAddWalkIn}
            onToggleBarberAvailability={handleToggleBarberAvailability}
            onUpdateService={handleUpdateService}
            onAddService={handleAddService}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </div>

      {/* Quiet Luxury Footer */}
      <footer className="border-t border-white/10 bg-[#0B0B0C] py-8">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <img
              src={BARON_ASSETS.logo}
              alt="بارون عراقي"
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded object-cover border border-[#D4AF37]/30"
            />
            <span className="font-bold text-[#F5F2EB]">صالون بارون عراقي</span>
            <span aria-hidden="true">·</span>
            <span>{SALON_CONTACT.address}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href={SALON_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors tabular-nums"
            >
              واتساب / اتصال: <span dir="ltr">{SALON_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={SALON_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              إنستغرام ({SALON_CONTACT.instagramHandle})
            </a>
            <a
              href={`mailto:${SALON_CONTACT.email}`}
              className="hover:text-[#D4AF37] transition-colors"
              dir="ltr"
            >
              {SALON_CONTACT.email}
            </a>
            <button
              type="button"
              onClick={() => handleNavigateView('client', 'booking')}
              className="hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              الحجز الإلكتروني
            </button>
            <button
              type="button"
              onClick={() => handleNavigateView('admin')}
              className="hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              إدارة الصالون
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 rounded-md border border-[#D4AF37]/50 bg-[#16161A] px-4 py-3 text-xs font-medium text-[#F5F2EB] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
