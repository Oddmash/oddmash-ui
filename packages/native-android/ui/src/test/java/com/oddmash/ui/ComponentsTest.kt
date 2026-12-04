package com.oddmash.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class ComponentsTest {
    @get:Rule val rule = createComposeRule()

    @Test
    fun usesNativeButtonAndSelectionSemantics() {
        var presses = 0
        rule.setContent {
            var selected by remember { mutableStateOf("home") }
            OddmashTheme(darkTheme = true) {
                Column {
                    OddmashCard {
                        OddmashButton(onClick = { presses++ }, enabled = selected == "home") {
                            Text("Save")
                        }
                    }
                    OddmashNavigation(
                        destinations = listOf(
                            OddmashDestination("home", "Home") {},
                            OddmashDestination("profile", "Profile") {},
                        ),
                        selectedId = selected,
                        onSelect = { selected = it },
                    )
                }
            }
        }
        rule.onNodeWithText("Save").performClick()
        rule.runOnIdle { assertEquals(1, presses) }
        rule.onNodeWithText("Profile").performClick()
        rule.onNodeWithText("Profile").assertIsSelected()
        rule.onNodeWithText("Save").assertIsNotEnabled()
    }

    @Test
    fun nativeFormKeepsAppOwnedValuesAndSingleSwitchSemantics() {
        var edited = ""
        var switches = 0
        rule.setContent {
            var name by remember { mutableStateOf("") }
            var checked by remember { mutableStateOf(false) }
            OddmashTheme {
                Column {
                    OddmashTextField(
                        label = "Project name",
                        value = name,
                        onValueChange = {
                            name = it
                            edited = it
                        },
                        enabled = !checked,
                    )
                    OddmashSwitch(
                        label = "Pause updates",
                        checked = checked,
                        onCheckedChange = {
                            checked = it
                            switches++
                        },
                        enabled = !checked,
                    )
                }
            }
        }
        rule.onNode(hasSetTextAction()).performTextInput("Orbit")
        rule.onNodeWithText("Orbit").assertExists()
        val toggle = rule.onNodeWithText("Pause updates")
        toggle.assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch))
        toggle.performClick()
        toggle.assertIsOn().assertIsNotEnabled()
        rule.onNodeWithText("Orbit").assertIsNotEnabled()
        rule.onNodeWithText("Project name").assertExists()
        rule.runOnIdle {
            assertEquals("Orbit", edited)
            assertEquals(1, switches)
        }
    }

}
