// @vitest-environment node
// `@usezeno/core/toast-store` is for the modules that only call toast(). It
// must load nothing else: no Lit, no element, nothing that touches the DOM.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
const exported = JSON.parse(
  readFileSync(resolve(dist, '../package.json'), 'utf8')
).exports['./toast-store'];

/** Every module the file imports, followed through relative imports. */
function graph(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  const text = readFileSync(file, 'utf8');
  for (const [, specifier] of text.matchAll(
    /(?:import|export)[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g
  )) {
    if (!specifier) continue;
    if (!specifier.startsWith('.')) {
      seen.add(specifier);
      continue;
    }
    graph(join(dirname(file), specifier), seen);
  }
  return seen;
}

it('is in the package exports', () => {
  expect(exported).toEqual({
    types: './dist/toast-store.d.ts',
    default: './dist/toast-store.js',
  });
});

it('imports nothing outside the store: no Lit and no element', () => {
  const modules = [...graph(resolve(dist, 'toast-store.js'))];
  expect(modules.filter(module => !module.startsWith(dist))).toEqual([]);
  expect(modules.map(module => module.slice(dist.length + 1)).sort()).toEqual([
    'components/lit/toaster/toast-store.js',
    'toast-store.js',
  ]);
});

it('works in Node with no DOM, and the toaster entry shares its list', async () => {
  expect(typeof document).toBe('undefined');
  const { toast, toastStore } = await import('../dist/toast-store.js');
  toastStore.reset();
  const id = toast.success('Saved');
  expect(toastStore.toasts.map(record => [record.id, record.kind])).toEqual([
    [id, 'success'],
  ]);
  const store = await import('../dist/components/lit/toaster/toast-store.js');
  expect(store.toastStore).toBe(toastStore);
  toastStore.reset();
});
