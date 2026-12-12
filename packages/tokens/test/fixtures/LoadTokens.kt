// Loads the generated object and every type inside it. A class with a method
// of more than 255 argument slots compiles, and fails here.

fun main(args: Array<String>) {
    val tokens = Class.forName(args[0])
    val nested = tokens.declaredClasses
    nested.forEach { Class.forName(it.name) }
    println("loaded ${tokens.name} and ${nested.size} types inside it")
}
