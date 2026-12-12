@file:Suppress("unused")

package androidx.compose.ui.graphics

@JvmInline
value class Color(val value: ULong)

fun Color(color: Long): Color = Color(color.toULong())
