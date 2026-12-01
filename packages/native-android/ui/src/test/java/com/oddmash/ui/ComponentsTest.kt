package com.oddmash.ui

import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.assertIsNotEnabled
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
}
