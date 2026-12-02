package com.oddmash.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

@Immutable
data class OddmashPalette(
    val background: Color,
    val surface: Color,
    val text: Color,
    val muted: Color,
    val border: Color,
    val action: Color,
    val onAction: Color,
)

private val LocalPalette = staticCompositionLocalOf { GeneratedTokens.light }

object OddmashTheme {
    val colors: OddmashPalette @Composable get() = LocalPalette.current
}

@Composable
fun OddmashTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    val palette = if (darkTheme) GeneratedTokens.dark else GeneratedTokens.light
    val defaults = if (darkTheme) darkColorScheme() else lightColorScheme()
    val colorScheme = defaults.copy(
        primary = palette.action,
        onPrimary = palette.onAction,
        background = palette.background,
        onBackground = palette.text,
        surface = palette.surface,
        onSurface = palette.text,
        onSurfaceVariant = palette.muted,
        outline = palette.border,
    )

    CompositionLocalProvider(LocalPalette provides palette) {
        MaterialTheme(colorScheme = colorScheme, content = content)
    }
}
