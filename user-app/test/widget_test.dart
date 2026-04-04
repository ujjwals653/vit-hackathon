import 'package:flutter_test/flutter_test.dart';
import 'package:user_app/main.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const EmergencyFinderApp());
    expect(find.byType(EmergencyFinderApp), findsOneWidget);
  });
}
