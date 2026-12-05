# Deprecation notes for 0.3

Zeno 0.3.0 removes five packages. Their published versions stay on npm and
keep working; they get no further releases. So that nobody installs one
without knowing, each gets a deprecation note on npm when 0.3.0 is out.

The notes are run by hand, by someone signed in to npm as an owner of the
`usezeno` organisation, after 0.3.0 is published. Nothing in this repository
runs them.

```bash
npm deprecate "@usezeno/core@*" "Zeno 0.3 has no components. The custom elements end at 0.2.0. Use @usezeno/styles on native HTML: https://zeno.thecipherlabs.com/styles"

npm deprecate "@usezeno/react@*" "Zeno 0.3 has no components. These wrappers end at 0.2.0. Use @usezeno/styles with react-aria-components: https://zeno.thecipherlabs.com/styles"

npm deprecate "@usezeno/vue@*" "Zeno 0.3 has no components. This package ends at 0.2.0. @usezeno/tokens and @usezeno/styles are plain CSS and work in Vue: https://zeno.thecipherlabs.com/styles"

npm deprecate "@usezeno/svelte@*" "Zeno 0.3 has no components. This package ends at 0.2.0. @usezeno/tokens and @usezeno/styles are plain CSS and work in Svelte: https://zeno.thecipherlabs.com/styles"

npm deprecate "@usezeno/composables@*" "This package ends at 0.2.0 with the Vue components it served. See https://zeno.thecipherlabs.com/get-started#coming-from-02"
```

`@*` marks every published version of the package, including 0.2.0, so the
note shows on install and on the package page. To take a note back, run the
same command with an empty message: `npm deprecate "@usezeno/core@*" ""`.

Two more, for entry points removed from packages that continue. These need
no command: an import of a removed path fails at build time, and the
changelog says what replaces it.

- `@usezeno/icons/element`, `/zeno-icon` and `/react-element` (the
  `<zeno-icon>` custom element): use `@usezeno/icons/react`, the sprite or
  the SVG files.
- The Sass variables in `@usezeno/styles` (`$zeno-*`): use the custom
  properties in `@usezeno/tokens/css`.
