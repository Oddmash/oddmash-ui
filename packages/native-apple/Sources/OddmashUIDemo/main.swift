import OddmashUI
import SwiftUI

@main
struct OddmashUIDemo: App {
    var body: some Scene {
        WindowGroup { Gallery() }
    }
}

private struct Gallery: View {
    enum Destination: Hashable { case gallery, about }

    @Environment(\.colorScheme) private var scheme
    @State private var selection = Destination.gallery
    @State private var presses = 0
    @State private var projectName = ""
    @State private var useDarkAppearance = false

    var body: some View {
        OddmashNavigation(destinations: [
            .init(id: .gallery, label: "Gallery", systemImage: "square.grid.2x2"),
            .init(id: .about, label: "About", systemImage: "info.circle")
        ], selection: $selection) { destination in
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    if destination == .gallery {
                        Text("Oddmash UI").font(.largeTitle)
                        OddmashCard {
                            VStack(alignment: .leading, spacing: 12) {
                                Text("Button presses: \(presses)").font(.headline)
                                OddmashButton(action: { presses += 1 }) { Text("Press") }
                                OddmashTextField("Project name", text: $projectName, placeholder: "Your next idea")
                                OddmashButton(action: {}) { Text("Disabled") }.disabled(true)
                            }
                        }
                    } else {
                        Text("About").font(.largeTitle)
                        OddmashSwitch("Always use dark appearance", isOn: $useDarkAppearance)
                    }
                }
                .frame(maxWidth: 500, alignment: .leading)
                .padding()
                .frame(maxWidth: .infinity)
            }
            .foregroundStyle(OddmashPalette.color(OddmashTheme.palette(for: scheme).text))
            .background(OddmashPalette.color(OddmashTheme.palette(for: scheme).background))
        }
        .preferredColorScheme(useDarkAppearance ? .dark : nil)
    }
}
