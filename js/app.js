import { esc, euro, zahl, marke, karte, finanzierung, filtern, LISTEN, EINZEL, MERKMALE, SORTIERUNG, SEITENGROESSE, geoeffnet } from './gemeinsam.js';
import { tx, th, pf, L } from './sprache.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sanft = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const ruhig = sanft === 'auto', klemm = (x, a, b) => Math.min(b, Math.max(a, x));

// Kopfzeile: blendet beim Herunterscrollen aus, beim Hochscrollen wieder ein
{ const k = $('.kopf'); let alt = scrollY; const lauf = () => { const y = scrollY; k.classList.toggle('oben', y < 40); if (Math.abs(y - alt) > 6) { k.classList.toggle('fort', y > alt && y > 400 && !document.body.classList.contains('menue-offen') && !k.contains(document.activeElement)); alt = y; } }; addEventListener('scroll', lauf, { passive: true }); lauf(); k.addEventListener('focusin', () => k.classList.remove('fort')); }

// Einblenden beim Scrollen. Was beim Laden schon sichtbar ist, bleibt unangetastet.
if (!ruhig && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { let n = 0; for (const e of es) if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.style.setProperty('--warte', `${Math.min(n++, 5) * 80}ms`); e.target.classList.add('da'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -7% 0px' });
  for (const e of $$('.kopfzeile,.typen li,main>section .raster>.karte,.ankauf-gross .breite>*,.wert-info>*,.verkauf-tipp,.ablauf li,.willkommen>*,.weg,.stimme,.drei>div,.angebote>a,.linkliste li,.akkordeon details,.team li,.formular-block>*,.datenblatt>div,.energie figure,.spalten,.finanz>div,.block>h2,.fuss-oben>*')) if (e.getBoundingClientRect().top > innerHeight * .96) { e.classList.add('kommt'); if (e.matches('.willkommen-bild,.weg')) e.classList.add('blende'); io.observe(e); e.addEventListener('transitionend', x => { if (x.target === e && x.propertyName !== 'box-shadow') e.classList.remove('kommt', 'blende', 'da'); }); }
}

// Startbühne
const bue = $('[data-buehne]');
if (bue && $('[data-zu]', bue)) {
  const bilder = $$('[data-bild]', bue), autos = $$('[data-auto]', bue), wahl = $$('[data-zu]', bue), pause = $('[data-pause]', bue), DAUER = 7000; let n = 0, uhr, rest = DAUER, seit, halt = ruhig, kurz = false;
  bue.style.setProperty('--dauer', DAUER + 'ms');
  const stand = () => { clearTimeout(uhr); const steht = halt || kurz || document.hidden; bue.classList.toggle('steht', steht); if (seit) { rest -= performance.now() - seit; seit = 0; } if (!steht) { seit = performance.now(); uhr = setTimeout(() => zeige(n + 1), Math.max(rest, 200)); } };
  const zeige = i => { bilder.forEach((b, j) => b.classList.toggle('war', j === n)); n = (i + bilder.length) % bilder.length; bilder.forEach((b, j) => { b.classList.toggle('an', j === n); if (j === n || j === (n + 1) % bilder.length) $('img', b).loading = 'eager'; }); autos.forEach((a, j) => { const an = j === n; a.classList.toggle('an', an); a.tabIndex = an ? 0 : -1; an ? a.removeAttribute('aria-hidden') : a.setAttribute('aria-hidden', 'true'); }); wahl.forEach((w, j) => j === n ? w.setAttribute('aria-current', 'true') : w.removeAttribute('aria-current')); rest = DAUER; seit = 0; stand(); };
  const knopf = () => { pause.classList.toggle('gestoppt', halt); pause.setAttribute('aria-label', halt ? 'Wechsel starten' : 'Wechsel anhalten'); };
  wahl.forEach((w, i) => w.onclick = () => zeige(i)); pause.onclick = () => { halt = !halt; knopf(); stand(); };
  const text = $('.held-autos', bue); for (const e of ['mouseenter', 'focusin']) text.addEventListener(e, () => { kurz = true; stand(); }); for (const e of ['mouseleave', 'focusout']) text.addEventListener(e, () => { kurz = false; stand(); });
  document.addEventListener('visibilitychange', stand); knopf(); stand(); addEventListener('load', () => { $('img', bilder[1]).loading = 'eager'; });
}

// Scroll-Szene
const sz = $('[data-szene]');
if (sz && !ruhig) {
  sz.classList.add('aktiv'); const teile = $$('[data-teil]', sz); let wartet = false, vorher = -1;
  const lauf = () => { wartet = false; const r = sz.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = klemm(-r.top / (r.height - innerHeight), 0, 1), i = Math.min(teile.length - 1, Math.floor(p * teile.length)); sz.style.setProperty('--p', p.toFixed(4)); if (i !== vorher) { vorher = i; teile.forEach((t, j) => { t.classList.toggle('an', j === i); t.classList.toggle('vorbei', j < i); }); } };
  const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(lauf); } }; addEventListener('scroll', ruf, { passive: true }); addEventListener('resize', ruf); lauf();
}

// Bewertungen schieben
const schiene = $('[data-schiene]');
if (schiene) { const k = $$('[data-schieb]'), rand = () => { k[0].disabled = schiene.scrollLeft < 5; k[1].disabled = schiene.scrollLeft > schiene.scrollWidth - schiene.clientWidth - 5; }; k.forEach(b => b.onclick = () => schiene.scrollBy({ left: +b.dataset.schieb * (schiene.firstElementChild.offsetWidth + 24), behavior: sanft })); schiene.addEventListener('scroll', rand, { passive: true }); rand(); }

// Fahrzeugfoto wandert von der Karte in die Detailseite
document.addEventListener('click', e => { const a = e.target.closest?.('.karte h3 a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; const g = $('.buehne img'); if (g) g.style.viewTransitionName = 'none'; $$('.karte-bild').forEach(b => b.style.viewTransitionName = ''); a.closest('.karte').querySelector('.karte-bild').style.viewTransitionName = 'fahrzeug'; });
addEventListener('pageshow', e => { if (e.persisted) { $$('.karte-bild').forEach(b => b.style.viewTransitionName = ''); const g = $('.buehne img'); if (g) g.style.viewTransitionName = ''; } });

for (const e of $$('[data-offen]')) { const o = geoeffnet(); if (o) { e.textContent = tx(o.text); e.classList.toggle('ist-offen', o.offen); } }

// Menü
const menue = $('.menue');
menue.onclick = () => { const a = document.body.classList.toggle('menue-offen'); menue.setAttribute('aria-expanded', a); };
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menue-offen')) { menue.click(); menue.focus(); } });

// Hell und dunkel, Sprache
const modusNeu = m => { document.documentElement.dataset.modus = m; $$('[data-modusknopf]').forEach(b => b.setAttribute('aria-pressed', m === 'dunkel')); $('meta[name=theme-color]').content = m === 'dunkel' ? '#131619' : '#ffffff'; };
modusNeu(document.documentElement.dataset.modus ?? 'hell'); window.modusBereit = true; // davor schaltet das kleine Skript im Seitenkopf
$$('[data-modusknopf]').forEach(b => b.onclick = () => { const m = document.documentElement.dataset.modus === 'dunkel' ? 'hell' : 'dunkel'; try { localStorage.setItem('modus', m); } catch {} document.startViewTransition && !ruhig ? document.startViewTransition(() => modusNeu(m)) : modusNeu(m); });
$$('a[data-sprache]').forEach(a => a.addEventListener('click', () => { a.href = a.href.split(/[?#]/)[0] + location.search + location.hash; }));
{ const d = $('.sprache'); document.addEventListener('click', e => { if (!d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', e => { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } }); }

// Hintergrundmusik: startet, sobald der Browser Ton erlaubt (meist ab dem ersten Klick), spielt auf der nächsten Seite weiter, Abschalten wird gemerkt
{ const b = $('[data-musik]'), LAUT = .35, lies = (s, k) => { try { return s.getItem(k); } catch { return null; } }, merk = (s, k, v) => { try { s.setItem(k, v); } catch {} };
  let ton, laedt, blende, an = lies(localStorage, 'musik') !== 'aus' && !navigator.connection?.saveData;
  const zeig = () => { const l = !!ton && !ton.paused; b.setAttribute('aria-pressed', l); b.classList.toggle('spielt', l); };
  const hole = () => laedt ??= fetch('/autoland-celle-demo/ton/hintergrund.m4a').then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(d => { ton = new Audio(URL.createObjectURL(d)); ton.loop = true; ton.volume = 0; ton.currentTime = +lies(sessionStorage, 'musik-stelle') || 0; ton.onplay = ton.onpause = zeig; }).catch(e => { laedt = null; throw e; });
  const lauter = () => { clearInterval(blende); blende = setInterval(() => { ton.volume = Math.min(LAUT, ton.volume + .01); if (ton.volume >= LAUT) clearInterval(blende); }, 60); };
  const spiel = async () => { try { await hole(); if (!an || document.hidden) return; await ton.play(); if (!an || document.hidden) return ton.pause(); weg(); lauter(); } catch {} };
  const klick = e => { if (!e.target.closest('a,[data-musik]')) spiel(); }, weg = () => document.removeEventListener('click', klick);
  b.hidden = false; b.onclick = () => { an = !(ton && !ton.paused); merk(localStorage, 'musik', an ? 'an' : 'aus'); if (an) spiel(); else { weg(); clearInterval(blende); ton.pause(); } };
  if (an) { document.addEventListener('click', klick); if (navigator.userActivation?.hasBeenActive || lies(sessionStorage, 'musik-lief')) spiel(); }
  document.addEventListener('visibilitychange', () => { if (!ton) return; if (document.hidden) ton.pause(); else if (an && lies(sessionStorage, 'musik-lief')) spiel(); });
  addEventListener('pagehide', () => { if (ton) { merk(sessionStorage, 'musik-stelle', ton.currentTime); if (an && ton.currentTime) merk(sessionStorage, 'musik-lief', '1'); ton.pause(); } }); addEventListener('pageshow', e => { if (e.persisted && ton && an) spiel(); });
}

// Einwilligung: Google Analytics lädt erst nach Zustimmung
const ck = $('.cookies'), lesen = () => { try { return JSON.parse(localStorage.getItem('einwilligung')); } catch { return null; } };
const analytics = () => { if (window.gtag || window.DEMO) return; const id = 'G-R008J7JWPD'; window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', id); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.append(s); };
if (lesen()?.statistik && !/^(localhost|127\.)/.test(location.hostname)) analytics();
if (!lesen()) ck.show();
$('form', ck).addEventListener('submit', e => {
  const v = e.submitter?.value; if (!v) return; const vorher = lesen()?.statistik, statistik = v === 'alle' || (v === 'auswahl' && $('[name=statistik]', ck).checked);
  localStorage.setItem('einwilligung', JSON.stringify({ statistik, am: new Date().toISOString() }));
  if (statistik && !/^(localhost|127\.)/.test(location.hostname)) analytics(); else if (vorher && !statistik) { for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (n.startsWith('_ga')) for (const d of ['', `;domain=.${location.hostname.replace(/^www\./, '')}`]) document.cookie = `${n}=;max-age=0;path=/${d}`; } location.reload(); }
});
$$('[data-cookies]').forEach(b => b.onclick = () => { if (b.dataset.cookies === 'reset') localStorage.removeItem('einwilligung'); $('[name=statistik]', ck).checked = !!lesen()?.statistik; if (!ck.open) ck.show(); $('button', ck).focus(); });

// Bewertungen, Dialoge
$$('[data-mehr]').forEach(b => b.onclick = () => { const m = b.previousElementSibling; m.hidden = !m.hidden; b.textContent = m.hidden ? tx('… weiterlesen') : ' ' + tx('weniger'); b.setAttribute('aria-expanded', !m.hidden); });
$$('[data-dialog]').forEach(b => b.onclick = () => $('#' + b.dataset.dialog).showModal());
$$('dialog.fenster, dialog.lupe').forEach(d => { $('.fenster-zu', d).onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
$('[data-drucken]')?.addEventListener('click', () => print());
$('[data-kopieren]')?.addEventListener('click', async e => { try { await navigator.clipboard.writeText(e.target.dataset.kopieren); e.target.textContent = tx('Link kopiert'); } catch { prompt(tx('Link zum Kopieren:'), e.target.dataset.kopieren); } });
$$('[data-team]').forEach(r => r.onchange = () => $$('.team li').forEach(l => l.hidden = !!r.value && l.dataset.bereich !== r.value));
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG') { if (i.srcset) { i.removeAttribute('srcset'); } i.closest('.karte-bild,.buehne,.daumen button')?.classList.add('ohne-bild'); } }, true);
$$('.karte-bild img,.buehne img,.daumen img').forEach(i => { if (i.currentSrc && i.complete && !i.naturalWidth) i.parentElement.classList.add('ohne-bild'); });
document.addEventListener('click', e => $$('.karte details[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));

// Galerie
const gal = $('[data-galerie]');
if (gal && $('.daumen', gal)) {
  const d = $$('.daumen button', gal), gross = $('.buehne img', gal), lupe = $('#lupe'), li = $('img', lupe); let n = 0;
  const zeige = i => { const richtung = i === n ? 0 : i > n ? 1 : -1; n = (i + d.length) % d.length; const b = d[n]; gross.parentElement.classList.remove('ohne-bild'); gross.src = b.dataset.g; if (!ruhig) gross.animate([{ opacity: .25, transform: `translateX(${richtung * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); gross.alt = gross.alt.replace(/\d+(?=\D+\d+\s*$)/, n + 1); $('.zaehler', gal).textContent = `${n + 1} / ${d.length}`; d.forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); const w = b.parentElement; w.scrollTo({ left: b.offsetLeft - w.clientWidth / 2 + b.clientWidth / 2, behavior: sanft }); if (lupe.open) { li.src = b.dataset.o; li.alt = gross.alt; } };
  d.forEach((b, i) => b.onclick = () => zeige(i)); $$('[data-gal]').forEach(b => b.onclick = () => zeige(n + +b.dataset.gal));
  $('.buehne', gal).onclick = () => { lupe.showModal(); zeige(n); };
  addEventListener('keydown', e => { if ((lupe.open || gal.contains(document.activeElement)) && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); zeige(n + (e.key === 'ArrowRight' ? 1 : -1)); } });
  for (const t of [$('.buehne', gal), lupe]) { let x; t.addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true }); t.addEventListener('touchend', e => { const w = e.changedTouches[0].clientX - x; if (Math.abs(w) > 45) zeige(n + (w < 0 ? 1 : -1)); }); }
}
$('[data-zurueck]')?.addEventListener('click', e => { if (document.referrer.startsWith(location.origin + pf('/autoland-celle-demo/fahrzeuge/')) && history.length > 1) { e.preventDefault(); history.back(); } });

// Reiter
$$('[role=tablist]').forEach(l => { const t = $$('[role=tab]', l), w = x => t.forEach(b => { const a = b === x; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !a; }); t.forEach((b, i) => { b.onclick = () => w(b); b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const x = t[(i + 1) % t.length]; w(x); x.focus(); } }; }); });

// Finanzierungsrechner
const fin = $('[data-finanz]');
if (fin) {
  const fuellen = r => r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min || 1) * 100}%`);
  const rechnen = () => { const w = k => +fin.elements[k].value, x = finanzierung({ preis: +fin.dataset.preis, soll: +fin.dataset.soll, anzahlung: w('anzahlung'), schluss: w('schluss'), monate: w('laufzeit') });
    for (const [k, t] of Object.entries({ laufzeit: w('laufzeit') + ' Monate', anzahlung: euro(w('anzahlung')), schluss: euro(x.schluss), rate: euro(x.rate, true), anz: euro(w('anzahlung'), true), raten: w('laufzeit'), sr: euro(x.schluss, true), netto: euro(x.netto, true), gesamt: euro(x.gesamt, true) })) $(`[data-aus="${k}"]`, fin).textContent = tx(t); };
  $$('input[type=range]', fin).forEach(r => { fuellen(r); r.oninput = () => { fuellen(r); rechnen(); }; });
  fin.onsubmit = e => e.preventDefault();
}

// Formulare
const setze = (f, n, w) => { const e = f?.elements[n]; if (e) e.value = w; };
$$('[data-anfrage]').forEach(a => a.addEventListener('click', () => { const f = $('[data-formular=fahrzeug]'), t = a.dataset.anfrage; setze(f, 'anfragetyp', t); f.elements.probefahrt.checked = t === 'Probefahrtanfrage'; f.elements.finanzierung.checked = t === 'Finanzierungsanfrage';
  if (t === 'Finanzierungsanfrage') { const w = k => $(`[data-aus="${k}"]`, fin).textContent, n = f.elements.Nachricht; n.value = n.value.split('\n\n' + tx('Meine Wunschfinanzierung:'))[0] + `\n\n${tx('Meine Wunschfinanzierung:')} ${w('laufzeit')}, ${tx('Anzahlung')} ${w('anzahlung')}, ${tx('Schlussrate')} ${w('schluss')}, ${tx('Rate')} ${w('rate')}`; } }));
$$('[data-stelle]').forEach(a => a.addEventListener('click', () => setze($('[data-formular=bewerbung]'), 'Bewerbungsbetreff', a.dataset.stelle)));
$$('[data-betreff]').forEach(a => a.addEventListener('click', () => setze($('[data-formular=service]'), 'anfragebetreff', a.dataset.betreff)));
for (const f of $$('.formular')) {
  f.noValidate = true; const m = $('.meldung', f), heute = new Date().toISOString().slice(0, 10); if (f.elements.Wunschtermin) f.elements.Wunschtermin.min = heute;
  const fehler = (n, t) => { const w = $(`[data-feld="${n}"]`, f); if (!w) return; $('.feldfehler', w)?.remove(); $$('input,select,textarea', w).forEach(i => t ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); if (t) w.insertAdjacentHTML('beforeend', `<small class="feldfehler">${esc(tx(t))}</small>`); };
  const pruefe = r => { let erster; const schon = new Set(); for (const i of $$('input,select,textarea', r)) { const n = i.closest('[data-feld]')?.dataset.feld; if (!n || schon.has(n)) continue; schon.add(n); const ok = i.checkValidity(); fehler(n, ok ? '' : i.type === 'checkbox' ? 'Bitte stimmen Sie der Verarbeitung zu.' : i.validity.typeMismatch ? 'Bitte prüfen Sie die E-Mail-Adresse.' : i.type === 'file' ? 'Bitte fügen Sie eine Datei hinzu.' : i.type === 'radio' || i.tagName === 'SELECT' ? 'Bitte wählen Sie eine Option.' : i.validity.patternMismatch ? 'Bitte nur Zahlen eingeben.' : i.validity.rangeUnderflow ? 'Bitte wählen Sie ein Datum ab heute.' : 'Bitte füllen Sie dieses Feld aus.'); if (!ok) erster ??= i; } erster?.focus(); return !erster; };
  for (const art of ['input', 'change']) f.addEventListener(art, e => { const n = e.target.closest('[data-feld]')?.dataset.feld; if (n && e.target.checkValidity()) fehler(n, ''); });
  let schritt = null;
  if ('schritte' in f.dataset) {
    const s = $$('[data-schritt]', f), k = $('[type=submit]', f), z = document.createElement('button'); z.type = 'button'; z.className = 'knopf zweit'; z.textContent = tx('Zurück'); k.before(z); const text = k.textContent;
    schritt = { n: 0, zeig(i) { this.n = i; s.forEach((x, j) => x.hidden = j !== i); z.hidden = !i; k.textContent = i < s.length - 1 ? tx('Weiter') : text; f.dispatchEvent(new CustomEvent('schritt', { detail: i })); }, get aktuell() { return s[this.n]; }, get letzter() { return this.n === s.length - 1; }, finde(n) { return s.findIndex(x => $(`[data-feld="${n}"]`, x)); } };
    z.onclick = () => schritt.zeig(schritt.n - 1); schritt.zeig(0); f.schritt = schritt; f.pruefe = pruefe;
  }
  f.onsubmit = async e => {
    e.preventDefault(); m.hidden = true;
    if (!pruefe(schritt ? schritt.aktuell : f)) return;
    if (schritt && !schritt.letzter) { schritt.zeig(schritt.n + 1); const l = $('legend', schritt.aktuell); l.tabIndex = -1; l.focus({ preventScroll: true }); if (f.getBoundingClientRect().top < 0) f.scrollIntoView({ behavior: sanft, block: 'start' }); return; }
    const k = $('[type=submit]', f), t = k.textContent; k.disabled = true; k.textContent = tx('Wird gesendet …');
    try {
      const r = window.DEMO ? new Response('{}') : await fetch(f.action, { method: 'POST', body: f.daten ? f.daten() : new FormData(f) }), a = await r.json().catch(() => ({}));
      if (r.ok) { const d = document.createElement('div'); d.className = 'danke'; d.tabIndex = -1; if (window.DEMO) f.dataset.danke = `${tx('Demo: So sieht die Bestätigung aus.')}|${tx('Ihre Angaben wurden nicht gesendet und nicht gespeichert.')}`; const [dt, dx] = (f.dataset.danke ?? `${tx('Vielen Dank, Ihre Nachricht ist angekommen.')}|${tx('Wir melden uns schnellstmöglich bei Ihnen.')}`).split('|'); d.innerHTML = `<h3>${esc(dt)}</h3><p>${esc(dx)}</p>`; f.dispatchEvent(new Event('gesendet')); f.replaceWith(d); d.focus(); return; }
      for (const [n, x] of Object.entries(a.felder ?? {})) fehler(n, x); const erstes = Object.keys(a.felder ?? {})[0]; if (schritt && erstes) schritt.zeig(Math.max(0, schritt.finde(erstes)));
      m.textContent = tx(a.fehler ?? 'Das hat leider nicht geklappt. Bitte rufen Sie uns an: 05141 / 279 69 33.');
    } catch { m.textContent = tx('Keine Verbindung. Bitte versuchen Sie es erneut oder rufen Sie uns an: 05141 / 279 69 33.'); }
    m.hidden = false; k.disabled = false; k.textContent = t;
  };
}

if ($('[data-formular=ankauf]')) import('./ankauf.js');

// Fahrzeugsuche
const laden = () => fetch('/autoland-celle-demo/daten/fahrzeuge.json').then(r => r.json());
const wort = n => tx(`${zahl(n)} Fahrzeug${n === 1 ? '' : 'e'}`);
const zaehlen = (l, f) => l.reduce((m, v) => m.set(f(v), (m.get(f(v)) ?? 0) + 1), new Map());
const nam = (k, w) => k === 'marke' ? marke(w) : k === 'mwst' ? `MwSt. ${w === 'true' ? '' : 'nicht '}ausweisbar` : w;
const kurz = $('[data-schnellsuche]');
if (kurz) laden().then(autos => {
  const neu = () => { const q = new URLSearchParams(new FormData(kurz)); for (const s of $$('[data-schnell]', kurz)) { const k = s.dataset.schnell, w = s.value, z = zaehlen(filtern(autos, q, k), LISTEN[k]); for (const o of s.options) if (o.value) { const n = z.get(o.value) ?? 0; o.textContent = tx(`${nam(k, o.value)} (${n})`); o.hidden = o.disabled = !n && o.value !== w; } } $('[data-anzahl]', kurz).textContent = wort(filtern(autos, q).length); };
  kurz.onchange = e => { if (e.target.name === 'marke[]') kurz.elements['modell[]'].value = ''; neu(); }; neu();
  kurz.onsubmit = e => { e.preventDefault(); const q = new URLSearchParams([...new FormData(kurz)].filter(x => x[1])); location.href = pf('/autoland-celle-demo/fahrzeuge/') + (q.size ? '?' + q : ''); };
});
const suche = $('[data-suche]');
if (suche) laden().then(autos => {
  const f = $('.filter'), liste = $('[data-liste-fahrzeuge]'), sort = $('[data-sort]');
  const ALT = { PETROL: 'Benzin', DIESEL: 'Diesel', HYBRID: 'Hybrid', AUTOMATIC_GEAR: 'Automatik', MANUAL_GEAR: 'Schaltgetriebe', Cabrio: 'Cabrio/Roadster', 'Sport/Coupe': 'Sportw. / Coupé' };
  let q = new URLSearchParams(location.search); if (!location.search && suche.dataset.preset) q = new URLSearchParams(suche.dataset.preset);
  q = new URLSearchParams([...q].filter(x => x[1]).map(([k, v]) => [k, ALT[v] ?? v]));
  const seite = () => Math.max(0, +q.get('p') || 0);
  const ausForm = () => { const n = new URLSearchParams([...new FormData(f)].filter(([k, v]) => v && !(k === 'ptype' && v === 'b'))); if (sort.value !== 'pra') n.set('fso', sort.value); return n; };
  function zeichnen({ url = true, hoch = false } = {}) {
    const t = filtern(autos, q).sort(SORTIERUNG[q.get('fso')]?.[1] ?? SORTIERUNG.pra[1]), seiten = Math.ceil(t.length / SEITENGROESSE), p = Math.min(seite(), Math.max(0, seiten - 1));
    const ptype = q.get('ptype') === 'f' ? 'f' : 'b'; f.elements.ptype.value = ptype; $('[data-bereich=pr]', f).hidden = ptype === 'f'; $('[data-bereich=fr]', f).hidden = ptype === 'b';
    for (const e of f.elements) { if (e.tagName === 'SELECT' && !e.dataset.einzel) e.value = q.get(e.name) ?? ''; if (e.name === 'features[]') e.checked = q.getAll('features[]').includes(e.value); if (e.name === 'ftxt' && document.activeElement !== e) e.value = q.get('ftxt') ?? ''; }
    sort.value = SORTIERUNG[q.get('fso')] ? q.get('fso') : 'pra';
    for (const [k, fn] of Object.entries(LISTEN)) { const g = q.getAll(k + '[]'), z = zaehlen(filtern(autos, q, k), fn), alle = [...new Set([...z.keys(), ...g])].filter(Boolean).sort((a, b) => k === 'modell' ? a.localeCompare(b, 'de', { numeric: true }) : (z.get(b) ?? 0) - (z.get(a) ?? 0));
      $(`[data-liste=${k}]`, f).innerHTML = th(alle.map(w => `<label><input type="checkbox" name="${k}[]" value="${esc(w)}"${g.includes(w) ? ' checked' : ''}><span>${esc(nam(k, w))}</span><small>${z.get(w) ?? 0}</small></label>`).join('')); }
    for (const [k, fn] of Object.entries(EINZEL)) { const s = f.elements[k], w = q.get(k) ?? '', z = zaehlen(filtern(autos, q, k), fn); s.innerHTML = th('<option value="">Alle</option>' + [...z].filter(x => x[0]).sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true })).map(([a, n]) => `<option value="${esc(a)}">${esc(nam(k, a))} (${n})</option>`).join('')); s.value = w; }
    $$('[name="features[]"]', f).forEach(i => { const n = t.reduce((s, v) => s + v.merkmale.includes(i.value), 0); i.closest('label').lastElementChild.textContent = n; i.disabled = !n && !i.checked; });
    $('[data-gefunden]').innerHTML = th(`<strong>${zahl(t.length)}</strong> Fahrzeug${t.length === 1 ? '' : 'e'} gefunden`); $('[data-anzahl]', f).textContent = tx(`${zahl(t.length)} Fahrzeug${t.length === 1 ? '' : 'e'} zeigen`);
    liste.innerHTML = th(t.slice(p * SEITENGROESSE, (p + 1) * SEITENGROESSE).map((v, i) => karte(v, i < 3)).join('') || '<div class="leer"><h2>Dazu haben wir gerade nichts auf dem Hof.</h2><p>Entfernen Sie einen Filter, oder sagen Sie uns, was Sie suchen.</p><p><a class="knopf" href="/autoland-celle-demo/beratung/">Suchwunsch mitteilen</a></p></div>');
    const EINH = { pr: euro, fr: w => euro(w) + ' mtl.', ez: w => 'EZ ' + w, km: w => zahl(w) + ' km', ps: w => w + ' kW' }, M = Object.assign({}, ...Object.values(MERKMALE));
    const chip = (k, v) => { const b = k.match(/^(pr|fr|ez|km|ps)(von|bis)$/); return b ? `${b[2] === 'von' ? 'ab' : 'bis'} ${EINH[b[1]](+v)}`.replace(/EZ ([\d.]+)/, 'EZ ' + v) : k === 'features[]' ? M[v]?.[0] ?? v : k === 'ftxt' ? `„${v}“` : k === 'door' ? v + ' Türen' : k === 'seat' ? v + ' Sitze' : nam(k.replace('[]', ''), v); };
    const c = [...q].filter(([k, v]) => v && !['ptype', 'fso', 'p', 's', 'nutz'].includes(k));
    if (url || hoch) $$('.karte', liste).forEach((k, i) => { k.classList.add('neu'); k.style.setProperty('--i', i); });
    $('[data-chips]').innerHTML = th(c.map(([k, v]) => `<button type="button" data-k="${esc(k)}" data-v="${esc(v)}" aria-label="Filter ${esc(chip(k, v))} entfernen">${esc(chip(k, v))}</button>`).join('') + (c.length > 1 ? '<button type="button" data-alle>Alle entfernen</button>' : ''));
    $('[data-blaettern]').innerHTML = seiten < 2 ? '' : th([...Array(seiten).keys()].filter(i => !i || i === seiten - 1 || Math.abs(i - p) < 3).map((i, x, a) => { const u = new URLSearchParams(q); i ? u.set('p', i) : u.delete('p'); return `${x && i - a[x - 1] > 1 ? '<span>…</span>' : ''}<a href="?${esc(u.toString())}" data-p="${i}" aria-label="Seite ${i + 1}"${i === p ? ' aria-current="page"' : ''}>${i + 1}</a>`; }).join(''));
    if (url) history.pushState(null, '', pf('/autoland-celle-demo/fahrzeuge/') + (q.size ? '?' + q : '')); if (hoch) $('.treffer').scrollIntoView({ behavior: sanft });
  }
  zeichnen({ url: false });
  let uhr; f.addEventListener('input', e => { if (e.target.type !== 'search') return; clearTimeout(uhr); uhr = setTimeout(() => { q = ausForm(); zeichnen(); }, 250); });
  f.addEventListener('change', e => { if (e.target.type === 'search') return; if (e.target.name === 'marke[]') { const ok = new Set(autos.filter(v => { const m = new FormData(f).getAll('marke[]'); return !m.length || m.includes(v.marke); }).map(v => v.modell)); $$('[name="modell[]"]', f).forEach(i => { if (!ok.has(i.value)) i.checked = false; }); } const n = e.target.name, w = e.target.value; q = ausForm(); zeichnen(); f.querySelector(`[name="${n}"][value="${CSS.escape(w)}"]`)?.focus({ preventScroll: true }); });
  sort.onchange = () => { q = ausForm(); zeichnen(); };
  const zu = () => { document.body.classList.remove('filter-offen'); $('.filter-auf').focus(); };
  f.onsubmit = e => { e.preventDefault(); zu(); $('.treffer').scrollIntoView({ behavior: sanft }); };
  $('.filter-auf').onclick = () => { document.body.classList.add('filter-offen'); $('.filter-zu').focus(); }; $('.filter-zu').onclick = zu;
  const reset = () => { q = new URLSearchParams(); zeichnen(); }; $('[data-reset]').onclick = reset;
  $('[data-chips]').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('alle' in b.dataset) return reset(); q = new URLSearchParams([...q].filter(([k, v]) => k !== 'p' && !(k === b.dataset.k && v === b.dataset.v))); zeichnen(); };
  $('[data-blaettern]').onclick = e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); +a.dataset.p ? q.set('p', a.dataset.p) : q.delete('p'); zeichnen({ hoch: true }); };
  addEventListener('popstate', () => { q = new URLSearchParams(location.search); if (!location.search && location.pathname !== pf('/autoland-celle-demo/fahrzeuge/')) q = new URLSearchParams(suche.dataset.preset); zeichnen({ url: false }); });
});
