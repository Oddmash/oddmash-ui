import 'dart:math' as math;

import 'package:flutter/material.dart';

part 'generated_tokens.dart';

@immutable
class OddmashPalette {
  const OddmashPalette({
    required this.background,
    required this.surface,
    required this.text,
    required this.muted,
    required this.border,
    required this.action,
    required this.onAction,
  });

  final Color background;
  final Color surface;
  final Color text;
  final Color muted;
  final Color border;
  final Color action;
  final Color onAction;
}

abstract final class OddmashTheme {
  static final light = _theme(Brightness.light);
  static final dark = _theme(Brightness.dark);
  static const spacing = _spacing;
  static const cardPadding = _cardPadding;
  static const cornerRadius = _cornerRadius;

  static OddmashPalette palette(Brightness brightness) =>
      brightness == Brightness.dark ? _dark : _light;

  static ThemeData _theme(Brightness brightness) {
    final colors = palette(brightness);
    return ThemeData(
      colorScheme:
          ColorScheme.fromSeed(
            seedColor: colors.action,
            brightness: brightness,
          ).copyWith(
            primary: colors.action,
            onPrimary: colors.onAction,
            surface: colors.surface,
            onSurface: colors.text,
            onSurfaceVariant: colors.muted,
            outline: colors.border,
          ),
      scaffoldBackgroundColor: colors.background,
    );
  }

  static ButtonStyle buttonStyle(OddmashPalette colors) =>
      FilledButton.styleFrom(
        backgroundColor: colors.action,
        foregroundColor: colors.onAction,
        minimumSize: Size.square(
          math.max(_touchTarget, kMinInteractiveDimension),
        ),
        padding: const EdgeInsets.symmetric(
          horizontal: _cardPadding,
          vertical: _spacing / 2,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(_cornerRadius),
        ),
      );
}
