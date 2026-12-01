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
}
