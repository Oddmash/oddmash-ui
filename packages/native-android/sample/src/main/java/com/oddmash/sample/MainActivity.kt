package com.oddmash.sample

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import com.oddmash.ui.OddmashButton
import com.oddmash.ui.OddmashCard
import com.oddmash.ui.OddmashDestination
import com.oddmash.ui.OddmashNavigation
import com.oddmash.ui.OddmashTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val insetsController = WindowCompat.getInsetsController(window, window.decorView)
        setContent {
            Gallery { darkTheme ->
                insetsController.isAppearanceLightStatusBars = !darkTheme
                insetsController.isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }
}

private val destinations = listOf(
    OddmashDestination("gallery", "Gallery") { Icon(Icons.Default.Home, contentDescription = null) },
    OddmashDestination("about", "About") { Icon(Icons.Default.Info, contentDescription = null) },
)

@Composable
private fun Gallery(onThemeChange: (Boolean) -> Unit) {
    var selected by rememberSaveable { mutableStateOf("gallery") }
    var presses by rememberSaveable { mutableIntStateOf(0) }
    var forceDark by rememberSaveable { mutableStateOf(false) }

    val darkTheme = forceDark || isSystemInDarkTheme()
    SideEffect { onThemeChange(darkTheme) }

    OddmashTheme(darkTheme = darkTheme) {
        Scaffold(
            bottomBar = { OddmashNavigation(destinations, selected, onSelect = { selected = it }) },
        ) { insets ->
            Column(
                Modifier.fillMaxSize().padding(insets).verticalScroll(rememberScrollState()).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Text("Oddmash UI", style = MaterialTheme.typography.headlineLarge)
                if (selected == "gallery") {
                    OddmashCard {
                        Text("Button presses: $presses")
                        OddmashButton(onClick = { presses++ }) { Text("Press") }
                        OddmashButton(onClick = {}, enabled = false) { Text("Disabled") }
                    }
                } else {
                    Text("Always use dark appearance")
                    Switch(
                        checked = forceDark,
                        onCheckedChange = { forceDark = it },
                        modifier = Modifier.semantics { contentDescription = "Always use dark appearance" },
                    )
                }
            }
        }
    }
}
