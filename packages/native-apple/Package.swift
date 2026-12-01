// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "OddmashUI",
    platforms: [.iOS(.v16), .macOS(.v13)],
    products: [
        .library(name: "OddmashUI", targets: ["OddmashUI"]),
        .executable(name: "OddmashUIDemo", targets: ["OddmashUIDemo"])
    ],
    targets: [
        .target(name: "OddmashUI"),
        .executableTarget(name: "OddmashUIDemo", dependencies: ["OddmashUI"]),
        .testTarget(name: "OddmashUITests", dependencies: ["OddmashUI"])
    ]
)
