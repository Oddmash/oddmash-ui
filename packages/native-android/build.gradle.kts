plugins {
    id("com.android.application") version "8.13.2" apply false
    id("com.android.library") version "8.13.2" apply false
    kotlin("android") version "2.2.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.2.21" apply false
}

subprojects {
    dependencyLocking {
        lockAllConfigurations()
        // The JVM stdlib is locked; Kotlin metadata may substitute this common alias.
        ignoredDependencies.add("org.jetbrains.kotlin:kotlin-stdlib-common")
        if (providers.gradleProperty("strictDependencyLocks").isPresent) {
            lockMode = org.gradle.api.artifacts.dsl.LockMode.STRICT
        }
    }
}
