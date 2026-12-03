import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../data/salon_data.dart';
import '../models/salon_models.dart';

class BookingScreen extends StatefulWidget {
  const BookingScreen({
    super.key,
    required this.services,
    required this.barbers,
    required this.appointments,
    required this.onCreateAppointment,
    required this.onCancelAppointment,
  });

  final List<SalonService> services;
  final List<Barber> barbers;
  final List<Appointment> appointments;
  final Appointment Function({
    required String clientName,
    required String clientPhone,
    required String barberId,
    required List<String> serviceIds,
    required String dateKey,
    required String timeSlot,
    required int totalDurationMinutes,
    required int totalPriceYer,
    required PaymentMethod paymentMethod,
    String? notes,
  }) onCreateAppointment;
  final void Function(String appointmentId) onCancelAppointment;

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  final Set<String> _selectedServiceIds = {};
  late String _selectedBarberId;
  String _selectedDateKey = todayDateKey(0);
  String? _selectedSlot;
  PaymentMethod _paymentMethod = PaymentMethod.cash;

  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  final _lookupCtrl = TextEditingController();
  String _lookupQuery = '';
  String? _errorMsg;
  Appointment? _confirmed;

  @override
  void initState() {
    super.initState();
    final activeServices = widget.services.where((s) => s.active).toList();
    if (activeServices.isNotEmpty) {
      _selectedServiceIds.add(activeServices.first.id);
    }
    _selectedBarberId = widget.barbers
        .firstWhere(
          (b) => b.availableToday,
          orElse: () => widget.barbers.first,
        )
        .id;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _notesCtrl.dispose();
    _lookupCtrl.dispose();
    super.dispose();
  }

  Set<String> _occupiedSlots() {
    return widget.appointments
        .where(
          (a) =>
              a.barberId == _selectedBarberId &&
              a.dateKey == _selectedDateKey &&
              a.status != AppointmentStatus.cancelled,
        )
        .map((a) => a.timeSlot)
        .toSet();
  }

  void _copyText(String value, String label) {
    Clipboard.setData(ClipboardData(text: value));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('تم نسخ $label: $value'),
        backgroundColor: const Color(0xFF1A1A1F),
      ),
    );
  }

  void _submitBooking() {
    setState(() => _errorMsg = null);
    final activeServices = widget.services
        .where((s) => s.active && _selectedServiceIds.contains(s.id))
        .toList();

    if (activeServices.isEmpty) {
      setState(() => _errorMsg = 'يرجى اختيار خدمة واحدة على الأقل.');
      return;
    }
    final barber = widget.barbers.firstWhere((b) => b.id == _selectedBarberId);
    if (_selectedDateKey == todayDateKey(0) && !barber.availableToday) {
      setState(() => _errorMsg = 'الحلاق المختار في إجازة اليوم.');
      return;
    }
    if (_selectedSlot == null) {
      setState(() => _errorMsg = 'يرجى اختيار الوقت المناسب.');
      return;
    }
    if (_occupiedSlots().contains(_selectedSlot)) {
      setState(() => _errorMsg = 'هذا الوقت محجوز مسبقاً، يرجى اختيار وقت آخر.');
      return;
    }
    if (_nameCtrl.text.trim().length < 2) {
      setState(() => _errorMsg = 'يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!isValidYemeniPhone(_phoneCtrl.text.trim())) {
      setState(
        () => _errorMsg = 'يرجى إدخال رقم هاتف يمني صحيح (مثال: 775358109).',
      );
      return;
    }

    final totalYer = activeServices.fold<int>(0, (sum, s) => sum + s.priceYer);
    final totalMin =
        activeServices.fold<int>(0, (sum, s) => sum + s.durationMinutes);

    final created = widget.onCreateAppointment(
      clientName: _nameCtrl.text.trim(),
      clientPhone: _phoneCtrl.text.trim(),
      barberId: _selectedBarberId,
      serviceIds: activeServices.map((s) => s.id).toList(),
      dateKey: _selectedDateKey,
      timeSlot: _selectedSlot!,
      totalDurationMinutes: totalMin,
      totalPriceYer: totalYer,
      paymentMethod: _paymentMethod,
      notes: _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
    );

    setState(() {
      _confirmed = created;
      _selectedSlot = null;
      _nameCtrl.clear();
      _phoneCtrl.clear();
      _notesCtrl.clear();
    });
  }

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
    final activeServices = widget.services.where((s) => s.active).toList();
    final selectedServices = activeServices
        .where((s) => _selectedServiceIds.contains(s.id))
        .toList();
    final totalYer = selectedServices.fold<int>(0, (sum, s) => sum + s.priceYer);
    final totalMin =
        selectedServices.fold<int>(0, (sum, s) => sum + s.durationMinutes);
    final occupied = _occupiedSlots();

    final lookupMatches = _lookupQuery.trim().isEmpty
        ? <Appointment>[]
        : widget.appointments.where((apt) {
            final q = _lookupQuery.trim().toLowerCase();
            return apt.bookingCode.toLowerCase().contains(q) ||
                apt.clientPhone.contains(q) ||
                apt.clientName.toLowerCase().contains(q);
          }).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Hero Brand Header
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: gold.withOpacity(0.35)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: Image.asset(
                      'assets/logo.jpg',
                      width: 60,
                      height: 60,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(width: 14),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          SalonContact.address,
                          style: TextStyle(
                            color: gold,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        SizedBox(height: 4),
                        Text(
                          SalonContact.slogan,
                          style: TextStyle(
                            color: Color(0xFFF5F2EB),
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            height: 1.3,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  ActionChip(
                    avatar: const Icon(Icons.phone, size: 16, color: gold),
                    label: const Text(SalonContact.phone),
                    onPressed: () =>
                        _copyText(SalonContact.phone, 'رقم الواتساب'),
                  ),
                  ActionChip(
                    avatar:
                        const Icon(Icons.email_outlined, size: 16, color: gold),
                    label: const Text(SalonContact.email),
                    onPressed: () =>
                        _copyText(SalonContact.email, 'البريد الإلكتروني'),
                  ),
                  ActionChip(
                    avatar: const Icon(Icons.camera_alt_outlined,
                        size: 16, color: gold),
                    label: const Text('إنستغرام ${SalonContact.instagramHandle}'),
                    onPressed: () =>
                        _copyText(SalonContact.instagramUrl, 'رابط إنستغرام'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),

        if (_confirmed != null)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: surface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: gold),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'تم تأكيد الحجز بنجاح',
                  style: TextStyle(
                    color: gold,
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 8),
                Text('رمز الحجز: ${_confirmed!.bookingCode}'),
                Text('العميل: ${_confirmed!.clientName}'),
                Text(
                  'التاريخ والوقت: ${_confirmed!.dateKey} — ${_confirmed!.timeSlot}',
                ),
                Text('الإجمالي: ${formatYer(_confirmed!.totalPriceYer)}'),
                Text(
                  'الدفع: ${ApprovedPayments.labelFor(_confirmed!.paymentMethod)}',
                ),
                const SizedBox(height: 14),
                ElevatedButton(
                  onPressed: () => setState(() => _confirmed = null),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: gold,
                    foregroundColor: const Color(0xFF0B0B0C),
                  ),
                  child: const Text('حجز موعد جديد'),
                ),
              ],
            ),
          )
        else ...[
          const Text(
            '1. اختر الخدمات',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          ...activeServices.map((srv) {
            final selected = _selectedServiceIds.contains(srv.id);
            return Card(
              color: selected ? gold.withOpacity(0.12) : surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
                side: BorderSide(color: selected ? gold : Colors.white12),
              ),
              child: CheckboxListTile(
                value: selected,
                activeColor: gold,
                checkColor: const Color(0xFF0B0B0C),
                title: Text(
                  srv.name,
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                subtitle: Text('${srv.durationMinutes} دقيقة · ${srv.description}'),
                secondary: Text(
                  formatYer(srv.priceYer),
                  style: const TextStyle(color: gold, fontWeight: FontWeight.bold),
                ),
                onChanged: (_) {
                  setState(() {
                    if (selected && _selectedServiceIds.length > 1) {
                      _selectedServiceIds.remove(srv.id);
                    } else {
                      _selectedServiceIds.add(srv.id);
                    }
                  });
                },
              ),
            );
          }),
          const SizedBox(height: 16),

          const Text(
            '2. اختر الحلاق',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: widget.barbers.map((barber) {
              final selected = _selectedBarberId == barber.id;
              return ChoiceChip(
                selected: selected,
                selectedColor: gold,
                labelStyle: TextStyle(
                  color: selected ? const Color(0xFF0B0B0C) : Colors.white,
                  fontWeight: FontWeight.bold,
                ),
                label: Text(
                  '${barber.name}${barber.availableToday ? '' : ' (إجازة)'}',
                ),
                onSelected: (_) => setState(() {
                  _selectedBarberId = barber.id;
                  _selectedSlot = null;
                }),
              );
            }).toList(),
          ),
          const SizedBox(height: 16),

          const Text(
            '3. اختر التاريخ والوقت',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 44,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: 7,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (_, idx) {
                final key = todayDateKey(idx);
                final selected = _selectedDateKey == key;
                final label =
                    idx == 0 ? 'اليوم ($key)' : idx == 1 ? 'غداً ($key)' : key;
                return ChoiceChip(
                  selected: selected,
                  selectedColor: gold,
                  labelStyle: TextStyle(
                    color: selected ? const Color(0xFF0B0B0C) : Colors.white,
                  ),
                  label: Text(label),
                  onSelected: (_) => setState(() {
                    _selectedDateKey = key;
                    _selectedSlot = null;
                  }),
                );
              },
            ),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: kTimeSlots.map((slot) {
              final isBusy = occupied.contains(slot);
              final selected = _selectedSlot == slot;
              return ChoiceChip(
                selected: selected,
                selectedColor: gold,
                labelStyle: TextStyle(
                  color: isBusy
                      ? Colors.white24
                      : selected
                          ? const Color(0xFF0B0B0C)
                          : Colors.white,
                  decoration: isBusy ? TextDecoration.lineThrough : null,
                ),
                label: Text(slot),
                onSelected:
                    isBusy ? null : (_) => setState(() => _selectedSlot = slot),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),

          const Text(
            '4. بيانات العميل ووسيلة الدفع',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _nameCtrl,
            decoration: const InputDecoration(
              labelText: 'الاسم الكامل',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _phoneCtrl,
            keyboardType: TextInputType.phone,
            decoration: const InputDecoration(
              labelText: 'رقم الهاتف أو الواتساب (مثال: 775358109)',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 10),
          DropdownButtonFormField<PaymentMethod>(
            value: _paymentMethod,
            decoration: const InputDecoration(
              labelText: 'وسيلة الدفع',
              border: OutlineInputBorder(),
            ),
            items: PaymentMethod.values
                .map(
                  (m) => DropdownMenuItem(
                    value: m,
                    child: Text(ApprovedPayments.labelFor(m)),
                  ),
                )
                .toList(),
            onChanged: (v) {
              if (v != null) setState(() => _paymentMethod = v);
            },
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _notesCtrl,
            decoration: const InputDecoration(
              labelText: 'ملاحظات إضافية (اختياري)',
              border: OutlineInputBorder(),
            ),
          ),
          if (_errorMsg != null) ...[
            const SizedBox(height: 10),
            Text(
              _errorMsg!,
              style: const TextStyle(color: Colors.redAccent, fontSize: 13),
            ),
          ],
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: _submitBooking,
              style: ElevatedButton.styleFrom(
                backgroundColor: gold,
                foregroundColor: const Color(0xFF0B0B0C),
                textStyle:
                    const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
              ),
              child: Text(
                'تأكيد الحجز · ${formatYer(totalYer)} ($totalMin دقيقة)',
              ),
            ),
          ),
        ],

        const SizedBox(height: 24),
        // Approved Payment Accounts Card
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'وسائل الدفع المعتمدة',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: gold,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'حسابات بنك الكريمي باسم: ${ApprovedPayments.beneficiaryName}',
              ),
              const SizedBox(height: 10),
              ...ApprovedPayments.kuraimiAccounts.map(
                (acc) => ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text('${acc.label} (${acc.currency})'),
                  subtitle: Text(
                    acc.accountNumber,
                    style: const TextStyle(
                      color: gold,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  trailing: OutlinedButton(
                    onPressed: () => _copyText(acc.accountNumber, acc.label),
                    child: const Text('نسخ'),
                  ),
                ),
              ),
              const Divider(color: Colors.white12),
              const ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text('نقطة حاسب'),
                subtitle: Text(
                  'باسم / ${ApprovedPayments.hasibAccountName}',
                  style: TextStyle(color: gold, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 20),
        // Track / Cancel Booking Card
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'متابعة حالة الحجز أو إلغاؤه',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _lookupCtrl,
                onChanged: (v) => setState(() => _lookupQuery = v),
                decoration: const InputDecoration(
                  prefixIcon: Icon(Icons.search),
                  labelText: 'ابحث برمز الحجز (BRN-...) أو رقم الهاتف',
                  border: OutlineInputBorder(),
                ),
              ),
              if (lookupMatches.isNotEmpty) ...[
                const SizedBox(height: 12),
                ...lookupMatches.map((apt) {
                  final barberName =
                      widget.barbers.firstWhere((b) => b.id == apt.barberId).name;
                  return ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text('${apt.bookingCode} · ${apt.clientName}'),
                    subtitle: Text(
                      '${apt.dateKey} ${apt.timeSlot} · $barberName · ${_statusLabel(apt.status)}',
                    ),
                    trailing: (apt.status == AppointmentStatus.pending ||
                            apt.status == AppointmentStatus.confirmed)
                        ? TextButton(
                            onPressed: () => widget.onCancelAppointment(apt.id),
                            child: const Text(
                              'إلغاء',
                              style: TextStyle(color: Colors.redAccent),
                            ),
                          )
                        : null,
                  );
                }),
              ],
            ],
          ),
        ),
      ],
    );
  }
}
