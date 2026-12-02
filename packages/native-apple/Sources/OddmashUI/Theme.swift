import SwiftUI

public struct OddmashPalette: Sendable {
    public let background: UInt32
    public let surface: UInt32
    public let text: UInt32
    public let muted: UInt32
    public let border: UInt32
    public let action: UInt32
    public let onAction: UInt32

    public static func color(_ argb: UInt32) -> Color {
        Color(
            .sRGB,
            red: Double((argb >> 16) & 0xff) / 255,
            green: Double((argb >> 8) & 0xff) / 255,
            blue: Double(argb & 0xff) / 255,
            opacity: Double(argb >> 24) / 255
        )
    }
}

public enum OddmashTheme {
    public static func palette(for scheme: ColorScheme) -> OddmashPalette {
        scheme == .dark ? GeneratedTokens.dark : GeneratedTokens.light
    }
}
