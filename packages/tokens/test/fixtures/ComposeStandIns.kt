// Stand-ins for the few Compose types the generated Kotlin file uses, so a
// test can compile and load it without Android. They keep the one fact that
// matters here: a Color is a `long` on the JVM, two argument slots.

@file:Suppress("unused")

package androidx.compose.runtime

@Target(AnnotationTarget.CLASS)
annotation class Immutable
