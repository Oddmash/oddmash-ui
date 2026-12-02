import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:oddmash_ui/oddmash_ui.dart';

void main() {
  testWidgets('button and controlled navigation work with the themed card', (
    tester,
  ) async {
    var presses = 0;
    var selected = 0;
    await tester.pumpWidget(
      MaterialApp(
        theme: OddmashTheme.dark,
        home: StatefulBuilder(
          builder: (context, setState) {
            return Scaffold(
              body: OddmashCard(
                child: OddmashButton(
                  onPressed: selected == 0 ? () => presses++ : null,
                  child: const Text('Save'),
                ),
              ),
              bottomNavigationBar: OddmashNavigation(
                destinations: const [
                  NavigationDestination(icon: Icon(Icons.home), label: 'Home'),
                  NavigationDestination(
                    icon: Icon(Icons.person),
                    label: 'Profile',
                  ),
                ],
                selectedIndex: selected,
                onDestinationSelected: (index) =>
                    setState(() => selected = index),
              ),
            );
          },
        ),
      ),
    );

    await tester.tap(find.text('Save'));
    expect(presses, 1);
    expect(
      tester.getSize(find.byType(FilledButton)).height,
      greaterThanOrEqualTo(48),
    );
    await tester.tap(find.text('Profile'));
    await tester.pumpAndSettle();
    expect(
      tester.widget<NavigationBar>(find.byType(NavigationBar)).selectedIndex,
      1,
    );
    expect(
      tester.widget<FilledButton>(find.byType(FilledButton)).onPressed,
      isNull,
    );
    await tester.tap(find.text('Save'));
    expect(presses, 1);
  });

  testWidgets('form controls keep app-owned values and disable native input', (
    tester,
  ) async {
    final controller = TextEditingController();
    addTearDown(controller.dispose);
    var changed = '';
    var checked = false;
    var toggles = 0;
    await tester.pumpWidget(
      MaterialApp(
        theme: OddmashTheme.light,
        home: Scaffold(
          body: StatefulBuilder(
            builder: (context, setState) => Column(
              children: [
                const Text('Nearby standalone text'),
                OddmashTextField(
                  label: 'Project name',
                  controller: controller,
                  placeholder: 'Your next idea',
                  onChanged: (value) => changed = value,
                  enabled: !checked,
                ),
                OddmashSwitch(
                  label: 'Pause updates',
                  value: checked,
                  onChanged: checked
                      ? null
                      : (value) => setState(() {
                            checked = value;
                            toggles++;
                          }),
                ),
              ],
            ),
          ),
        ),
      ),
    );

    final field = find.byType(TextField);
    expect(tester.getSemantics(field).label, 'Project name');
    await tester.enterText(field, 'Orbit');
    await tester.pumpAndSettle();
    expect(controller.text, 'Orbit');
    expect(changed, 'Orbit');
    expect(find.text('Project name'), findsOneWidget);
    await tester.tap(find.text('Pause updates'));
    await tester.pumpAndSettle();
    final toggle = find.byType(SwitchListTile);
    expect(tester.widget<SwitchListTile>(toggle).value, isTrue);
    expect(tester.widget<SwitchListTile>(toggle).onChanged, isNull);
    expect(tester.widget<TextField>(field).enabled, isFalse);
    await tester.tap(find.text('Pause updates'));
    expect(toggles, 1);
    expect(controller.text, 'Orbit');
  });
}
