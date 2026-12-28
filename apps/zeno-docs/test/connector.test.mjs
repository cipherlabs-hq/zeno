import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import worker from '../static/_worker.js';

const read = path => readFile(new URL(`../static/${path}`, import.meta.url));
const env = {
  ASSETS: {
    fetch: async request =>
      new Response(await read(new URL(request.url ?? request).pathname)),
  },
};
const data = JSON.parse(await read('ai/zeno.json'));

async function send(body, init = {}) {
  return worker.fetch(
    new Request('https://usezeno.dev/mcp', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
      ...init,
    }),
    env
  );
}
const call = async (method, params) =>
  (await send({ jsonrpc: '2.0', id: 1, method, params })).json();
const use = async (name, args) => {
  const { result } = await call('tools/call', { name, arguments: args });
  return { text: result.content[0].text, isError: result.isError ?? false };
};

test('agrees on a protocol version and says what it is', async () => {
  const { result } = await call('initialize', {
    protocolVersion: '2025-06-18',
  });
  assert.equal(result.protocolVersion, '2025-06-18');
  assert.equal(result.serverInfo.version, data.version);
  const newer = await call('initialize', { protocolVersion: '2099-01-01' });
  assert.equal(newer.result.protocolVersion, '2025-11-25');
});

test('lists tools that only read', async () => {
  const { result } = await call('tools/list');
  assert.deepEqual(
    result.tools.map(tool => tool.name),
    ['list_parts', 'get_part', 'find_tokens', 'check_markup']
  );
  for (const tool of result.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal('run' in tool, false);
  }
});

test('returns a page with its examples, by any of its names', async () => {
  for (const name of ['button', 'styles/button', 'Button']) {
    const { text, isError } = await use('get_part', { name });
    assert.equal(isError, false);
    assert.match(text, /<button class="zeno-button">/);
  }
  assert.equal((await use('get_part', { name: 'carousel' })).isError, true);
  assert.equal((await use('get_part', {})).isError, true);
});

test('finds tokens', async () => {
  const { text } = await use('find_tokens', { query: 'text secondary' });
  assert.match(
    text,
    /^--zeno-color-text-secondary: #53565a \(dark: #b9bbbe\)$/
  );
  assert.equal((await use('find_tokens', { query: 'zeno' })).isError, true);
});

test('catches made-up names, and passes every example on the site', async () => {
  const { text } = await use('check_markup', {
    markup:
      '<button class="zeno-btn-button" data-icon-only style="color: var(--zeno-color-text-grey)">',
  });
  assert.match(text, /zeno-btn-button is not a Zeno class.*zeno-button/);
  assert.match(text, /--zeno-color-text-grey is not a Zeno token/);
  assert.match(text, /icon-only button has no name/);
  for (const page of data.pages) {
    for (const [, markup] of page.markdown.matchAll(
      /^```(?:html|jsx)\n([\s\S]*?)^```$/gm
    )) {
      const result = await use('check_markup', { markup });
      assert.match(
        result.text,
        /^Every Zeno class/,
        `${page.slug}: ${result.text}`
      );
    }
  }
});

test('refuses what it cannot answer', async () => {
  assert.equal((await send('{')).status, 400);
  assert.equal((await send([{}])).status, 400);
  assert.equal((await send('x'.repeat(200_001))).status, 413);
  assert.equal((await call('resources/list')).error.code, -32601);
  assert.equal((await call('tools/call', { name: 'rm' })).error.code, -32602);
  const note = { jsonrpc: '2.0', method: 'notifications/initialized' };
  assert.equal((await send(note)).status, 202);
  const get = await worker.fetch(new Request('https://usezeno.dev/mcp'), env);
  assert.equal(get.status, 405);
  const browser = await worker.fetch(
    new Request('https://usezeno.dev/mcp', {
      headers: { Accept: 'text/html' },
    }),
    env
  );
  assert.equal(browser.headers.get('Location'), 'https://usezeno.dev/connect');
});

test('stops early when it is sent too much', async () => {
  let sent = 0;
  const endless = new ReadableStream({
    pull(controller) {
      sent += 65_536;
      controller.enqueue(new Uint8Array(65_536).fill(97));
    },
  });
  assert.equal(
    (await send(endless, { body: endless, duplex: 'half' })).status,
    413
  );
  assert.ok(sent < 1_000_000, `read ${sent} bytes`);

  const names = Array.from({ length: 9000 }, (_, i) => `zeno-button-${i}`);
  const { text } = await use('check_markup', { markup: names.join(' ') });
  assert.equal(text.split('\n').length, 51);
  assert.match(text, /It stopped at 50/);

  const long = 'x '.repeat(5000);
  assert.equal((await use('find_tokens', { query: long })).isError, true);
  assert.ok((await use('get_part', { name: long })).text.length < 100);
});

test('every connect command names this server', async () => {
  const { name, url, clients } = JSON.parse(
    await readFile(new URL('../src/connect.json', import.meta.url))
  );
  assert.equal((await call('initialize')).result.serverInfo.name, name);
  const { text } = await use('get_part', { name: 'connect' });
  for (const { id, code } of clients) {
    assert.ok(code.includes(url), id);
    assert.ok(text.includes(code), id);
  }
});

test('leaves no page component or import in the text', () => {
  for (const { slug, markdown } of data.pages) {
    const prose = markdown.replace(/^```[\s\S]*?^```$/gm, '');
    assert.doesNotMatch(prose, /^import |^export |^\s*<\/?[A-Z]/m, slug);
  }
});
