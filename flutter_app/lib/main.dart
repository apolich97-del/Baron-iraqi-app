import 'dart:math';
import 'package:flutter/material.dart';
import 'data/salon_data.dart';
import 'models/salon_models.dart';
import 'screens/booking_screen.dart';
import 'screens/management_screen.dart';

void main() {
  runApp(const BaronIraqiApp());
}

class BaronIraqiApp extends StatelessWidget {
  const BaronIraqiApp({super.key});

  @override
  Widget build(BuildContext context) {
    const obsidian = Color(0xFF0B0B0C);
    const gold = Color(0xFFD4AF37);

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'بارون عراقي — تعز',
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: obsidian,
        colorScheme: const ColorScheme.dark(
          primary: gold,
          secondary: gold,
          surface: Color(0xFF141417),
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: obsidian,
          foregroundColor: Color(0xFFF5F2EB),
          elevation: 0,
        ),
      ),
      home: const Directionality(
        textDirection: TextDirection.rtl,
        child: BaronHomeShell(),
      ),
    );
  }
}

class BaronHomeShell extends StatefulWidget {
  const BaronHomeShell({super.key});

  @override
  State<BaronHomeShell> createState() => _BaronHomeShellState();
}

class _BaronHomeShellState extends State<BaronHomeShell> {
  int _tabIndex = 0;
  late final List<SalonService> _services = buildInitialServices();
  late final List<Barber> _barbers = buildInitialBarbers();
  late final List<Appointment> _appointments = buildInitialAppointments();

  Appointment _createAppointment({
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
  }) {
    final code = 'BRN-${1000 + Random().nextInt(9000)}';
    final created = Appointment(
      id: 'apt-${DateTime.now().millisecondsSinceEpoch}',
      bookingCode: code,
      clientName: clientName,
      clientPhone: clientPhone,
      barberId: barberId,
      serviceIds: serviceIds,
      dateKey: dateKey,
      timeSlot: timeSlot,
      totalDurationMinutes: totalDurationMinutes,
      totalPriceYer: totalPriceYer,
      status: AppointmentStatus.confirmed,
      paymentMethod: paymentMethod,
      notes: notes,
    );
    setState(() {
      _appointments.insert(0, created);
    });
    return created;
  }

  void _addWalkIn({
    required String clientName,
    required String clientPhone,
    required String barberId,
    required String serviceId,
    required String dateKey,
    required String timeSlot,
  }) {
    final srv = _services.firstWhere((s) => s.id == serviceId);
    final code = 'BRN-${1000 + Random().nextInt(9000)}';
    final created = Appointment(
      id: 'apt-${DateTime.now().millisecondsSinceEpoch}',
      bookingCode: code,
      clientName: clientName,
      clientPhone: clientPhone,
      barberId: barberId,
      serviceIds: [srv.id],
      dateKey: dateKey,
      timeSlot: timeSlot,
      totalDurationMinutes: srv.durationMinutes,
      totalPriceYer: srv.priceYer,
      status: AppointmentStatus.confirmed,
      isWalkIn: true,
    );
    setState(() {
      _appointments.insert(0, created);
    });
  }

  void _updateStatus(String id, AppointmentStatus status,
      [PaymentMethod? method]) {
    setState(() {
      final apt = _appointments.firstWhere((a) => a.id == id);
      apt.status = status;
      if (method != null) {
        apt.paymentMethod = method;
      }
    });
  }

  void _cancelAppointment(String id) {
    _updateStatus(id, AppointmentStatus.cancelled);
  }

  void _toggleBarber(String barberId) {
    setState(() {
      final barber = _barbers.firstWhere((b) => b.id == barberId);
      barber.availableToday = !barber.availableToday;
    });
  }

  void _toggleService(String serviceId) {
    setState(() {
      final srv = _services.firstWhere((s) => s.id == serviceId);
      srv.active = !srv.active;
    });
  }

  void _updateServicePrice(String serviceId, int newPriceYer) {
    setState(() {
      final srv = _services.firstWhere((s) => s.id == serviceId);
      srv.priceYer = newPriceYer;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: Image.asset(
                'assets/logo.jpg',
                width: 30,
                height: 30,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(width: 10),
            const Text(
              SalonContact.brandName,
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
          ],
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: Colors.white12),
        ),
      ),
      body: _tabIndex == 0
          ? BookingScreen(
              services: _services,
              barbers: _barbers,
              appointments: _appointments,
              onCreateAppointment: _createAppointment,
              onCancelAppointment: _cancelAppointment,
            )
          : ManagementScreen(
              appointments: _appointments,
              barbers: _barbers,
              services: _services,
              onUpdateStatus: _updateStatus,
              onAddWalkIn: _addWalkIn,
              onToggleBarber: _toggleBarber,
              onToggleService: _toggleService,
              onUpdateServicePrice: _updateServicePrice,
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        backgroundColor: const Color(0xFF141417),
        indicatorColor: const Color(0xFFD4AF37).withOpacity(0.2),
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.calendar_today_outlined),
            selectedIcon: Icon(Icons.calendar_today, color: Color(0xFFD4AF37)),
            label: 'حجز موعد',
          ),
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard, color: Color(0xFFD4AF37)),
            label: 'إدارة الصالون',
          ),
        ],
      ),
    );
  }
}
