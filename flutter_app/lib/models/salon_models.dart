enum ServiceCategory { hair, beard, vip }

enum AppointmentStatus { pending, confirmed, inChair, completed, cancelled }

enum PaymentMethod {
  cash,
  kuraimiYerNew,
  kuraimiYerOld,
  kuraimiSarNew,
  kuraimiSarOld,
  hasib,
}

class SalonService {
  SalonService({
    required this.id,
    required this.name,
    required this.category,
    required this.description,
    required this.durationMinutes,
    required this.priceYer,
    this.active = true,
  });

  final String id;
  final String name;
  final ServiceCategory category;
  final String description;
  int durationMinutes;
  int priceYer;
  bool active;
}

class Barber {
  Barber({
    required this.id,
    required this.name,
    required this.role,
    required this.experienceYears,
    required this.specialty,
    required this.shiftLabel,
    this.availableToday = true,
  });

  final String id;
  final String name;
  final String role;
  final int experienceYears;
  final String specialty;
  final String shiftLabel;
  bool availableToday;
}

class Appointment {
  Appointment({
    required this.id,
    required this.bookingCode,
    required this.clientName,
    required this.clientPhone,
    required this.barberId,
    required this.serviceIds,
    required this.dateKey,
    required this.timeSlot,
    required this.totalDurationMinutes,
    required this.totalPriceYer,
    required this.status,
    this.paymentMethod = PaymentMethod.cash,
    this.isWalkIn = false,
    this.notes,
  });

  final String id;
  final String bookingCode;
  final String clientName;
  final String clientPhone;
  final String barberId;
  final List<String> serviceIds;
  final String dateKey;
  final String timeSlot;
  final int totalDurationMinutes;
  final int totalPriceYer;
  AppointmentStatus status;
  PaymentMethod paymentMethod;
  final bool isWalkIn;
  final String? notes;
}

class KuraimiAccount {
  const KuraimiAccount({
    required this.method,
    required this.label,
    required this.accountNumber,
    required this.currency,
  });

  final PaymentMethod method;
  final String label;
  final String accountNumber;
  final String currency;
}
