/* Omadence — gedrag van de site. Alles werkt ook zonder dit script (inhoud blijft zichtbaar). */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const minderBeweging = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- navigatie ---------- */
  const nav = $('#nav');
  if (nav) {
    const sentinel = document.createElement('div');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:4px';
    document.body.prepend(sentinel);
    new IntersectionObserver(([e]) => nav.classList.toggle('gescrold', !e.isIntersecting)).observe(sentinel);

    const knop = $('.menu-knop', nav), menu = $('#menu');
    if (knop && menu) {
      const zet = open => {
        knop.setAttribute('aria-expanded', String(open));
        knop.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu');
        menu.hidden = !open;
        if (open) $('a', menu).focus();
      };
      knop.addEventListener('click', () => zet(knop.getAttribute('aria-expanded') !== 'true'));
      menu.addEventListener('click', e => { if (e.target.closest('a')) zet(false); });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !menu.hidden) { zet(false); knop.focus(); }
      });
      matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) zet(false); });
    }
  }

  /* ---------- binnenkomen bij scrollen ---------- */
  const rv = $$('.rv');
  if ('IntersectionObserver' in window && !minderBeweging.matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* ---------- rollen-tabs ---------- */
  const tablist = $('.app-tabs');
  if (tablist) {
    const tabs = $$('[role=tab]', tablist);
    const kies = (tab, focus) => {
      tabs.forEach(t => {
        const aan = t === tab;
        t.setAttribute('aria-selected', String(aan));
        t.tabIndex = aan ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !aan;
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: minderBeweging.matches ? 'auto' : 'smooth' });
    };
    tabs.forEach((t, i) => {
      if (t.getAttribute('aria-selected') !== 'true') $('#' + t.getAttribute('aria-controls')).hidden = true;
      t.addEventListener('click', () => kies(t, false));
      t.addEventListener('keydown', e => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        kies(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  }

  /* ---------- scherm wisselen binnen een rol ---------- */
  $$('.scherm-wissel').forEach(groep => {
    const img = $('.tel img', groep.parentElement);
    $$('button', groep).forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      $$('button', groep).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const naam = b.dataset.src;
      const wissel = () => {
        img.srcset = `img/${naam}-360.webp 360w, img/${naam}.webp 540w`;
        img.src = `img/${naam}-360.webp`;
        img.alt = b.dataset.alt;
      };
      if (minderBeweging.matches) return wissel();
      img.classList.add('weg');
      setTimeout(() => {
        wissel();
        const toon = () => img.classList.remove('weg');
        img.complete ? requestAnimationFrame(toon) : img.addEventListener('load', toon, { once: true });
      }, 180);
    }));
  });

  /* ---------- clubpreview (alleen lokaal, niets wordt verstuurd) ---------- */
  const pf = $('#preview'), app = $('#app-voorbeeld');
  if (pf && app) {
    const lum = hex => {
      const c = hex.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255)
        .map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
    };
    const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const tekstOp = bg => contrast(bg, '#ffffff') >= contrast(bg, '#16181a') ? '#ffffff' : '#16181a';
    const initialen = naam => {
      const w = naam.trim().split(/\s+/).filter(Boolean);
      if (!w.length) return '';
      return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase();
    };
    const naamVeld = $('#p-naam', pf);
    const kleur = soort => {
      const eigen = $(`[data-eigen=${soort}]`, pf);
      const gekozen = $(`input[name=${soort}]:checked`, pf);
      return gekozen ? gekozen.value : eigen.value;
    };
    const teken = () => {
      const naam = naamVeld.value.trim() || 'Jouw club';
      const hoofd = kleur('hoofd'), balk = kleur('balk');
      app.style.setProperty('--hoofd', hoofd);
      app.style.setProperty('--hoofd-tekst', tekstOp(hoofd));
      app.style.setProperty('--balk', balk);
      app.style.setProperty('--balk-tekst', tekstOp(balk));
      $$('[data-clubnaam]', app).forEach(el => { el.textContent = naam; });
      $('[data-ini]', app).textContent = initialen(naam);
      app.setAttribute('aria-label', `Voorbeeld van het startscherm voor ${naam}, met deze hoofdkleur en balkkleur`);
    };
    pf.addEventListener('input', e => {
      const eigen = e.target.dataset.eigen;
      if (eigen) $$(`input[name=${eigen}]`, pf).forEach(r => { r.checked = false; });
      if (e.target.type === 'radio') $(`[data-eigen=${e.target.name}]`, pf).value = e.target.value;
      teken();
    });
    pf.addEventListener('submit', e => e.preventDefault());
    pf.addEventListener('reset', () => setTimeout(teken));
    teken();
  }

  /* ---------- demoformulier ---------- */
  const form = $('#demo-form');
  if (form) {
    const AAN = 'team.omadence@gmail.com';
    const ENDPOINT = 'https://formsubmit.co/ajax/' + AAN;
    const email = $('#d-email'), fout = $('#d-email-fout'), status = $('#d-status'), knop = $('button[type=submit]', form);
    const geldig = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const bezig = aan => {
      knop.disabled = aan;
      knop.classList.toggle('bezig', aan);
      $('.lbl', knop).textContent = aan ? 'Versturen…' : 'Vraag een demo aan';
    };
    const mailLink = () => {
      const f = Object.fromEntries(new FormData(form));
      const regels = ['Hallo Omadence,', '', 'Ik wil graag een demo van de clubapp.', '', 'E-mail: ' + (f.email || '')];
      if (f.naam) regels.push('Naam: ' + f.naam);
      if (f.vereniging) regels.push('Vereniging: ' + f.vereniging);
      if (f.bericht) regels.push('', f.bericht);
      return `mailto:${AAN}?subject=${encodeURIComponent('Demo-aanvraag')}&body=${encodeURIComponent(regels.join('\n'))}`;
    };
    const mislukt = () => {
      status.textContent = 'Versturen via de website lukt nu even niet. ';
      const a = document.createElement('a');
      a.href = mailLink();
      a.textContent = 'Stuur je aanvraag per mail';
      status.append(a, ' (alles staat er al in).');
    };
    const bedankt = adres => {
      const kaart = $('#demo-kaart');
      kaart.innerHTML = '<div class="bedankt" tabindex="-1"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e6f4ea"/><path d="M20 33l8 8 16-17" stroke="#14612f" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>Bedankt voor je aanvraag</h3><p>We nemen contact met je op via <strong></strong>.</p></div>';
      $('strong', kaart).textContent = adres;
      $('.bedankt', kaart).focus();
    };
    email.addEventListener('input', () => {
      if (email.getAttribute('aria-invalid') && geldig(email.value)) { email.removeAttribute('aria-invalid'); fout.textContent = ''; }
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.textContent = '';
      if (!geldig(email.value)) {
        email.setAttribute('aria-invalid', 'true');
        fout.textContent = email.value.trim()
          ? 'Dit lijkt geen geldig e-mailadres. Controleer het, bijvoorbeeld naam@vvjouwclub.nl.'
          : 'Vul je e-mailadres in, dan kunnen we contact met je opnemen.';
        email.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      if (data._honey) return bedankt(email.value.trim());
      delete data._honey; delete data._next;
      data._template = 'table'; data._captcha = 'false';
      bezig(true);
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
      try {
        const r = await fetch(ENDPOINT, {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
        bedankt(email.value.trim());
      } catch (_) {
        bezig(false);
        mislukt();
      } finally { clearTimeout(timer); }
    });
  }
})();
