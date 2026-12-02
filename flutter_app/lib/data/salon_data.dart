import '../models/salon_models.dart';

class SalonContact {
  static const String brandName = 'بارون عراقي';
  static const String slogan = 'أناقة الشباب اليمني في مقعد أنس العراقي';
  static const String address = 'تعز، حوض الأشراف — خلف الجامعة الوطنية';
  static const String phone = '775358109';
  static const String whatsappUrl = 'https://wa.me/967775358109';
  static const String instagramHandle = '@n_o3ls';
  static const String instagramUrl =
      'https://www.instagram.com/n_o3ls?fqnt=MWc0OTc0NGZmY3piYw==';
  static const String email = 'anzsar161@gmail.com';
}

class ApprovedPayments {
  static const String beneficiaryName = 'أنس عصام عبده أحمد';
  static const String hasibAccountName = 'أنس العراقي';

  static const List<KuraimiAccount> kuraimiAccounts = [
    KuraimiAccount(
      method: PaymentMethod.kuraimiYerNew,
      label: 'يمني جديد',
      accountNumber: '3076043492',
      currency: 'ريال يمني (جديد)',
    ),
    KuraimiAccount(
      method: PaymentMethod.kuraimiYerOld,
      label: 'يمني قديم',
      accountNumber: '3194584562',
      currency: 'ريال يمني (قديم)',
    ),
    KuraimiAccount(
      method: PaymentMethod.kuraimiSarNew,
      label: 'سعودي جديد',
      accountNumber: '3218443337',
      currency: 'ريال سعودي (جديد)',
    ),
    KuraimiAccount(
      method: PaymentMethod.kuraimiSarOld,
      label: 'سعودي قديم',
      accountNumber: '3158129301',
      currency: 'ريال سعودي (قديم)',
    ),
  ];

  static String labelFor(PaymentMethod method) {
    switch (method) {
      case PaymentMethod.cash:
        return 'نقدي في الصالون (كاش)';
      case PaymentMethod.kuraimiYerNew:
        return 'كريمي — يمني جديد (3076043492)';
      case PaymentMethod.kuraimiYerOld:
        return 'كريمي — يمني قديم (3194584562)';
      case PaymentMethod.kuraimiSarNew:
        return 'كريمي — سعودي جديد (3218443337)';
      case PaymentMethod.kuraimiSarOld:
        return 'كريمي — سعودي قديم (3158129301)';
      case PaymentMethod.hasib:
        return 'نقطة حاسب — باسم / أنس العراقي';
    }
  }
}

const List<String> kTimeSlots = [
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

String todayDateKey([int offsetDays = 0]) {
  final d = DateTime.now().add(Duration(days: offsetDays));
  final y = d.year.toString();
  final m = d.month.toString().padLeft(2, '0');
  final day = d.day.toString().padLeft(2, '0');
  return '$y-$m-$day';
}

String formatYer(int amount) {
  final str = amount.toString();
  final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
  final formatted = str.replaceAllMapped(reg, (m) => '${m[1]},');
  return '$formatted ر.ي';
}

bool isValidYemeniPhone(String raw) {
  final cleaned = raw.replaceAll(RegExp(r'[\s\-()]'), '');
  return RegExp(r'^(7[01378]\d{7}|07[01378]\d{7}|(\+|00)?9677[01378]\d{7})$')
      .hasMatch(cleaned);
}

List<SalonService> buildInitialServices() => [
      SalonService(
        id: 'srv-classic-fade',
        name: 'قصة بارون الشبابية والتدرج (Skin Fade)',
        category: ServiceCategory.hair,
        description:
            'قصة عصرية تناسب ستايل الشباب مع تدرج دقيق وغسيل منشط وتصفيف مات.',
        durationMinutes: 40,
        priceYer: 2500,
      ),
      SalonService(
        id: 'srv-beard-ritual',
        name: 'تحديد ونحت اللحية بالمنشفة الساخنة',
        category: ServiceCategory.beard,
        description:
            'تحديد زوايا الذقن والعارضين بدقة مع كمادات بخار دافئة وترطيب بالزيوت.',
        durationMinutes: 25,
        priceYer: 1500,
      ),
      SalonService(
        id: 'srv-full-executive',
        name: 'باقة البارون الشبابية المتكاملة (شعر + لحية)',
        category: ServiceCategory.vip,
        description: 'قصة شبابية حديثة + تحديد اللحية + جلسة بخار للوجه.',
        durationMinutes: 60,
        priceYer: 3500,
      ),
      SalonService(
        id: 'srv-scissor-tailor',
        name: 'قص وتصفيف الشعر الطويل والكيرلي',
        category: ServiceCategory.hair,
        description: 'تشكيل الطبقات وتخفيف الكثافة بالمقص للحفاظ على الانسيابية.',
        durationMinutes: 40,
        priceYer: 2500,
      ),
      SalonService(
        id: 'srv-skin-detox',
        name: 'تنظيف البشرة بالبخار وقناع الفحم',
        category: ServiceCategory.beard,
        description: 'تنقية المسام وإزالة الشوائب بالبخار وقناع الفحم النشط.',
        durationMinutes: 35,
        priceYer: 3000,
      ),
      SalonService(
        id: 'srv-groom-royal',
        name: 'باقة العريس والمناسبات VIP',
        category: ServiceCategory.vip,
        description: 'تجهيز متكامل ليوم الزفاف أو التخرج مع عناية كاملة.',
        durationMinutes: 90,
        priceYer: 15000,
      ),
    ];

List<Barber> buildInitialBarbers() => [
      Barber(
        id: 'barb-haider',
        name: 'حيدر العطار',
        role: 'كبير الحلاقين والمؤسس',
        experienceYears: 12,
        specialty: 'القصات الشبابية الكلاسيكية ونحت اللحية',
        shiftLabel: '10:00 ص – 10:00 م',
      ),
      Barber(
        id: 'barb-mustafa',
        name: 'مصطفى الهاشمي',
        role: 'أخصائي التدرج والستايل الشبابي',
        experienceYears: 8,
        specialty: 'السكن فيد والقصات العصرية للشباب',
        shiftLabel: '12:00 ظ – 11:00 م',
      ),
      Barber(
        id: 'barb-amr',
        name: 'عمرو الشرعبي',
        role: 'أخصائي البشرة وتجهيز العرسان',
        experienceYears: 9,
        specialty: 'تنظيف البشرة بالبخار وباقات VIP',
        shiftLabel: '10:00 ص – 10:30 م',
      ),
    ];

List<Appointment> buildInitialAppointments() {
  final today = todayDateKey(0);
  final tomorrow = todayDateKey(1);

  return [
    Appointment(
      id: 'apt-101',
      bookingCode: 'BRN-4812',
      clientName: 'أحمد المخلافي',
      clientPhone: '775358109',
      barberId: 'barb-haider',
      serviceIds: ['srv-full-executive'],
      dateKey: today,
      timeSlot: '11:30',
      totalDurationMinutes: 60,
      totalPriceYer: 3500,
      status: AppointmentStatus.completed,
      paymentMethod: PaymentMethod.cash,
    ),
    Appointment(
      id: 'apt-102',
      bookingCode: 'BRN-4815',
      clientName: 'طارق الحذيفي',
      clientPhone: '771450221',
      barberId: 'barb-mustafa',
      serviceIds: ['srv-classic-fade', 'srv-beard-ritual'],
      dateKey: today,
      timeSlot: '14:00',
      totalDurationMinutes: 65,
      totalPriceYer: 4000,
      status: AppointmentStatus.inChair,
    ),
    Appointment(
      id: 'apt-103',
      bookingCode: 'BRN-4819',
      clientName: 'معتز الأصبحي',
      clientPhone: '734882190',
      barberId: 'barb-haider',
      serviceIds: ['srv-groom-royal'],
      dateKey: today,
      timeSlot: '17:00',
      totalDurationMinutes: 90,
      totalPriceYer: 15000,
      status: AppointmentStatus.confirmed,
      notes: 'تجهيز حفل تخرج الجامعة الوطنية',
    ),
    Appointment(
      id: 'apt-104',
      bookingCode: 'BRN-4824',
      clientName: 'بلال السامعي',
      clientPhone: '712311982',
      barberId: 'barb-amr',
      serviceIds: ['srv-skin-detox', 'srv-beard-ritual'],
      dateKey: today,
      timeSlot: '18:30',
      totalDurationMinutes: 60,
      totalPriceYer: 4500,
      status: AppointmentStatus.pending,
      isWalkIn: true,
    ),
    Appointment(
      id: 'apt-105',
      bookingCode: 'BRN-4830',
      clientName: 'عماد التعزي',
      clientPhone: '772661049',
      barberId: 'barb-mustafa',
      serviceIds: ['srv-classic-fade'],
      dateKey: tomorrow,
      timeSlot: '16:15',
      totalDurationMinutes: 40,
      totalPriceYer: 2500,
      status: AppointmentStatus.confirmed,
    ),
  ];
}
