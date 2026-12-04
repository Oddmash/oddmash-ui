import SwiftUI
import XCTest
@testable import OddmashUI

final class ThemeTests: XCTestCase {
    func testThemeVariantsUseGeneratedValues() {
        let light = OddmashTheme.palette(for: .light)
        let dark = OddmashTheme.palette(for: .dark)
        XCTAssertNotEqual(light.background, dark.background)
        XCTAssertNotEqual(light.action, light.onAction)
        XCTAssertNotEqual(dark.action, dark.onAction)
        XCTAssertGreaterThanOrEqual(GeneratedTokens.touchTarget, 44)
    }
}
