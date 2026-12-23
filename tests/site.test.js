/* Omadence websitetests met Playwright.
   Start eerst een lokale server in de repo-root:  python3 -m http.server 8080
   Draai daarna:                                   node tests/site.test.js
   Er wordt nooit een echt formulier verstuurd: alle verzoeken naar formsubmit.co worden onderschept. */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8080';
const resultaten = [];
const test = async (naam, fn) => {
  try { await fn(); resultaten.push(['OK  ', naam]); }
  catch (e) { resultaten.push(['FOUT', naam + ' — ' + e.message.split('\n')[0]]); }
};
const eis = (v, m) => { if (!v) throw new Error(m); };

(async () => {
  const browser = await chromium.launch();
  const nieuw = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
    const page = await ctx.newPage();
    page.fouten = [];
    page.on('pageerror', e => page.fouten.push(e.message));
    page.on('console', m => m.type() === 'error' && page.fouten.push(m.text()));
    page.on('response', r => r.status() >= 400 && r.url().startsWith(BASE) && page.fouten.push(r.status() + ' ' + r.url()));
    // geen echte verzending, ooit
    await page.route(/formsubmit\.co|web3forms\.com/, r => r.abort());
    return page;
  };

  for (const w of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await test(`breedte ${w}: geen horizontale overflow, geen consolefouten, geen kapotte beelden`, async () => {
      const p = await nieuw({ viewport: { width: w, height: 900 } });
      await p.goto(BASE + '/', { waitUntil: 'networkidle' });
      for (let y = 0; y < 16000; y += 600) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(15); }
      await p.waitForLoadState('networkidle');
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      eis(over <= 0, `overflow ${over}px`);
      const kapot = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && !i.closest('[hidden]')).map(i => i.src));
      eis(!kapot.length, 'kapotte beelden: ' + kapot.join(', '));
      eis(!p.fouten.length, p.fouten.join(' | '));
      const klein = await p.evaluate(() => [...document.querySelectorAll('a.knop,button,.menu a,summary')].filter(e => e.offsetParent && !e.closest('[hidden]')).filter(e => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).map(e => e.textContent.trim().slice(0, 30)));
      eis(!klein.length, 'te kleine doelen: ' + klein.join(', '));
      await p.context().close();
    });
  }

  await test('alle interne links en ankers werken op alle pagina\'s', async () => {
    const p = await nieuw();
    for (const pad of ['/', '/privacy.html', '/404.html', '/bedankt.html']) {
      await p.goto(BASE + pad, { waitUntil: 'networkidle' });
      const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')));
      const kapotteIconen = await p.evaluate(() => [...document.querySelectorAll('use')].map(u => u.getAttribute('href')).filter(h => !h.startsWith('#') || !document.querySelector(h)));
      eis(!kapotteIconen.length, `iconen zonder symbool op ${pad}: ${kapotteIconen}`);
      for (const h of links) {
        if (h.startsWith('mailto:')) { eis(/^mailto:[^@]+@[^@]+\.\w+/.test(h), 'mailto ' + h); continue; }
        eis(!/^https?:/.test(h) || h.includes('omadence.nl'), 'externe link ' + h);
        const url = new URL(h, BASE + pad);
        if (url.hash) {
          const doel = url.pathname === new URL(BASE + pad).pathname ? p : null;
          if (doel) eis(await p.$(url.hash), `anker ${h} op ${pad} bestaat niet`);
        }
        if (!url.hash || url.pathname !== new URL(BASE + pad).pathname) {
          const r = await p.request.get(BASE + url.pathname);
          eis(r.ok(), `${h} op ${pad} geeft ${r.status()}`);
        }
      }
    }
    for (const f of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png', '/img/og.png', '/CNAME']) {
      eis((await p.request.get(BASE + f)).ok(), f + ' ontbreekt');
    }
  });

  await test('SEO: titel, beschrijving, canonical, één h1, lang=nl, geldige JSON-LD', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    const d = await p.evaluate(() => ({
      t: document.title, m: document.querySelector('meta[name=description]')?.content,
      c: document.querySelector('link[rel=canonical]')?.href, h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang, og: document.querySelector('meta[property="og:image"]')?.content,
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent),
      alt: [...document.images].filter(i => !i.hasAttribute('alt')).length
    }));
    eis(d.t.length >= 30 && d.t.length <= 65, 'titellengte ' + d.t.length);
    eis(d.m && d.m.length >= 110 && d.m.length <= 170, 'beschrijving ' + (d.m || '').length);
    eis(d.c === 'https://www.omadence.nl/', 'canonical ' + d.c);
    eis(d.h1 === 1, 'h1 ' + d.h1); eis(d.lang === 'nl', 'lang'); eis(d.og, 'og:image');
    eis(d.alt === 0, 'beelden zonder alt');
    d.ld.forEach(j => JSON.parse(j));
    eis(!/aggregateRating|"Review"/.test(d.ld.join()), 'reviews in structured data');
  });

  await test('mobiel menu: openen, Escape sluit en focus terug, link sluit menu', async () => {
    const p = await nieuw({ viewport: { width: 390, height: 844 } });
    await p.goto(BASE + '/');
    const knop = p.locator('.menu-knop');
    eis(await knop.isVisible(), 'menuknop zichtbaar');
    await knop.click();
    eis(await knop.getAttribute('aria-expanded') === 'true', 'aria-expanded true');
    eis(await p.locator('#menu').isVisible(), 'menu zichtbaar');
    eis(await p.evaluate(() => document.activeElement.closest('#menu') !== null), 'focus in menu');
    await p.keyboard.press('Escape');
    eis(await p.locator('#menu').isHidden(), 'Escape sluit');
    eis(await p.evaluate(() => document.activeElement.classList.contains('menu-knop')), 'focus terug op knop');
    await knop.click(); await p.locator('#menu a', { hasText: 'Over ons' }).click();
    eis(await p.locator('#menu').isHidden(), 'link sluit menu');
    await p.waitForTimeout(2000);
    eis(await p.evaluate(() => Math.abs(document.querySelector('#over-ons').getBoundingClientRect().top) < 120), 'scrolt naar Over ons (onder sticky nav)');
  });

  await test('CTA\'s gaan naar het demoformulier en de app', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    await p.locator('.hero a.knop', { hasText: 'Vraag een demo aan' }).click();
    await p.waitForTimeout(900);
    eis(await p.evaluate(() => location.hash === '#demo'), 'hash #demo');
    eis(await p.locator('#d-email').isVisible(), 'formulier zichtbaar');
    await p.goto(BASE + '/');
    await p.locator('.hero a', { hasText: 'Bekijk de app' }).click();
    await p.waitForTimeout(900);
    eis(await p.evaluate(() => location.hash === '#app'), 'hash #app');
  });

  await test('rollen-tabs: klik, pijltjestoetsen, Home/End, één zichtbaar paneel', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    const zichtbaar = () => p.evaluate(() => [...document.querySelectorAll('[role=tabpanel]')].filter(x => !x.hidden).map(x => x.id));
    eis(JSON.stringify(await zichtbaar()) === '["p-bestuur"]', 'start bestuur');
    await p.click('#tab-ouders');
    eis(JSON.stringify(await zichtbaar()) === '["p-ouders"]', 'klik ouders');
    await p.focus('#tab-ouders'); await p.keyboard.press('ArrowRight');
    eis(JSON.stringify(await zichtbaar()) === '["p-bestuur"]', 'ArrowRight loopt rond');
    await p.keyboard.press('End');
    eis(await p.evaluate(() => document.activeElement.id) === 'tab-ouders', 'End focust laatste');
    await p.keyboard.press('ArrowLeft');
    eis(await p.getAttribute('#tab-spelers', 'aria-selected') === 'true', 'ArrowLeft selecteert spelers');
    eis(await p.getAttribute('#tab-spelers', 'tabindex') === '0' && await p.getAttribute('#tab-bestuur', 'tabindex') === '-1', 'roving tabindex');
  });

  await test('scherm-wissel binnen een rol wisselt beeld en alt-tekst', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    const img = p.locator('#p-bestuur .tel img');
    await p.click('#p-bestuur .scherm-wissel button:nth-child(2)');
    await p.waitForTimeout(700);
    eis((await img.getAttribute('src')).includes('home-360'), 'src gewisseld');
    eis((await img.getAttribute('alt')).startsWith('Startscherm'), 'alt gewisseld');
    eis(await p.getAttribute('#p-bestuur .scherm-wissel button:nth-child(2)', 'aria-pressed') === 'true', 'aria-pressed');
  });

  await test('clubpreview: naam, kleuren, eigen kleur, contrast, reset, niets verstuurd', async () => {
    const p = await nieuw();
    const verzoeken = [];
    p.on('request', r => r.method() !== 'GET' && verzoeken.push(r.url()));
    await p.goto(BASE + '/');
    await p.fill('#p-naam', 'SV De Toekomst lang');
    eis((await p.inputValue('#p-naam')).length === 12, 'max 12 tekens');
    eis(await p.locator('#app-voorbeeld [data-clubnaam]').first().textContent() === 'SV De Toekom', 'naam in voorbeeld');
    await p.check('input[name=hoofd][value="#f2c01e"]', { force: true });
    const v = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('#app-voorbeeld')); return [s.getPropertyValue('--hoofd').trim(), s.getPropertyValue('--hoofd-tekst').trim()]; });
    eis(v[0] === '#f2c01e' && v[1] === '#16181a', 'geel krijgt donkere tekst: ' + v);
    await p.check('input[name=balk][value="#ffffff"]', { force: true });
    eis(await p.evaluate(() => getComputedStyle(document.querySelector('#app-voorbeeld')).getPropertyValue('--balk-tekst').trim()) === '#16181a', 'witte balk krijgt donkere tekst');
    await p.locator('[data-eigen=hoofd]').evaluate(e => { e.value = '#123456'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    eis(await p.evaluate(() => getComputedStyle(document.querySelector('#app-voorbeeld')).getPropertyValue('--hoofd').trim()) === '#123456', 'eigen kleur');
    eis(await p.locator('input[name=hoofd]:checked').count() === 0, 'staaltje uit bij eigen kleur');
    await p.click('.preview-reset'); await p.waitForTimeout(50);
    eis(await p.locator('#app-voorbeeld [data-clubnaam]').first().textContent() === 'VV Voorbeeld', 'reset');
    await p.keyboard.press('Enter');
    eis(!verzoeken.length, 'verzoeken verstuurd: ' + verzoeken.join());
  });

  await test('FAQ: minstens 11 vragen, openen met toetsenbord', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    eis(await p.locator('.vragen details').count() >= 11, 'aantal vragen');
    await p.focus('.vragen summary >> nth=1'); await p.keyboard.press('Enter');
    eis(await p.locator('.vragen details >> nth=1').evaluate(d => d.open), 'opent met Enter');
  });

  const formPagina = async (antwoord) => {
    const p = await nieuw();
    p.verzonden = [];
    await p.unroute(/formsubmit\.co|web3forms\.com/);
    await p.route(/formsubmit\.co|web3forms\.com/, async r => { p.verzonden.push(r.request().postDataJSON()); await antwoord(r); });
    await p.goto(BASE + '/#demo');
    return p;
  };

  await test('formulier: lege en ongeldige e-mail geven een foutmelding en focus', async () => {
    const p = await formPagina(r => r.fulfill({ json: { success: 'true' } }));
    await p.click('#demo-form button[type=submit]');
    eis(await p.getAttribute('#d-email', 'aria-invalid') === 'true', 'aria-invalid');
    eis((await p.textContent('#d-email-fout')).includes('Vul je e-mailadres'), 'melding leeg');
    eis(await p.evaluate(() => document.activeElement.id) === 'd-email', 'focus op veld');
    await p.fill('#d-email', 'piet@club'); await p.click('#demo-form button[type=submit]');
    eis((await p.textContent('#d-email-fout')).includes('geen geldig'), 'melding ongeldig');
    await p.fill('#d-email', 'piet@club.nl');
    eis(await p.getAttribute('#d-email', 'aria-invalid') === null, 'fout verdwijnt bij geldig adres');
    eis(!p.verzonden.length, 'niets verstuurd bij fout');
  });

  await test('formulier: laden en bevestiging alleen na bevestigd antwoord (gemockt)', async () => {
    const p = await formPagina(async r => { await new Promise(x => setTimeout(x, 600)); await r.fulfill({ json: { success: 'true' } }); });
    await p.fill('#d-email', 'test@voorbeeld.nl'); await p.fill('#d-club', 'VV Test');
    await p.click('#demo-form button[type=submit]');
    await p.waitForTimeout(150);
    eis(await p.locator('#demo-form button[type=submit]').isDisabled(), 'knop uit tijdens laden');
    eis((await p.textContent('#demo-form .lbl')).includes('Versturen'), 'laadtekst');
    await p.waitForSelector('.bedankt');
    eis((await p.textContent('.bedankt')).includes('test@voorbeeld.nl'), 'bevestiging met adres');
    eis(p.verzonden[0].email === 'test@voorbeeld.nl' && p.verzonden[0].vereniging === 'VV Test' && !('_honey' in p.verzonden[0]), 'payload');
  });

  await test('formulier: foutantwoord toont geen bevestiging maar een mail-terugval', async () => {
    const p = await formPagina(r => r.fulfill({ status: 200, json: { success: 'false', message: 'x' } }));
    await p.fill('#d-email', 'test@voorbeeld.nl'); await p.fill('#d-bericht', 'Regel 1\n\nRegel 2');
    await p.click('#demo-form button[type=submit]');
    await p.waitForSelector('#d-status a');
    eis(!(await p.$('.bedankt')), 'geen bevestiging');
    const href = await p.getAttribute('#d-status a', 'href');
    eis(href.startsWith('mailto:') && decodeURIComponent(href).includes('Regel 1\n\nRegel 2'), 'mailto met bericht');
    eis(await p.locator('#demo-form button[type=submit]').isEnabled(), 'knop weer bruikbaar');
  });

  await test('formulier: geen antwoord binnen 15 s geeft mail-terugval', async () => {
    const p = await formPagina(() => {});
    await p.clock?.install?.();
    await p.fill('#d-email', 'test@voorbeeld.nl');
    await p.click('#demo-form button[type=submit]');
    if (p.clock) await p.clock.runFor(16000); else await p.waitForTimeout(16000);
    await p.waitForSelector('#d-status a', { timeout: 5000 });
    eis(!(await p.$('.bedankt')), 'geen bevestiging');
  });

  await test('onderzoeksroute of 404: onbekende pagina toont eigen 404-pagina met weg terug', async () => {
    const p = await nieuw();
    const r = await p.request.get(BASE + '/404.html');
    eis(r.ok(), '404.html bestaat');
    await p.goto(BASE + '/404.html');
    eis(await p.locator('a.knop[href="/"]').count() === 1, 'link naar home');
  });

  await test('terug-navigatie: van privacy terug naar homepage', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    await p.locator('footer a', { hasText: 'Privacy' }).click();
    await p.waitForURL(/privacy/);
    await p.goBack();
    eis(new URL(p.url()).pathname === '/', 'terug op home');
  });

  await test('toetsenbord: skiplink eerst, zichtbare focus op knoppen', async () => {
    const p = await nieuw();
    await p.goto(BASE + '/');
    await p.keyboard.press('Tab');
    eis(await p.evaluate(() => document.activeElement.classList.contains('skip')), 'skiplink eerst');
    for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
    const o = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; });
    eis(o, 'focusrand zichtbaar');
  });

  await test('zonder JavaScript: alle inhoud en alle rolpanelen zichtbaar', async () => {
    const p = await nieuw({ javaScriptEnabled: false });
    await p.goto(BASE + '/');
    eis(await p.locator('[role=tabpanel]:visible').count() === 4, 'alle 4 panelen');
    const verborgen = await p.evaluate(() => [...document.querySelectorAll('.rv')].filter(e => getComputedStyle(e).opacity === '0').length);
    eis(verborgen === 0, verborgen + ' blokken onzichtbaar');
  });

  await test('reduced motion: inhoud direct zichtbaar', async () => {
    const p = await nieuw({ reducedMotion: 'reduce' });
    await p.goto(BASE + '/');
    const verborgen = await p.evaluate(() => [...document.querySelectorAll('.rv')].filter(e => getComputedStyle(e).opacity !== '1').length);
    eis(verborgen === 0, verborgen + ' blokken niet zichtbaar');
  });

  await test('CLS onder 0,1 (mobiel, lab)', async () => {
    const p = await nieuw({ viewport: { width: 390, height: 844 } });
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    for (let y = 0; y < 14000; y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(40); }
    const cls = await p.evaluate(() => window.__cls);
    eis(cls < 0.1, 'CLS ' + cls.toFixed(3));
  });

  await browser.close();
  resultaten.forEach(([s, n]) => console.log(s, n));
  const fout = resultaten.filter(r => r[0] === 'FOUT').length;
  console.log(`\n${resultaten.length - fout} geslaagd, ${fout} mislukt`);
  process.exit(fout ? 1 : 0);
})();
