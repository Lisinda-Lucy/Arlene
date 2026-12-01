// Renders the Shopify theme into a static site for the GitHub preview.
// The theme files are the source of truth. This script only imitates the parts
// of Shopify needed to show them: section schemas, settings, blocks and a few filters.
// Nothing in here ships to Shopify.
import { Liquid } from 'liquidjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const read = (p) => fs.readFile(path.join(root, p), 'utf8');

const engine = new Liquid({
  root: [path.join(root, 'snippets')],
  extname: '.liquid',
  strictFilters: true,
  strictVariables: false,
});

// Shopify filters, imitated
const handleize = (v) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
engine.registerFilter('asset_url', (v) => `assets/${v}`);
engine.registerFilter('stylesheet_tag', (v) => `<link rel="stylesheet" href="${v}">`);
engine.registerFilter('script_tag', (v) => `<script src="${v}" defer></script>`);
engine.registerFilter('image_url', (v) => (v && typeof v === 'object' ? v.src : v || ''));
engine.registerFilter('money', (c) => '$' + (Number(c) / 100).toFixed(2).replace(/\.00$/, ''));
engine.registerFilter('handleize', handleize);
engine.registerFilter('t', (k) => k);

const SCHEMA_RE = /{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/;
const getSchema = (src) => { const m = src.match(SCHEMA_RE); return m ? JSON.parse(m[1]) : {}; };
const strip = (src) => src.replace(SCHEMA_RE, '');

const mock = JSON.parse(await read('preview/mock-data.json'));
// Theme-wide settings from config/settings_schema.json defaults, as Shopify's `settings` object
const themeSettings = {};
for (const g of JSON.parse(await read('config/settings_schema.json'))) for (const d of g.settings || []) if (d.id) themeSettings[d.id] = d.default;

// Turn a raw setting value into what Shopify would hand the template
function resolve(type, value) {
  if (value === undefined || value === null || value === '') return value;
  // Shopify stores uploaded images as shopify://shop_images/<file>; the preview serves the same file from assets/
  if (type === 'image_picker') return { src: String(value).replace('shopify://shop_images/', 'assets/'), alt: '' };
  if (type === 'product') return mock.products[value] ?? null;
  return value;
}
function settingsFor(defs = [], given = {}) {
  const s = {};
  for (const d of defs) {
    if (!d.id) continue;
    s[d.id] = resolve(d.type, given[d.id] !== undefined ? given[d.id] : d.default);
  }
  return s;
}

async function renderSection(id, conf) {
  const src = await read(`sections/${conf.type}.liquid`);
  const schema = getSchema(src);
  const blockDefs = Object.fromEntries((schema.blocks || []).map((b) => [b.type, b.settings || []]));
  if (!conf.blocks && schema.default?.blocks) {
    conf = { ...conf, blocks: Object.fromEntries(schema.default.blocks.map((b, i) => [`${b.type}-${i}`, b])) };
  }
  const order = conf.block_order || Object.keys(conf.blocks || {});
  const section = {
    id,
    settings: settingsFor(schema.settings, conf.settings),
    blocks: order.map((bid) => {
      const b = conf.blocks[bid];
      return { id: bid, type: b.type, settings: settingsFor(blockDefs[b.type], b.settings), shopify_attributes: '' };
    }),
  };
  const html = await engine.parseAndRender(strip(src), { section, shop: mock.shop });
  return `<div id="shopify-section-${id}" class="shopify-section">${html}</div>`;
}

async function renderTemplate(name) {
  const tpl = JSON.parse(await read(`templates/${name}.json`));
  let body = '';
  for (const id of tpl.order) body += await renderSection(id, tpl.sections[id]);
  let layout = await read('layout/theme.liquid');
  // {% section 'x' %} in the layout renders that section with its defaults
  const statics = [...layout.matchAll(/{%-?\s*section\s+'([\w-]+)'\s*-?%}/g)];
  for (const m of statics) layout = layout.replace(m[0], await renderSection(m[1], { type: m[1], settings: {} }));
  return engine.parseAndRender(layout, {
    content_for_header: '',
    content_for_layout: body,
    settings: themeSettings,
    page_title: mock.shop.name,
    page_description: mock.shop.description,
    shop: mock.shop,
  });
}

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(path.join(out, 'assets'), { recursive: true });
for (const f of await fs.readdir(path.join(root, 'assets'))) {
  await fs.copyFile(path.join(root, 'assets', f), path.join(out, 'assets', f));
}
await fs.writeFile(path.join(out, 'index.html'), await renderTemplate('index'));
// The preview is for review only: tell crawlers to stay away
await fs.writeFile(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('Preview built: dist/index.html');
