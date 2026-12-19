import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pages = [
  'index.html',
  'shop.html',
  'catalog.html',
  'category.html',
  'fragrances.html',
  'about.html',
  'reviews.html',
  'eco-rewards.html',
  'account.html',
  'eco-rewards-admin.html',
];

test('every storefront surface loads the final calm-luxury design layer', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../website/${page}`, import.meta.url), 'utf8');
    assert.match(html, /luxury-refinement\.css\?v=28/, `${page} is missing the current design layer`);
    assert.match(html, /design-system\.js\?v=13/, `${page} is missing the atelier interaction layer`);
    assert.match(html, /name="color-scheme" content="light dark"/, `${page} is missing system theme support`);
    if (page !== 'eco-rewards-admin.html') {
      assert.match(html, /agent\.js\?v=12/, `${page} is missing the current assistant bundle`);
    }
  }
});

test('fashion atelier system reaches forms, overlays, scrollbar and reduced motion', async () => {
  const [css, script] = await Promise.all([
    readFile(new URL('../website/assets/css/luxury-refinement.css', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/design-system.js', import.meta.url), 'utf8'),
  ]);

  assert.match(css, /--botanical-deep:\s*#315e53/);
  assert.match(css, /--marigold:\s*#b58d3b/);
  assert.match(css, /html::-webkit-scrollbar-thumb/);
  assert.match(css, /\.modal-card::before/);
  assert.match(css, /\.hero__visual\s*\{[\s\S]*border-radius:\s*48% 48% 32px 32px/);
  assert.match(css, /\.atelier-progress\s*\{\s*display:\s*none/);
  assert.match(css, /\.site-footer\s*\{[\s\S]*width:\s*100vw[\s\S]*margin:\s*28px 0 0 -50vw/);
  assert.match(css, /\.cart-popup\s*\{/);
  assert.match(css, /\.agent-panel\s*\{/);
  assert.match(css, /\.form-input,[\s\S]*border-width:\s*0 0 1px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.atelier-reveal/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /MutationObserver/);
  assert.match(script, /input\[type="password"\]/);
  assert.match(script, /aria-label', 'Show password'/);
  assert.match(script, /is-compact/);
  assert.match(script, /is-hidden/);
  assert.doesNotMatch(script.match(/const revealSelector =[\s\S]*?\.join\(','\);/)?.[0] || '', /'\.product-card'/);
  assert.match(script, /revealMutationObserver\.observe/);
  assert.match(script, /careObserver/);
  assert.match(css, /#collections \.collection-tile\.care-tile-reveal/);
  assert.match(css, /body:has\(\.site-footer\)[\s\S]*overflow-y:\s*visible/);
  assert.match(css, /\.topbar\s*\{[\s\S]*position:\s*fixed/);
  assert.match(css, /\.topbar\.is-hidden[\s\S]*translateY\(calc\(-100% - 14px\)\)/);
  assert.match(css, /\.hero__copy\s*\{[\s\S]*margin:\s*28px 0 34px clamp\(36px, 4vw, 68px\)/);
  assert.match(css, /\.topbar\.is-scrolled\.is-compact[\s\S]*rgba\(255, 254, 251, \.86\)/);
});

test('customer copy avoids em dashes and the journal uses a stable grid', async () => {
  const [index, shop, rewards, accountScript, agentScript, shopScript, css] = await Promise.all([
    readFile(new URL('../website/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../website/shop.html', import.meta.url), 'utf8'),
    readFile(new URL('../website/eco-rewards.html', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/account.js', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/agent.js', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/shop.js', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/css/luxury-refinement.css', import.meta.url), 'utf8'),
  ]);

  for (const source of [index, shop, rewards, accountScript, agentScript, shopScript]) {
    assert.doesNotMatch(source, /—/);
  }
  assert.match(index, />Shop all products</);
  assert.match(css, /\.instagram-strip\s*\{[\s\S]*grid-template-columns:\s*repeat\(3/);
  assert.match(css, /\.instagram-strip a:nth-child\(even\)[\s\S]*transform:\s*none/);
  assert.match(index, /requestAnimationFrame\(updateParallax\)/);
  assert.match(index, /addEventListener\('scroll', requestParallaxUpdate/);
  assert.match(css, /--reviews-parallax-y/);
});

test('the final design layer keeps content visible and styles interactive controls', async () => {
  const css = await readFile(
    new URL('../website/assets/css/luxury-refinement.css', import.meta.url),
    'utf8',
  );

  assert.match(css, /--font-display:\s*'Cormorant Garamond'/);
  assert.match(css, /\.section h2,[\s\S]*animation:\s*none !important/);
  assert.match(css, /\.filter-pill\s*\{/);
  assert.match(css, /\.contact-card\s*\{[\s\S]*grid-template-columns/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /min-height:\s*max\(760px, calc\(100svh - 72px\)\)/);
  assert.match(css, /aspect-ratio:\s*3 \/ 4\.1/);
  assert.match(css, /@media \(min-width: 821px\) and \(max-height: 780px\)/);
  assert.match(css, /#collections \.collection-grid\s*\{[\s\S]*grid-template-columns:\s*repeat\(3/);
  assert.match(css, /#collections \.collection-tile:nth-child\(n\)[\s\S]*margin:\s*0/);
  assert.match(css, /\.shop-lookbook__card--4/);
  assert.match(css, /\.shop-lookbook:hover \.shop-lookbook__card--3/);
});

test('shop hero presents a layered product lookbook with restrained pointer motion', async () => {
  const [html, css, script, designScript] = await Promise.all([
    readFile(new URL('../website/shop.html', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/css/luxury-refinement.css', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/shop.js', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/js/design-system.js', import.meta.url), 'utf8'),
  ]);
  assert.equal((html.match(/class="shop-lookbook__card/g) || []).length, 4);
  assert.match(html, /Gift_Sets\/images\/gift_set_1\.jpg/);
  assert.match(html, /shop\.js\?v=14/);
  assert.match(css, /grid-template-columns:\s*minmax\(0, \.9fr\) minmax\(520px, 1\.1fr\)/);
  assert.match(script, /enhanceShopLookbook/);
  assert.match(script, /requestAnimationFrame/);
  assert.match(script, /shop-lookbook__card--1/);
  assert.match(css, /clip-path:\s*inset\(0 round 26px\)/);
  assert.doesNotMatch(designScript.match(/const revealSelector =[\s\S]*?\.join\(','\);/)?.[0] || '', /'\.product-card'/);
  assert.match(html, /#shop-products-grid \.product-card\{opacity:1!important/);
  assert.match(html, /id="shop-products" data-no-reveal/);
  assert.match(html, /#shop-products,#shop-products-grid,#shop-products-grid \.product-card\{opacity:1!important/);
  assert.match(designScript, /main > section:not\(\.hero\):not\(\[data-no-reveal\]\)/);
  assert.match(script, /prepareProductCardMotion/);
  assert.match(css, /\.product-card\.product-card--motion[\s\S]*opacity:\s*1 !important/);
  assert.match(css, /\.cart-widget \{ z-index: 1250 !important; \}/);
  assert.match(css, /\.cart-popup \{ z-index: 1300 !important; \}/);
  assert.match(css, /#shop-products\.atelier-reveal\.atelier-visible[\s\S]*opacity:\s*1 !important/);
  assert.match(html, /id="shop-page-loader"/);
  assert.match(script, /fetchLiveCatalogWithRetry/);
  assert.match(script, /\/data\/catalog\.json/);
  assert.match(script, /hideShopPageLoader/);
  assert.match(css, /\.shop-page-loader\s*\{/);
});

test('navigation keeps the original understated link treatment', async () => {
  const css = await readFile(
    new URL('../website/assets/css/luxury-refinement.css', import.meta.url),
    'utf8',
  );

  assert.match(css, /\.topnav\s*\{[\s\S]*background:\s*transparent/);
  assert.match(css, /\.topnav a\s*\{[\s\S]*border-bottom:\s*1px solid transparent/);
  assert.match(css, /border-bottom-color:\s*var\(--gold\)/);
  assert.match(css, /content:\s*'Explore Essenshea'/);
  assert.match(css, /grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
});

test('angel artwork and mobile assistant have deliberate detail', async () => {
  const [css, svg] = await Promise.all([
    readFile(new URL('../website/assets/css/luxury-refinement.css', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/images/angel-assistant.svg', import.meta.url), 'utf8'),
  ]);

  assert.match(svg, /id="robe"/);
  assert.match(svg, /gold halo, leafy wings/);
  const agent = await readFile(new URL('../website/assets/js/agent.js', import.meta.url), 'utf8');
  assert.match(agent, /angel-assistant\.svg\?v=2/);
  assert.match(css, /\.agent-launcher::after/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /\.agent-quick-actions\s*\{[\s\S]*overflow-x:\s*auto/);
  assert.match(css, /--agent-viewport-bottom/);
  assert.match(agent, /window\.visualViewport/);
  assert.match(agent, /enhanceMobileNavigation\(\)/);
  assert.match(css, /color-scheme:\s*light;/);
  assert.match(css, /@media \(prefers-color-scheme: dark\)[\s\S]*color-scheme:\s*dark/);
  assert.doesNotMatch(css, /color-scheme:\s*only light/);
  assert.match(css, /main \.section > \*[\s\S]*opacity:\s*1 !important/);
});

test('mobile Why Essenshea rail reveals a complete premium catalogue menu', async () => {
  const [html, css] = await Promise.all([
    readFile(new URL('../website/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../website/assets/css/luxury-refinement.css', import.meta.url), 'utf8'),
  ]);

  assert.match(html, /class="asymmetric craft-rail"/);
  assert.match(html, /class="craft-catalogue"/);
  assert.equal((html.match(/class="craft-catalogue__nav"[\s\S]*?<\/nav>/)?.[0].match(/<a href=/g) || []).length, 9);
  assert.match(html, /Swipe to explore catalogues/);
  assert.match(css, /#craft \.craft-rail\s*\{[\s\S]*overflow-x:\s*auto/);
  assert.match(css, /scroll-snap-type:\s*inline mandatory/);
  assert.match(css, /grid-auto-columns:\s*calc\(100% - 34px\)/);
});
