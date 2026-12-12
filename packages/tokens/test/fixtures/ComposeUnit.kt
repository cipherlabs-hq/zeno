@file:Suppress("unused")

package androidx.compose.ui.unit

@JvmInline
value class Dp(val value: Float)

@JvmInline
value class TextUnit(val value: Float)

val Double.dp: Dp get() = Dp(toFloat())
val Int.dp: Dp get() = Dp(toFloat())
val Double.sp: TextUnit get() = TextUnit(toFloat())
val Int.sp: TextUnit get() = TextUnit(toFloat())
val Double.em: TextUnit get() = TextUnit(toFloat())
val Int.em: TextUnit get() = TextUnit(toFloat())
