import { Appointment, Barber, SalonService } from '../types';

export const SALON_CONTACT = {
  city: 'تعز',
  address: 'تعز، حوض الأشراف — خلف الجامعة الوطنية',
  phoneDisplay: '775358109',
  phoneTel: '+967775358109',
  whatsappUrl: 'https://wa.me/967775358109',
  instagramUrl: 'https://www.instagram.com/n_o3ls?fqnt=MWc0OTc0NGZmY3piYw==',
  instagramHandle: '@n_o3ls',
  email: 'anzsar161@gmail.com',
} as const;

export const APPROVED_PAYMENT_ACCOUNTS = {
  beneficiaryName: 'أنس عصام عبده أحمد',
  kuraimiAccounts: [
    {
      method: 'kuraimi_yer_new' as const,
      label: 'يمني جديد',
      accountNumber: '3076043492',
      currency: 'ريال يمني (جديد)',
    },
    {
      method: 'kuraimi_yer_old' as const,
      label: 'يمني قديم',
      accountNumber: '3194584562',
      currency: 'ريال يمني (قديم)',
    },
    {
      method: 'kuraimi_sar_new' as const,
      label: 'سعودي جديد',
      accountNumber: '3218443337',
      currency: 'ريال سعودي (جديد)',
    },
    {
      method: 'kuraimi_sar_old' as const,
      label: 'سعودي قديم',
      accountNumber: '3158129301',
      currency: 'ريال سعودي (قديم)',
    },
  ],
  hasibPoint: {
    method: 'hasib' as const,
    title: 'نقطة حاسب',
    accountName: 'أنس العراقي',
  },
} as const;

export const BARON_ASSETS = {
  logo: '/assets/aistudio/1791049888991_2268b6b8.jpg',
  heroLounge: '/src/assets/images/hero_barbershop_lounge_1796246569687.jpg',
  haircutPrecision: '/src/assets/images/service_haircut_precision_1796246571364.jpg',
  beardRitual: '/src/assets/images/service_beard_ritual_1796246570985.jpg',
  barberHaider: '/src/assets/images/barber_master_portrait_1796246572695.jpg',
  barberMustafa: '/src/assets/images/barber_senior_portrait_1796246572083.jpg',
} as const;

export const TIME_SLOTS: string[] = [
  '10:00',
  '10:45',
  '11:30',
  '12:15',
  '13:00',
  '14:00',
  '14:45',
  '15:30',
  '16:15',
  '17:00',
  '17:45',
  '18:30',
  '19:15',
  '20:00',
  '20:45',
  '21:30',
  '22:15',
];

export const INITIAL_SERVICES: SalonService[] = [
  {
    id: 'srv-classic-fade',
    name: 'قصة بارون الشبابية والتدرج (Skin Fade)',
    englishName: 'Signature Youth Cut & Skin Fade',
    category: 'hair',
    description:
      'قصة عصرية تناسب ستايل الشباب مع تدرج دقيق بالموس والماكينة، غسيل منشط، وتصفيف بمنتجات مات ثابتة.',
    durationMinutes: 40,
    priceYer: 2500,
    featuredImage: BARON_ASSETS.haircutPrecision,
    active: true,
  },
  {
    id: 'srv-beard-ritual',
    name: 'تحديد ونحت اللحية بالمنشفة الساخنة',
    englishName: 'Royal Beard Sculpt & Hot Towel',
    category: 'beard',
    description:
      'تحديد زوايا الذقن والعارضين بدقة عالية مع كمادات بخار دافئة وترطيب بالزيوت الطبيعية لمنع التهيج.',
    durationMinutes: 25,
    priceYer: 1500,
    featuredImage: BARON_ASSETS.beardRitual,
    active: true,
  },
  {
    id: 'srv-full-executive',
    name: 'باقة البارون الشبابية المتكاملة (شعر + لحية)',
    englishName: 'Baron Youth Hair & Beard Combo',
    category: 'vip',
    description:
      'تجمع بين القصة الشبابية الحديثة وتحديد اللحية الكامل مع جلسة بخار للوجه وتدليك خفيف للرقبة.',
    durationMinutes: 60,
    priceYer: 3500,
    active: true,
  },
  {
    id: 'srv-scissor-tailor',
    name: 'قص وتصفيف الشعر الطويل والكيرلي',
    englishName: 'Modern Scissor & Texture Styling',
    category: 'hair',
    description:
      'تشكيل الطبقات وتخفيف الكثافة بالمقص للحفاظ على حيوية الشعر وانسيابيته دون تقصير مفرط.',
    durationMinutes: 40,
    priceYer: 2500,
    active: true,
  },
  {
    id: 'srv-skin-detox',
    name: 'تنظيف البشرة بالبخار وقناع الفحم',
    englishName: 'Charcoal Facial & Steam Detox',
    category: 'beard',
    description:
      'تنقية المسام وإزالة الشوائب والرؤوس السوداء بالبخار وقناع الفحم النشط لإشراقة شبابية نظيفة.',
    durationMinutes: 35,
    priceYer: 3000,
    active: true,
  },
  {
    id: 'srv-groom-royal',
    name: 'باقة العريس والمناسبات VIP',
    englishName: 'Royal Groom Private Package',
    category: 'vip',
    description:
      'تجهيز متكامل ليوم الزفاف أو التخرج: قصة شعر، نحت لحية، تنظيف بشرة عميق، وحمام كريم وتصفيف ثابت.',
    durationMinutes: 90,
    priceYer: 15000,
    active: true,
  },
];

export const INITIAL_BARBERS: Barber[] = [
  {
    id: 'barb-haider',
    name: 'حيدر العطار',
    role: 'كبير الحلاقين والمؤسس',
    experienceYears: 12,
    specialty: 'القصات الشبابية الكلاسيكية ونحت اللحية',
    shiftLabel: '10:00 ص – 10:00 م',
    portraitUrl: BARON_ASSETS.barberHaider,
    monogram: 'ح ع',
    availableToday: true,
  },
  {
    id: 'barb-mustafa',
    name: 'مصطفى الهاشمي',
    role: 'أخصائي التدرج والستايل الشبابي',
    experienceYears: 8,
    specialty: 'السكن فيد والقصات العصرية للشباب',
    shiftLabel: '12:00 ظ – 11:00 م',
    portraitUrl: BARON_ASSETS.barberMustafa,
    monogram: 'م هـ',
    availableToday: true,
  },
  {
    id: 'barb-amr',
    name: 'عمرو الشرعبي',
    role: 'أخصائي البشرة وتجهيز العرسان',
    experienceYears: 9,
    specialty: 'تنظيف البشرة بالبخار وباقات VIP',
    shiftLabel: '10:00 ص – 10:30 م',
    monogram: 'ع ش',
    availableToday: true,
  },
];

function formatDateKey(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialAppointments(): Appointment[] {
  const today = formatDateKey(0);
  const tomorrow = formatDateKey(1);

  return [
    {
      id: 'apt-101',
      bookingCode: 'BRN-4812',
      clientName: 'أحمد المخلافي',
      clientPhone: '775358109',
      barberId: 'barb-haider',
      serviceIds: ['srv-full-executive'],
      date: today,
      timeSlot: '11:30',
      totalDurationMinutes: 60,
      totalPriceYer: 3500,
      status: 'completed',
      paymentMethod: 'cash',
      source: 'online',
      notes: 'تخفيف خفيف من الجوانب',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt-102',
      bookingCode: 'BRN-4815',
      clientName: 'طارق الحذيفي',
      clientPhone: '771450221',
      barberId: 'barb-mustafa',
      serviceIds: ['srv-classic-fade', 'srv-beard-ritual'],
      date: today,
      timeSlot: '14:00',
      totalDurationMinutes: 65,
      totalPriceYer: 4000,
      status: 'in_chair',
      source: 'online',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt-103',
      bookingCode: 'BRN-4819',
      clientName: 'معتز الأصبحي',
      clientPhone: '734882190',
      barberId: 'barb-haider',
      serviceIds: ['srv-groom-royal'],
      date: today,
      timeSlot: '17:00',
      totalDurationMinutes: 90,
      totalPriceYer: 15000,
      status: 'confirmed',
      source: 'online',
      notes: 'تجهيز حفل تخرج الجامعة الوطنية',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt-104',
      bookingCode: 'BRN-4824',
      clientName: 'بلال السامعي',
      clientPhone: '712311982',
      barberId: 'barb-amr',
      serviceIds: ['srv-skin-detox', 'srv-beard-ritual'],
      date: today,
      timeSlot: '18:30',
      totalDurationMinutes: 60,
      totalPriceYer: 4500,
      status: 'pending',
      source: 'walk_in',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt-105',
      bookingCode: 'BRN-4830',
      clientName: 'عماد التعزي',
      clientPhone: '772661049',
      barberId: 'barb-mustafa',
      serviceIds: ['srv-classic-fade'],
      date: tomorrow,
      timeSlot: '16:15',
      totalDurationMinutes: 40,
      totalPriceYer: 2500,
      status: 'confirmed',
      source: 'online',
      createdAt: new Date().toISOString(),
    },
  ];
}
