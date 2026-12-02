import 'package:flutter/material.dart';
import '../data/salon_data.dart';
import '../models/salon_models.dart';

class ManagementScreen extends StatelessWidget {
  const ManagementScreen({
    super.key,
    required this.appointments,
    required this.barbers,
    required this.services,
    required this.onUpdateStatus,
    required this.onToggleBarber,
  });

  final List<Appointment> appointments;
  final List<Barber> barbers;
  final List<SalonService> services;
  final void Function(String id, AppointmentStatus status) onUpdateStatus;
  final void Function(String barberId) onToggleBarber;

  String _statusLabel(AppointmentStatus status) {
    switch (status) {
      case AppointmentStatus.pending:
        return 'قيد الانتظار';
      case AppointmentStatus.confirmed:
        return 'مؤكد';
      case AppointmentStatus.inChair:
        return 'في الكرسي';
      case AppointmentStatus.completed:
        return 'مكتمل';
      case AppointmentStatus.cancelled:
        return 'ملغي';
    }
  }

  @override
  Widget build(BuildContext context) {
    const gold = Color(0xFFD4AF37);
    const surface = Color(0xFF141417);
    final completedRevenue = appointments
        .where((a) => a.status == AppointmentStatus.completed)
        .fold<int>(0, (sum, a) => sum + a.totalPriceYer);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('إجمالي المواعيد', style: TextStyle(fontSize: 12, color: Colors.white60)),
                    const SizedBox(height: 4),
                    Text(
                      '${appointments.length}',
                      style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('الإيراد المحصل', style: TextStyle(fontSize: 12, color: Colors.white60)),
                    const SizedBox(height: 4),
                    Text(
                      formatYer(completedRevenue),
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: gold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        const Text(
          'جدول المواعيد',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 10),
        ...appointments.map((apt) {
          final barberName =
              barbers.firstWhere((b) => b.id == apt.barberId).name;
          return Card(
            color: surface,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
              side: const BorderSide(color: Colors.white12),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${apt.bookingCode} · ${apt.clientName}',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      Text(
                        _statusLabel(apt.status),
                        style: const TextStyle(color: gold, fontSize: 12),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    '${apt.dateKey} الساعة ${apt.timeSlot} · مع $barberName · ${formatYer(apt.totalPriceYer)}',
                    style: const TextStyle(fontSize: 12, color: Colors.white70),
                  ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    children: [
                      if (apt.status == AppointmentStatus.pending)
                        OutlinedButton(
                          onPressed: () =>
                              onUpdateStatus(apt.id, AppointmentStatus.confirmed),
                          child: const Text('تأكيد'),
                        ),
                      if (apt.status == AppointmentStatus.confirmed)
                        OutlinedButton(
                          onPressed: () =>
                              onUpdateStatus(apt.id, AppointmentStatus.inChair),
                          child: const Text('في الكرسي'),
                        ),
                      if (apt.status == AppointmentStatus.inChair ||
                          apt.status == AppointmentStatus.confirmed)
                        ElevatedButton(
                          onPressed: () =>
                              onUpdateStatus(apt.id, AppointmentStatus.completed),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: gold,
                            foregroundColor: const Color(0xFF0B0B0C),
                          ),
                          child: const Text('إكمال'),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          );
        }),
        const SizedBox(height: 20),
        const Text(
          'حالة الحلاقين اليوم',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 10),
        ...barbers.map(
          (barber) => SwitchListTile(
            title: Text(barber.name),
            subtitle: Text('${barber.role} · ${barber.shiftLabel}'),
            activeColor: gold,
            value: barber.availableToday,
            onChanged: (_) => onToggleBarber(barber.id),
          ),
        ),
      ],
    );
  }
}
