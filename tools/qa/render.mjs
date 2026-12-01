// Local renderer for the Alchemia MD theme: liquidjs + Shopify stand-ins. Usage: node render.mjs <job> [...]
import { Liquid, Drop } from 'liquidjs';
import fs from 'fs';
import path from 'path';

import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const THEME = process.env.THEME || path.resolve(HERE, '../..');
const OUT = process.env.OUT || path.join(HERE, 'out');
fs.mkdirSync(OUT, { recursive: true });
const FILES = 'https://cdn.shopify.com/s/files/1/0817/3735/1403/files/';

const stripC = (s) => s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
const readJSON = (p) => JSON.parse(stripC(fs.readFileSync(p, 'utf8')));

// ---------- settings ----------
const settings = {};
for (const g of readJSON(path.join(THEME, 'config/settings_schema.json'))) for (const s of g.settings || []) if (s.id) settings[s.id] = s.default ?? '';
try { const sd = readJSON(path.join(THEME, 'config/settings_data.json')).current; for (const [k, v] of Object.entries(sd)) if (typeof v !== 'object') settings[k] = v; } catch {}

// ---------- mock store data ----------
class MF extends Drop { constructor(v) { super(); this.value = v; } valueOf() { return this.value; } toString() { return String(this.value); } }
const asset = (a) => `file://${THEME}/assets/${a}`;
function mkProduct(handle, title, price, tagline, keyIng, extra = {}) {
  const REAL = {"uv-shield": "AMD_UVShield_Single_Studio_4x5_e13d4404-0b3a-4d33-85ab-861e9d87e2f6.jpg", "skinbiotic": "AMD_Skinbiotic_Single_Studio_4x5_f4162dfe-18c8-410e-831c-980bb87afb99.jpg", "dermaboost": "AMD_Dermaboost_Single_Studio_4x5_6b13fd38-6d7f-4326-8a53-b69c64f35c27.jpg", "sun-safe-system": "AMD_Bundle_OutdoorDuo_Studio_4x5_5da494b9-adf9-46a7-9bb5-eedc666939e0.jpg", "sun-resilience-system": "AMD_Bundle_SunResilienceDuo_Studio_4x5_c65eb5b2-0ee9-4e23-912f-3169f04ece69.jpg", "skin-recovery-system": "AMD_Bundle_BalanceDuo_Studio_4x5_3a067a35-89fa-4d32-b599-d8a39d30e434.jpg", "complete-skin-defense-system": "AMD_Bundle_TriaPrima_Green_Stacked_4x5_e7879f6d-aa0a-47df-8875-bff260e6cc16.jpg"};
  const img = { src: REAL[handle] ? FILES + REAL[handle] : asset(extra.img || 'product-3d-uv-shield-portrait.webp'), width: 1600, height: 2000, alt: title, aspect_ratio: 0.8 };
  img.preview_image = img;
  const variant = { id: 1, title: 'Default Title', price, available: true, compare_at_price: null };
  return {
    handle, title, url: `/products/${handle}`, id: handle.length, price, price_min: price, compare_at_price: null, price_varies: false, available: true,
    featured_media: img, featured_image: img, media: [img], images: [img], variants: [variant], selected_variant: variant, selected_or_first_available_variant: variant,
    has_only_default_variant: true, options: ['Title'], options_with_values: [], description: `<p>${title} description.</p>`, type: 'Supplement', vendor: 'Alchemia MD', tags: [], template_suffix: extra.suffix || '',
    metafields: { custom: { tagline: new MF(tagline), key_ingredients: new MF(keyIng || ''), definition: new MF(''), summary: new MF(''), benefits: new MF(''), bundle_components: new MF(null), enhanced_products: new MF(extra.enhanced || ''), supply_line: new MF('') } },
  };
}
const products = {
  'uv-shield': mkProduct('uv-shield', 'UV Shield+', 2600, 'Daily support for active, sun-ready skin', 'Niacinamide|niacinamide\nPolypodium leucotomos|polypodium-leucotomos\nEGCG|egcg\nTrans-resveratrol|resveratrol\nSpirulina|spirulina', { img: 'product-3d-uv-shield-portrait.webp', suffix: 'uv-shield', enhanced: 'uv-shield' }),
  'skinbiotic': mkProduct('skinbiotic', 'Skinbiotic+', 4000, 'Daily probiotic for gut and skin health', 'Akkermansia muciniphila|akkermansia\nLactobacillus plantarum|lactobacillus\nInulin|inulin', { img: 'product-3d-skinbiotic-portrait.webp', suffix: 'skinbiotic' }),
  'dermaboost': mkProduct('dermaboost', 'Dermaboost+', 5400, 'Daily immune support for calm, balanced skin', 'Curcumin|curcumin\nQuercetin|quercetin\nAstaxanthin|astaxanthin', { img: 'product-3d-dermaboost-portrait.webp', suffix: 'dermaboost' }),
  'sun-safe-system': mkProduct('sun-safe-system', 'Outdoor Duo', 5900, 'Daily internal skin support for life in the sun', '', { img: 'product-3d-uv-shield-skinbiotic.webp', suffix: 'sun-safe-system', enhanced: 'uv-shield' }),
  'skin-recovery-system': mkProduct('skin-recovery-system', 'Balance Duo', 8400, 'Gut-skin balance meets daily resilience', '', { img: 'product-3d-skinbiotic-dermaboost.webp', suffix: 'skin-recovery-system' }),
  'sun-resilience-system': mkProduct('sun-resilience-system', 'Sun Resilience Duo', 7100, 'Comprehensive internal support for skin that lives outdoors', '', { img: 'product-3d-uv-shield-dermaboost.webp', suffix: 'sun-resilience-system', enhanced: 'uv-shield' }),
  'complete-skin-defense-system': mkProduct('complete-skin-defense-system', 'Tria Prima', 10900, 'The most comprehensive Alchemia MD routine', '', { img: 'product-3d-trio.webp', suffix: 'complete-skin-defense-system', enhanced: 'uv-shield' }),
};
for (const [b, comps] of Object.entries({ 'sun-safe-system': ['uv-shield', 'skinbiotic'], 'skin-recovery-system': ['skinbiotic', 'dermaboost'], 'sun-resilience-system': ['uv-shield', 'dermaboost'], 'complete-skin-defense-system': ['uv-shield', 'skinbiotic', 'dermaboost'] })) {
  products[b].metafields.custom.bundle_components = new MF(comps.map((h) => products[h]));
  products[b].metafields.custom.summary = new MF(comps.map((h) => products[h].title).join(' and ') + ': summary line.');
}
const all = Object.values(products);
const mkColl = (handle, title, list) => ({ handle, title, url: `/collections/${handle}`, products: list, products_count: list.length, all_products_count: list.length, description: '', image: null, all_tags: [] });
const collections = { 'shop-all': mkColl('shop-all', 'Shop All', all), 'individual-products': mkColl('individual-products', 'Individual Products', all.slice(0, 3)), all: mkColl('all', 'All', all), frontpage: mkColl('frontpage', 'Home', all) };
const study = (h, title) => ({ handle: h, title: new MF(title), public_approved: new MF(true), url: new MF('#'), journal: new MF('Journal'), year: new MF('2020'), summary: new MF('Study summary.'), authors: new MF('Authors'), ingredient: new MF(''), study_type: new MF('Review') });
const studyProxy = new Proxy({}, { get: (t, k) => (typeof k === 'string' ? study(k, k.replace(/-/g, ' ')) : undefined) });
const metaobjects = { research_study: studyProxy, values: [] };
const article = (h, t, tag) => ({ handle: h, title: t, url: `/blogs/skin-edu/${h}`, excerpt: 'Excerpt.', excerpt_or_content: 'Excerpt.', tags: [tag], image: { src: asset('edu-card-gut-skin-axis.webp'), width: 1200, height: 900, alt: t }, published_at: '2026-10-01', author: 'Alchemia MD', content: '<p>Body</p>', metafields: { custom: {} } });
const arts = [article('what-is-the-gut-skin-axis', 'What Is the Gut-Skin Axis?', 'gut-skin'), article('supporting-skin-through-daily-sun-exposure', 'Supporting Skin Through Daily Sun Exposure', 'sun-environment'), article('understanding-skin-renewal', 'Understanding Skin Renewal', 'skin-science'), article('what-is-internal-skin-defense-alchemia-md', 'What Is Internal Skin Defense? | Alchemia MD', 'skin-science'), article('how-antioxidants-support-skin-health', 'How Antioxidants Support Skin Health', 'nutrition-wellness'), article('why-consistency-matters-in-skin-health', 'Why Consistency Matters in Skin Health', 'skin-science')];
const blogs = { 'skin-edu': { handle: 'skin-edu', title: 'Skin Education', url: '/blogs/skin-edu', articles: arts, articles_count: arts.length, all_tags: ['gut-skin', 'sun-environment', 'skin-science'] } };

// ---------- engine ----------
const engine = new Liquid({ root: [path.join(THEME, 'snippets')], partials: [path.join(THEME, 'snippets')], extname: '.liquid', strictFilters: false, strictVariables: false, dynamicPartials: true, greedy: false });
const locales = readJSON(path.join(THEME, 'locales/en.default.json'));
const tr = (k) => k.split('.').reduce((o, p) => (o && o[p] !== undefined ? o[p] : undefined), locales);
const imgSrc = (v) => { if (!v) return ''; if (typeof v === 'string') return v.startsWith('shopify://shop_images/') ? FILES + v.split('/').pop() : v; return v.src || (v.preview_image && v.preview_image.src) || ''; };
const F = {
  asset_url: (v) => asset(v), file_url: (v) => FILES + v,
  image_url: (v, ...a) => imgSrc(v), img_url: (v) => imgSrc(v),
  image_tag: (v, ...a) => `<img src="${imgSrc(v)}" alt="">`, media_tag: (v) => `<img src="${imgSrc(v)}" alt="">`, video_tag: () => '<video></video>', external_video_tag: () => '<iframe></iframe>', placeholder_svg_tag: () => '<svg></svg>',
  t: (k, ...a) => { let s = tr(k); if (typeof s === 'object' && s) s = s.other || s.one; if (s === undefined) s = k.split('.').pop().replace(/_/g, ' '); return String(s).replace(/\{\{\s*\w+\s*\}\}/g, ''); },
  money: (v) => `$${(Number(v || 0) / 100).toFixed(2)}`, money_without_trailing_zeros: (v) => `$${(Number(v || 0) / 100).toFixed(2).replace(/\.00$/, '')}`,
  metafield_tag: (v) => (v && v.value !== undefined ? v.value : v), metafield_text: (v) => (v && v.value !== undefined ? v.value : v),
  handleize: (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), handle: (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  within: (v) => v, default_errors: () => '', stylesheet_tag: (v) => `<link rel="stylesheet" href="${v}">`, script_tag: (v) => `<script src="${v}"></script>`,
  link_to: (t, u) => `<a href="${u}">${t}</a>`, pluralize: (n, a, b) => (n == 1 ? a : b), structured_data: () => '{}', font_face: () => '', font_url: () => '', color_to_rgb: (v) => v,
};
for (const [k, f] of Object.entries(F)) engine.registerFilter(k, f);

// {% schema %}, {% style %}, {% javascript %}: output nothing / raw
for (const name of ['schema', 'javascript']) engine.registerTag(name, { parse(tok, remain) { this.tpls = []; let t; while ((t = remain.shift())) { if (t.name === 'end' + name) return; } }, render() { return ''; } });
// {% form 'type', obj, attr: val %} ... {% endform %}
engine.registerTag('form', {
  parse(tok, remain) { this.args = tok.args; this.tpls = []; const st = this.liquid.parser.parseStream(remain).on('tag:endform', () => st.stop()).on('template', (tp) => this.tpls.push(tp)).on('end', () => { throw new Error('form not closed'); }); st.start(); },
  *render(ctx, emitter) {
    const id = (this.args.match(/id:\s*'([^']+)'/) || [])[1] || ''; const cls = (this.args.match(/class:\s*'([^']+)'/) || [])[1] || '';
    const type = (this.args.match(/^\s*'([^']+)'/) || [])[1] || '';
    emitter.write(`<form method="post" action="/${type}" ${id ? `id="${id}"` : ''} class="${cls}">`);
    ctx.push({ form: { errors: null, posted_successfully: false, 'posted_successfully?': false, email: '', name: '', body: '' } });
    yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter); ctx.pop(); emitter.write('</form>');
  },
});
engine.registerTag('paginate', {
  parse(tok, remain) { this.tpls = []; const st = this.liquid.parser.parseStream(remain).on('tag:endpaginate', () => st.stop()).on('template', (tp) => this.tpls.push(tp)); st.start(); },
  *render(ctx, emitter) { ctx.push({ paginate: { pages: 1, current_page: 1, parts: [], items: 3 } }); yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter); ctx.pop(); },
});

// ---------- section rendering ----------
const schemaOf = (type) => { const src = fs.readFileSync(path.join(THEME, 'sections', type + '.liquid'), 'utf8'); const m = src.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/); return { src, schema: m ? JSON.parse(m[1]) : {} }; };
function resolve(defs, vals) {
  const out = {};
  for (const d of defs || []) if (d.id) out[d.id] = d.default ?? (d.type === 'checkbox' ? false : '');
  Object.assign(out, vals || {});
  for (const d of defs || []) {
    if (!d.id) continue; const v = out[d.id];
    if (d.type === 'product') out[d.id] = v ? products[v] || null : null;
    else if (d.type === 'collection') out[d.id] = v ? collections[v] || null : null;
    else if (d.type === 'image_picker') out[d.id] = v ? { src: imgSrc(v), width: 1600, height: 1000, alt: '', aspect_ratio: 1.6 } : null;
    else if (d.type === 'product_list') out[d.id] = (v || []).map((h) => products[h]).filter(Boolean);
    else if (d.type === 'blog') out[d.id] = v ? blogs[v] : null;
    else if (d.type === 'checkbox') out[d.id] = !!v;
    else if (v === '') out[d.id] = '';
  }
  return out;
}
async function renderSection(id, data, globals) {
  const { src, schema } = schemaOf(data.type);
  const blocks = (data.block_order || Object.keys(data.blocks || {})).map((bid) => {
    const b = data.blocks[bid]; if (!b || b.disabled) return null;
    if (b.type.startsWith('shopify://')) return { id: bid, type: '@app', settings: b.settings || {}, shopify_attributes: '' };
    const bdef = (schema.blocks || []).find((x) => x.type === b.type) || {};
    return { id: bid, type: b.type, settings: resolve(bdef.settings, b.settings), shopify_attributes: '' };
  }).filter(Boolean);
  const section = { id, settings: resolve(schema.settings, data.settings), blocks, shopify_attributes: '', index: 1 };
  const body = src.replace(/\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/, '');
  const html = await engine.parseAndRender(body, { ...globals, section });
  return `<div id="shopify-section-${id}" class="shopify-section">${html}</div>`;
}
async function renderGroup(name, globals) {
  const g = readJSON(path.join(THEME, 'sections', name + '.json'));
  let h = '';
  for (const id of g.order) { const s = g.sections[id]; if (s.disabled) continue; h += await renderSection(id, s, globals); }
  return h;
}
engine.registerTag('sections', {
  parse(tok) { this.name = tok.args.replace(/['"\s]/g, ''); },
  *render(ctx, emitter) { const html = yield renderGroup(this.name, ctx.getAll()); emitter.write(html); },
});

// ---------- jobs ----------
const JOBS = {
  home: ['index', 'index', ''], individual: ['collection.individual-products', 'collection', 'individual-products'], shop: ['collection.shop-all', 'collection', 'shop-all'], science: ['page.science', 'page', 'science'], systems: ['page.systems', 'page', 'systems'], founder: ['page.founder', 'page', 'founder'], faq: ['page.faq', 'page', 'faq'], contact: ['page.contact', 'page', 'contact'], blog: ['blog', 'blog', ''],
  pdp_uv: ['product.uv-shield', 'product', 'uv-shield', 'uv-shield'], pdp_skin: ['product.skinbiotic', 'product', 'skinbiotic', 'skinbiotic'], pdp_derma: ['product.dermaboost', 'product', 'dermaboost', 'dermaboost'],
  pdp_outdoor: ['product.sun-safe-system', 'product', 'sun-safe-system', 'sun-safe-system'], pdp_balance: ['product.skin-recovery-system', 'product', 'skin-recovery-system', 'skin-recovery-system'],
  pdp_resil: ['product.sun-resilience-system', 'product', 'sun-resilience-system', 'sun-resilience-system'], pdp_tria: ['product.complete-skin-defense-system', 'product', 'complete-skin-defense-system', 'complete-skin-defense-system'],
};
async function run(job) {
  const [tpl, name, suffix, ph] = JOBS[job];
  const t = readJSON(path.join(THEME, 'templates', tpl + '.json'));
  const product = ph ? products[ph] : null;
  const globals = {
    settings, products, all_products: products, collections, blogs, shop: { name: 'Alchemia MD', metaobjects, url: 'https://alchemiamd.com', email: 'info@alchemiamd.com' },
    request: { page_type: name, path: '/', design_mode: false, locale: { iso_code: 'en' }, host: 'alchemiamd.com' },
    template: { name, suffix }, routes: { root_url: '/', cart_url: '/cart', account_url: '/account', account_login_url: '/account/login', collections_url: '/collections', all_products_collection_url: '/collections/all', search_url: '/search', cart_add_url: '/cart/add' },
    cart: { item_count: 0, items: [], total_price: 0 }, customer: null, localization: {}, page_title: 'Alchemia MD', page_description: '', canonical_url: '/', current_tags: [],
    product, page: { title: suffix, handle: suffix, content: '' }, collection: name === 'collection' ? collections[suffix] : null, blog: name === 'blog' ? blogs['skin-edu'] : null, content_for_header: '',
  };
  let content = '';
  for (const id of t.order) { const s = t.sections[id]; if (s.disabled) continue; try { content += await renderSection(id, s, globals); } catch (e) { console.error(job, id, s.type, e.message.slice(0, 200)); } }
  const layout = fs.readFileSync(path.join(THEME, 'layout/theme.liquid'), 'utf8');
  const html = await engine.parseAndRender(layout, { ...globals, content_for_layout: content });
  fs.writeFileSync(path.join(OUT, job + '.html'), html);
  console.log('rendered', job);
}
for (const j of process.argv.slice(2)) await run(j);
