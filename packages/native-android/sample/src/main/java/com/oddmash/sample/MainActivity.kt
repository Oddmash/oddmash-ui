package com.oddmash.sample

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import com.oddmash.ui.OddmashButton
import com.oddmash.ui.OddmashCard
import com.oddmash.ui.OddmashDestination
import com.oddmash.ui.OddmashNavigation
import com.oddmash.ui.OddmashSwitch
import com.oddmash.ui.OddmashTextField
import com.oddmash.ui.OddmashTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            Gallery { darkTheme, navigationSurface ->
                val status = if (darkTheme) SystemBarStyle.dark(Color.TRANSPARENT)
                    else SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
                val navigation = if (darkTheme) SystemBarStyle.dark(navigationSurface)
                    else SystemBarStyle.light(navigationSurface, Color.BLACK)
                enableEdgeToEdge(statusBarStyle = status, navigationBarStyle = navigation)
            }
        }
    }
}

private val destinations = listOf(
    OddmashDestination("gallery", "Gallery") { Icon(Icons.Default.Home, contentDescription = null) },
    OddmashDestination("about", "About") { Icon(Icons.Default.Info, contentDescription = null) },
)

@Composable
private fun Gallery(onThemeChange: (Boolean, Int) -> Unit) {
    var selected by rememberSaveable { mutableStateOf("gallery") }
    var presses by rememberSaveable { mutableIntStateOf(0) }
    var projectName by rememberSaveable { mutableStateOf("") }
    var forceDark by rememberSaveable { mutableStateOf(false) }

    val darkTheme = forceDark || isSystemInDarkTheme()

    OddmashTheme(darkTheme = darkTheme) {
        val navigationSurface = OddmashTheme.colors.surface.toArgb()
        LaunchedEffect(darkTheme, navigationSurface) {
            onThemeChange(darkTheme, navigationSurface)
        }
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
                        OddmashTextField(
                            label = "Project name",
                            value = projectName,
                            onValueChange = { projectName = it },
                            modifier = Modifier.fillMaxWidth(),
                            placeholder = "Your next idea",
                        )
                    }
                } else {
                    OddmashSwitch(
                        label = "Always use dark appearance",
                        checked = forceDark,
                        onCheckedChange = { forceDark = it },
                    )
                }
            }
        }
    }
}
