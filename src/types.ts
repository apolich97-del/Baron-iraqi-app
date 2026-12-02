export type ServiceCategory = 'hair' | 'beard' | 'vip';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'in_chair'
  | 'completed'
  | 'cancelled';

export type PaymentMethod =
  | 'cash'
  | 'kuraimi_yer_new'
  | 'kuraimi_yer_old'
  | 'kuraimi_sar_new'
  | 'kuraimi_sar_old'
  | 'hasib';

export interface SalonService {
  id: string;
  name: string;
  englishName: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: number;
  priceYer: number;
  featuredImage?: string;
  active: boolean;
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  specialty: string;
  shiftLabel: string;
  portraitUrl?: string;
  monogram: string;
  availableToday: boolean;
}

export interface Appointment {
  id: string;
  bookingCode: string;
  clientName: string;
  clientPhone: string;
  barberId: string;
  serviceIds: string[];
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  totalDurationMinutes: number;
  totalPriceYer: number;
  status: AppointmentStatus;
  paymentMethod?: PaymentMethod;
  source: 'online' | 'walk_in';
  notes?: string;
  createdAt: string;
}

export type AppView = 'client' | 'admin';
