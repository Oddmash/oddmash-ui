import SwiftUI

public struct OddmashButton<Label: View>: View {
    private let action: () -> Void
    private let label: Label

    public init(action: @escaping () -> Void, @ViewBuilder label: () -> Label) {
        self.action = action
        self.label = label()
    }

    public var body: some View {
        Button(action: action) { label }
            .buttonStyle(OddmashButtonStyle())
    }
}

private struct OddmashButtonStyle: ButtonStyle {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        let palette = OddmashTheme.palette(for: scheme)
        configuration.label
            .font(.body.weight(.semibold))
            .multilineTextAlignment(.center)
            .padding(.horizontal, GeneratedTokens.cardPadding)
            .padding(.vertical, GeneratedTokens.spacing / 2)
            .frame(minWidth: GeneratedTokens.touchTarget, minHeight: GeneratedTokens.touchTarget)
            .foregroundStyle(OddmashPalette.color(palette.onAction))
            .background(OddmashPalette.color(palette.action))
            .clipShape(RoundedRectangle(cornerRadius: GeneratedTokens.cornerRadius))
            .contentShape(Rectangle())
            .opacity(isEnabled ? (configuration.isPressed ? 0.78 : 1) : 0.45)
    }
}

public struct OddmashCard<Content: View>: View {
    @Environment(\.colorScheme) private var scheme
    private let content: Content

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        let palette = OddmashTheme.palette(for: scheme)
        let shape = RoundedRectangle(cornerRadius: GeneratedTokens.cornerRadius)
        content
            .foregroundStyle(OddmashPalette.color(palette.text))
            .padding(GeneratedTokens.cardPadding)
            .background(OddmashPalette.color(palette.surface), in: shape)
            .overlay { shape.strokeBorder(OddmashPalette.color(palette.border)).allowsHitTesting(false) }
    }
}

public struct OddmashDestination<ID: Hashable>: Identifiable {
    public let id: ID
    public let label: String
    public let systemImage: String

    public init(id: ID, label: String, systemImage: String) {
        self.id = id
        self.label = label
        self.systemImage = systemImage
    }
}

public struct OddmashNavigation<ID: Hashable, Content: View>: View {
    @Environment(\.colorScheme) private var scheme
    @Binding private var selection: ID
    private let destinations: [OddmashDestination<ID>]
    private let content: (ID) -> Content

    public init(
        destinations: [OddmashDestination<ID>],
        selection: Binding<ID>,
        @ViewBuilder content: @escaping (ID) -> Content
    ) {
        self.destinations = destinations
        self._selection = selection
        self.content = content
    }

    public var body: some View {
        let palette = OddmashTheme.palette(for: scheme)
        TabView(selection: $selection) {
            ForEach(destinations) { item in
                content(item.id)
                    .tabItem { Label(item.label, systemImage: item.systemImage) }
                    .tag(item.id)
            }
        }
        .tint(OddmashPalette.color(palette.action))
    }
}
