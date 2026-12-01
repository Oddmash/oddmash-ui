package com.oddmash.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun OddmashButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    val colors = OddmashTheme.colors
    val target = maxOf(48.dp, GeneratedTokens.touchTarget)
    Button(
        onClick = onClick,
        modifier = modifier.sizeIn(minWidth = target, minHeight = target),
        enabled = enabled,
        shape = RoundedCornerShape(GeneratedTokens.cornerRadius),
        contentPadding = PaddingValues(
            horizontal = GeneratedTokens.cardPadding,
            vertical = GeneratedTokens.spacing / 2,
        ),
        colors = ButtonDefaults.buttonColors(containerColor = colors.action, contentColor = colors.onAction),
        content = content,
    )
}

@Composable
fun OddmashCard(
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    val colors = OddmashTheme.colors
    OutlinedCard(
        modifier = modifier,
        shape = RoundedCornerShape(GeneratedTokens.cornerRadius),
        colors = CardDefaults.outlinedCardColors(containerColor = colors.surface, contentColor = colors.text),
        border = BorderStroke(1.dp, colors.border),
    ) {
        Column(Modifier.padding(GeneratedTokens.cardPadding), content = content)
    }
}

class OddmashDestination<ID : Any>(
    val id: ID,
    val label: String,
    val icon: @Composable () -> Unit,
)

@Composable
fun <ID : Any> OddmashNavigation(
    destinations: List<OddmashDestination<ID>>,
    selectedId: ID,
    onSelect: (ID) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = OddmashTheme.colors
    val itemColors = NavigationBarItemDefaults.colors(
        selectedIconColor = colors.onAction,
        selectedTextColor = colors.text,
        indicatorColor = colors.action,
        unselectedIconColor = colors.muted,
        unselectedTextColor = colors.text,
    )
    NavigationBar(modifier = modifier, containerColor = colors.surface, tonalElevation = 0.dp) {
        for (item in destinations) {
            key(item.id) {
                NavigationBarItem(
                    selected = item.id == selectedId,
                    onClick = { onSelect(item.id) },
                    icon = item.icon,
                    label = { Text(item.label) },
                    colors = itemColors,
                )
            }
        }
    }
}
