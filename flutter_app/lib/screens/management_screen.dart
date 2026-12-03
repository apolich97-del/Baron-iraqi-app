import 'package:flutter/material.dart';
import '../data/salon_data.dart';
import '../models/salon_models.dart';

class ManagementScreen extends StatefulWidget {
  const ManagementScreen({
    super.key,
    required this.appointments,
    required this.barbers,
    required this.services,
    required this.onUpdateStatus,
    required this.onAddWalkIn,
    required this.onToggleBarber,
    required this.onToggleService,
    required this.onUpdateServicePrice,
  });

  final List<Appointment> appointments;
  final List<Barber> barbers;
  final List<SalonService> services;
  final void Function(String id, AppointmentStatus status,
      [PaymentMethod? method]) onUpdateStatus;
  final void Function({
    required String clientName,
    required String clientPhone,
    required String barberId,
    required String serviceId,
    required String dateKey,
    required String timeSlot,
  }) onAddWalkIn;
  final void Function(String barberId) onToggleBarber;
  final void Function(String serviceId) onToggleService;
  final void Function(String serviceId, int newPriceYer) onUpdateServicePrice;

  @override
  State<ManagementScreen> createState() => _ManagementScreenState();
}

class _ManagementScreenState extends State<ManagementScreen> {
  int _sectionIndex = 0;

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

  Future<void> _showWalkInDialog() async {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    String selectedBarber = widget.barbers.first.id;
    String selectedService =
        widget.services.firstWhere((s) => s.active).id;
    String selectedSlot = kTimeSlots[4];

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          backgroundColor: const Color(0xFF141417),
          title: const Text('إضافة حجز حضوري'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'اسم العميل'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration:
                      const InputDecoration(labelText: 'رقم الهاتف (اختياري)'),
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: selectedBarber,
                  decoration: const InputDecoration(labelText: 'الحلاق'),
                  items: widget.barbers
                      .map((b) => DropdownMenuItem(value: b.id, child: Text(b.name)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => selectedBarber = v);
                  },
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: selectedService,
                  decoration: const InputDecoration(labelText: 'الخدمة'),
                  items: widget.services
                      .where((s) => s.active)
                      .map((s) => DropdownMenuItem(
                            value: s.id,
                            child: Text('${s.name} (${formatYer(s.priceYer)})'),
                          ))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => selectedService = v);
                  },
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  value: selectedSlot,
                  decoration: const InputDecoration(labelText: 'الساعة'),
                  items: kTimeSlots
                      .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => selectedSlot = v);
                  },
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('إلغاء'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFD4AF37),
                foregroundColor: const Color(0xFF0B0B0C),
              ),
              onPressed: () {
                if (nameCtrl.text.trim().isEmpty) return;
                widget.onAddWalkIn(
                  clientName: nameCtrl.text.trim(),
                  clientPhone: phoneCtrl.text.trim().isEmpty
                      ? 'حضوري'
                      : phoneCtrl.text.trim(),
                  barberId: selectedBarber,
                  serviceId: selectedService,
                  dateKey: todayDateKey(0),
                  timeSlot: selectedSlot,
                );
                Navigator.of(ctx).pop();
              },
              child: const Text('حفظ'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showCheckoutDialog(Appointment apt) async {
    PaymentMethod selected = apt.paymentMethod;
    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          backgroundColor: const Color(0xFF141417),
          title: const Text('تأكيد الدفع وإكمال الجلسة'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: PaymentMethod.values
                .map(
                  (m) => RadioListTile<PaymentMethod>(
                    value: m,
                    groupValue: selected,
                    activeColor: const Color(0xFFD4AF37),
                    title: Text(
                      ApprovedPayments.labelFor(m),
                      style: const TextStyle(fontSize: 13),
                    ),
                    onChanged: (v) {
                      if (v != null) setModalState(() => selected = v);
                    },
                  ),
                )
                .toList(),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('إلغاء'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFD4AF37),
                foregroundColor: const Color(0xFF0B0B0C),
              ),
              onPressed: () {
                widget.onUpdateStatus(
                  apt.id,
                  AppointmentStatus.completed,
                  selected,
                );
                Navigator.of(ctx).pop();
              },
              child: const Text('تأكيد الفاتورة'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _showEditPriceDialog(SalonService srv) async {
    final priceCtrl = TextEditingController(text: srv.priceYer.toString());
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF141417),
        title: Text('تعديل سعر: ${srv.name}'),
        content: TextField(
          controller: priceCtrl,
          keyboardType: TextInputType.number,
          decoration: const InputDecoration(labelText: 'السعر بالريال اليمني'),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('إلغاء'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFD4AF37),
              foregroundColor: const Color(0xFF0B0B0C),
            ),
            onPressed: () {
              final val = int.tryParse(priceCtrl.text.trim());
              if (val != null && val >= 500) {
                widget.onUpdateServicePrice(srv.id, val);
              }
              Navigator.of(ctx).pop();
            },
            child: const Text('حفظ'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    const gold = Color(0xFFD4AF37);
    const surface = Color(0xFF141417);

    final completedApts = widget.appointments
        .where((a) => a.status == AppointmentStatus.completed)
        .toList();
    final completedRevenue =
        completedApts.fold<int>(0, (sum, a) => sum + a.totalPriceYer);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // KPI Row
        Row(
          children: [
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'إجمالي المواعيد',
                      style: TextStyle(fontSize: 12, color: Colors.white60),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${widget.appointments.length}',
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'الإيراد المحصل',
                      style: TextStyle(fontSize: 12, color: Colors.white60),
                    ),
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
        const SizedBox(height: 14),

        // Management Section Tabs
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ChoiceChip(
              selected: _sectionIndex == 0,
              selectedColor: gold,
              labelStyle: TextStyle(
                color: _sectionIndex == 0 ? const Color(0xFF0B0B0C) : Colors.white,
                fontWeight: FontWeight.bold,
              ),
              label: const Text('المواعيد'),
              onSelected: (_) => setState(() => _sectionIndex = 0),
            ),
            ChoiceChip(
              selected: _sectionIndex == 1,
              selectedColor: gold,
              labelStyle: TextStyle(
                color: _sectionIndex == 1 ? const Color(0xFF0B0B0C) : Colors.white,
                fontWeight: FontWeight.bold,
              ),
              label: const Text('الخدمات والأسعار'),
              onSelected: (_) => setState(() => _sectionIndex = 1),
            ),
            ChoiceChip(
              selected: _sectionIndex == 2,
              selectedColor: gold,
              labelStyle: TextStyle(
                color: _sectionIndex == 2 ? const Color(0xFF0B0B0C) : Colors.white,
                fontWeight: FontWeight.bold,
              ),
              label: const Text('الحلاقون'),
              onSelected: (_) => setState(() => _sectionIndex = 2),
            ),
          ],
        ),
        const SizedBox(height: 16),

        if (_sectionIndex == 0) ...[
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'جدول المواعيد',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              ElevatedButton.icon(
                onPressed: _showWalkInDialog,
                style: ElevatedButton.styleFrom(
                  backgroundColor: gold,
                  foregroundColor: const Color(0xFF0B0B0C),
                ),
                icon: const Icon(Icons.add, size: 18),
                label: const Text('حجز حضوري'),
              ),
            ],
          ),
          const SizedBox(height: 10),
          ...widget.appointments.map((apt) {
            final barberName =
                widget.barbers.firstWhere((b) => b.id == apt.barberId).name;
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
                            onPressed: () => widget.onUpdateStatus(
                              apt.id,
                              AppointmentStatus.confirmed,
                            ),
                            child: const Text('تأكيد'),
                          ),
                        if (apt.status == AppointmentStatus.confirmed)
                          OutlinedButton(
                            onPressed: () => widget.onUpdateStatus(
                              apt.id,
                              AppointmentStatus.inChair,
                            ),
                            child: const Text('في الكرسي'),
                          ),
                        if (apt.status == AppointmentStatus.inChair ||
                            apt.status == AppointmentStatus.confirmed)
                          ElevatedButton(
                            onPressed: () => _showCheckoutDialog(apt),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: gold,
                              foregroundColor: const Color(0xFF0B0B0C),
                            ),
                            child: const Text('إكمال ودفع'),
                          ),
                        if (apt.status == AppointmentStatus.pending ||
                            apt.status == AppointmentStatus.confirmed)
                          TextButton(
                            onPressed: () => widget.onUpdateStatus(
                              apt.id,
                              AppointmentStatus.cancelled,
                            ),
                            child: const Text(
                              'إلغاء',
                              style: TextStyle(color: Colors.redAccent),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            );
          }),
        ] else if (_sectionIndex == 1) ...[
          const Text(
            'إدارة الخدمات والأسعار',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          ...widget.services.map(
            (srv) => Card(
              color: surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
                side: const BorderSide(color: Colors.white12),
              ),
              child: ListTile(
                title: Text(srv.name),
                subtitle: Text('${formatYer(srv.priceYer)} · ${srv.durationMinutes} دقيقة'),
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    IconButton(
                      icon: const Icon(Icons.edit, color: gold),
                      onPressed: () => _showEditPriceDialog(srv),
                    ),
                    Switch(
                      value: srv.active,
                      activeColor: gold,
                      onChanged: (_) => widget.onToggleService(srv.id),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ] else ...[
          const Text(
            'حالة الحلاقين اليوم',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          ...widget.barbers.map(
            (barber) => Card(
              color: surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
                side: const BorderSide(color: Colors.white12),
              ),
              child: SwitchListTile(
                title: Text(barber.name),
                subtitle: Text('${barber.role} · ${barber.shiftLabel}'),
                activeColor: gold,
                value: barber.availableToday,
                onChanged: (_) => widget.onToggleBarber(barber.id),
              ),
            ),
          ),
        ],
      ],
    );
  }
}
