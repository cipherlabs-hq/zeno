// The Zeno connector: an MCP server at /mcp that AI coding tools ask about
// Zeno's parts, tokens and markup. Cloudflare Pages runs this file for the
// paths in _routes.json only; every other page is a plain file.
//
// It reads /ai/zeno.json, which scripts/generate.mjs writes from the
// documentation. It is read-only, keeps nothing, and calls no other host.
// Each request stands alone: there are no sessions and no streams.

const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const MAX_BODY = 200_000; // bytes
const MAX_NAME = 200; // characters in a page name or a token search
const MAX_FOUND = 50; // problems check_markup lists before it stops

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

const text = (value, isError = false) => ({
  content: [{ type: 'text', text: value }],
  ...(isError ? { isError } : {}),
});

const words = value =>
  String(value)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Finds a page by its address, its last part or its title. */
function findPage(data, name) {
  const wanted = String(name).toLowerCase().replace(/^\/+/, '').trim();
  return (
    data.pages.find(page => page.slug === wanted) ??
    data.pages.find(page => page.slug === `styles/${wanted}`) ??
    data.pages.find(page => page.title.toLowerCase() === wanted) ??
    data.pages.find(page => page.markdown.includes(`\`${wanted}\``))
  );
}

/** The closest real names to a made-up one. */
function near(name, names) {
  const wanted = new Set(words(name).filter(word => word !== 'zeno'));
  return names
    .map(candidate => ({
      candidate,
      shared: words(candidate).filter(word => wanted.has(word)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map(({ candidate }) => candidate);
}

function checkMarkup(data, markup) {
  const found = [];
  const suggest = (name, names) => {
    const close = near(name, names);
    return close.length > 0 ? ` Did you mean ${close.join(', ')}?` : '';
  };
  const classes = new Set(markup.match(/\bzeno-[a-z0-9-]+/g) ?? []);
  const variables = new Set(markup.match(/--zeno-[a-z0-9-]+/g) ?? []);
  const known = new Set(data.classes);
  const tokens = data.tokens.map(token => token.variable);
  // A part's own custom properties are not tokens: its page names them.
  const documented = new Set(
    data.pages.flatMap(page => page.markdown.match(/--zeno-[a-z0-9-]+/g) ?? [])
  );
  for (const name of classes) {
    if (found.length >= MAX_FOUND) break;
    if (known.has(name) || variables.has(`--${name}`)) continue;
    found.push(`${name} is not a Zeno class.${suggest(name, data.classes)}`);
  }
  for (const name of variables) {
    if (found.length >= MAX_FOUND) break;
    if (tokens.includes(name) || documented.has(name)) continue;
    found.push(`${name} is not a Zeno token.${suggest(name, tokens)}`);
  }
  for (const { 0: tag, index } of markup.matchAll(/<[a-zA-Z][^<>]{0,2000}>/g)) {
    if (found.length >= MAX_FOUND) break;
    if (!/\bdata-icon-only\b/.test(tag)) continue;
    const rest = markup.slice(index, index + 4000);
    const inside = rest.slice(
      0,
      rest.search(/<\/(button|a)>/i) + 1 || undefined
    );
    // Named by an attribute, or by text only a screen reader gets.
    if (/\baria-label(ledby)?=|zeno-visually-hidden/.test(inside)) continue;
    found.push(`An icon-only button has no name: ${tag.slice(0, 120)}`);
  }
  return found;
}

const TOOLS = [
  {
    name: 'list_parts',
    title: 'List Zeno parts and guides',
    description:
      "Lists every page of Zeno's documentation with a one-line description, and the rules for writing Zeno markup. Start here.",
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    run: data =>
      text(
        `Zeno ${data.version}\n\nRules:\n${data.rules}\n\nPages:\n${data.pages
          .map(page => `- ${page.slug}: ${page.title}. ${page.description}`)
          .join('\n')}`
      ),
  },
  {
    name: 'get_part',
    title: 'Get a Zeno part or guide',
    description:
      'Returns one page in full: the HTML to write, its classes and attributes, and what the class does not do. Takes a name from list_parts, such as "button" or "styles/field".',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'The page name.',
          maxLength: MAX_NAME,
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
    run(data, { name }) {
      const page = findPage(data, name);
      return page
        ? text(`${page.url}\n\n${page.markdown}`)
        : text(`There is no page called "${name}". Call list_parts.`, true);
    },
  },
  {
    name: 'find_tokens',
    title: 'Find Zeno design tokens',
    description:
      'Finds design tokens (CSS custom properties) by words in their names, such as "text secondary" or "spacing", with their light and dark values.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Words in the token name.',
          maxLength: MAX_NAME,
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    run(data, { query }) {
      const wanted = words(query).filter(word => word !== 'zeno');
      const tokens = data.tokens.filter(({ variable }) =>
        wanted.every(word => variable.includes(word))
      );
      if (wanted.length === 0 || tokens.length === 0) {
        return text(`No token has "${query}" in its name.`, true);
      }
      const shown = tokens
        .slice(0, 60)
        .map(
          ({ variable, value, dark }) =>
            `${variable}: ${value}${dark ? ` (dark: ${dark})` : ''}`
        );
      if (tokens.length > 60) shown.push(`${tokens.length - 60} more.`);
      return text(shown.join('\n'));
    },
  },
  {
    name: 'check_markup',
    title: 'Check Zeno markup',
    description:
      'Checks HTML, JSX, a Vue or Go template, or CSS for Zeno classes and tokens that do not exist, and for icon-only buttons with no name. It is not an accessibility test.',
    inputSchema: {
      type: 'object',
      properties: {
        markup: { type: 'string', description: 'The code to check.' },
      },
      required: ['markup'],
      additionalProperties: false,
    },
    run(data, { markup }) {
      const found = checkMarkup(data, markup);
      if (found.length >= MAX_FOUND) {
        found.push(`It stopped at ${MAX_FOUND}. Fix these and check again.`);
      }
      return text(
        found.length > 0
          ? found.map(line => `- ${line}`).join('\n')
          : 'Every Zeno class and token in it exists. This does not check that the page is accessible.'
      );
    },
  },
];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
  });

const failure = (id, code, message, status = 200) =>
  json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status);

/** The body as text, or null as soon as it passes the limit. */
async function readBody(request) {
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    body += decoder.decode(chunk, { stream: true });
  }
  return body + decoder.decode();
}

async function answer(request, env) {
  const body = await readBody(request);
  if (body === null) {
    return failure(null, -32600, 'The request is too large.', 413);
  }
  let message;
  try {
    message = JSON.parse(body);
  } catch {
    return failure(null, -32700, 'The request is not JSON.', 400);
  }
  if (message?.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return failure(null, -32600, 'Send one JSON-RPC 2.0 request.', 400);
  }
  const { id, method, params } = message;
  // A notification gets no answer.
  if (id === undefined)
    return new Response(null, { status: 202, headers: HEADERS });
  const reply = result => json({ jsonrpc: '2.0', id, result });

  if (method === 'ping') return reply({});
  if (method === 'tools/list') {
    return reply({
      tools: TOOLS.map(({ run: _run, ...tool }) => ({
        ...tool,
        annotations: READ_ONLY,
      })),
    });
  }
  if (method !== 'initialize' && method !== 'tools/call') {
    return failure(id, -32601, `There is no method ${method}.`);
  }

  const file = await env.ASSETS.fetch(new URL('/ai/zeno.json', request.url));
  if (!file.ok) return failure(id, -32603, 'The documentation is missing.');
  const data = await file.json();

  if (method === 'initialize') {
    const asked = params?.protocolVersion;
    return reply({
      protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'zeno', title: 'Zeno', version: data.version },
      instructions: `Zeno is a design system for native HTML.\n${data.rules}\nLook a part up with get_part before you write it, and run check_markup on the result.`,
    });
  }

  const tool = TOOLS.find(({ name }) => name === params?.name);
  if (!tool) return failure(id, -32602, `There is no tool ${params?.name}.`);
  const input = params.arguments ?? {};
  for (const name of tool.inputSchema.required ?? []) {
    if (typeof input[name] !== 'string') {
      return reply(text(`${name} is missing. It is text.`, true));
    }
    const { maxLength = Infinity } = tool.inputSchema.properties[name];
    if (input[name].length > maxLength) {
      return reply(
        text(`${name} is too long. Send ${maxLength} characters at most.`, true)
      );
    }
  }
  return reply(tool.run(data, input));
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/mcp') {
      return env.ASSETS.fetch(request);
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: HEADERS });
    }
    if (request.method !== 'POST') {
      // Someone who opens the address in a browser gets the page about it.
      if (request.headers.get('Accept')?.includes('text/html')) {
        return Response.redirect(new URL('/connect', request.url), 302);
      }
      return new Response('This is an MCP server. See /connect.', {
        status: 405,
        headers: { ...HEADERS, Allow: 'POST, OPTIONS' },
      });
    }
    return answer(request, env);
  },
};
