import 'package:flutter_test/flutter_test.dart';
import 'package:baron_iraqi_taiz/main.dart';

void main() {
  testWidgets('BaronIraqiApp renders booking home screen', (tester) async {
    await tester.pumpWidget(const BaronIraqiApp());
    expect(find.text('بارون عراقي'), findsOneWidget);
  });
}
