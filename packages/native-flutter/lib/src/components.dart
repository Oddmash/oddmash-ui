import 'package:flutter/material.dart';

import 'theme.dart';

class OddmashButton extends StatelessWidget {
  const OddmashButton({
    super.key,
    required this.onPressed,
    required this.child,
  });

  final VoidCallback? onPressed;
  final Widget child;

  @override
  Widget build(BuildContext context) => FilledButton(
    onPressed: onPressed,
    style: OddmashTheme.buttonStyle(
      OddmashTheme.palette(Theme.of(context).brightness),
    ),
    child: child,
  );
}

class OddmashCard extends StatelessWidget {
  const OddmashCard({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final colors = OddmashTheme.palette(Theme.of(context).brightness);
    return Card.outlined(
      margin: EdgeInsets.zero,
      color: colors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(OddmashTheme.cornerRadius),
        side: BorderSide(color: colors.border),
      ),
      child: Padding(
        padding: const EdgeInsets.all(OddmashTheme.cardPadding),
        child: child,
      ),
    );
  }
}

class OddmashNavigation extends StatelessWidget {
  const OddmashNavigation({
    super.key,
    required this.destinations,
    required this.selectedIndex,
    required this.onDestinationSelected,
  });

  final List<NavigationDestination> destinations;
  final int selectedIndex;
  final ValueChanged<int> onDestinationSelected;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = OddmashTheme.palette(theme.brightness);
    return NavigationBarTheme(
      data: theme.navigationBarTheme.copyWith(
        backgroundColor: colors.surface,
        indicatorColor: colors.action,
        iconTheme: WidgetStateProperty.resolveWith(
          (states) => IconThemeData(
            color: states.contains(WidgetState.selected)
                ? colors.onAction
                : colors.muted,
          ),
        ),
        labelTextStyle: WidgetStatePropertyAll(
          theme.textTheme.labelMedium?.copyWith(color: colors.text),
        ),
      ),
      child: NavigationBar(
        destinations: destinations,
        selectedIndex: selectedIndex,
        onDestinationSelected: onDestinationSelected,
      ),
    );
  }
}
