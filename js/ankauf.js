// Fahrzeugbewertung: macht aus dem Ankaufsformular ein geführtes Tool. Ohne JavaScript bleibt das normale Formular nutzbar.
import { tx } from './sprache.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const f = $('[data-formular=ankauf]'), e = f.elements, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODELLE = {
  BMW: '1er 116i 118d 118i 120d 120i M135i 2er 218i 220d M240i 3er 318d 318i 320d 320e 320i 330d 330e 330i M340d M340i 4er 420d 420i 430i M440i 5er 520d 520i 530d 530e 530i 540i 7er 740d X1 X2 X3 X4 X5 X6 X7 Z4 i3 i4 i5 i7 iX iX1 iX3 M2 M3 M4 M5 M8 XM',
  'Mercedes-Benz': 'A-Klasse B-Klasse C-Klasse C_200 C_220_d CLA CLE CLS E-Klasse E_220_d EQA EQB EQC EQE EQS G-Klasse GLA GLB GLC GLE GLS S-Klasse SL SLK V-Klasse Vito Sprinter',
  Audi: 'A1 A3 A4 A5 A6 A7 A8 Q2 Q3 Q4_e-tron Q5 Q7 Q8 e-tron R8 RS3 RS6 S3 S4 TT', VW: 'Arteon Caddy Golf Golf_GTI ID.3 ID.4 ID.5 ID.7 Multivan Passat Polo Sharan T-Cross T-Roc T6 T7 Tiguan Touareg Touran Transporter up!',
  MINI: 'Cabrio Clubman Cooper Cooper_S Countryman John_Cooper_Works One', Porsche: '718_Boxster 718_Cayman 911 Cayenne Macan Panamera Taycan', Opel: 'Adam Astra Combo Corsa Crossland Grandland Insignia Meriva Mokka Vivaro Zafira',
  Ford: 'EcoSport Fiesta Focus Galaxy Kuga Mondeo Mustang Puma Ranger S-Max Tourneo Transit', 'Škoda': 'Enyaq Fabia Kamiq Karoq Kodiaq Octavia Rapid Scala Superb Yeti', Seat: 'Alhambra Arona Ateca Ibiza Leon Tarraco', Volvo: 'C40 EX30 S60 S90 V40 V60 V90 XC40 XC60 XC90', Toyota: 'Auris Aygo C-HR Corolla Hilux Prius Proace RAV4 Yaris',
};
const punkt = w => { const n = String(w).replace(/\D/g, '').slice(0, 7); return n ? Number(n).toLocaleString('de-DE') : ''; }, wert = n => e[n]?.value?.trim() ?? '';

// Marke und Modell
const liste = document.createElement('datalist'); liste.id = 'modelle'; f.append(liste); e.Modell.setAttribute('list', 'modelle'); e.Marke.autocomplete = e.Modell.autocomplete = 'off';
const marken = $$('[data-marke]', f);
const markeNeu = () => { const w = wert('Marke').toLowerCase(), b = marken.find(b => b.dataset.marke.toLowerCase() === w); marken.forEach(x => x.setAttribute('aria-pressed', x === b)); liste.innerHTML = (MODELLE[b?.dataset.marke] ?? '').split(' ').filter(Boolean).map(m => `<option value="${m.replaceAll('_', ' ')}">`).join(''); };
marken.forEach(b => b.onclick = () => { if (wert('Marke') !== b.dataset.marke) e.Modell.value = ''; e.Marke.value = b.dataset.marke; e.Marke.dispatchEvent(new Event('input', { bubbles: true })); e.Modell.focus(); });

// Zahlen mit Tausenderpunkten, Kilometerregler
const regler = $('[data-regler]', f), reglerNeu = () => { regler.value = wert('kilometer').replace(/\D/g, '') || 0; regler.style.setProperty('--p', `${regler.value / regler.max * 100}%`); };
$$('[data-zahl]', f).forEach(i => i.addEventListener('input', () => { if (!/^[\d. ]*$/.test(i.value)) return; const rechts = i.value.length - i.selectionStart; i.value = punkt(i.value); const p = Math.max(0, i.value.length - rechts); i.setSelectionRange(p, p); }));
regler.oninput = () => { e.kilometer.value = punkt(regler.value); regler.style.setProperty('--p', `${regler.value / regler.max * 100}%`); e.kilometer.dispatchEvent(new Event('change', { bubbles: true })); };

// Fahrzeugskizze: die Flächen schalten die echten Auswahlkästchen
const flaechen = $$('[data-stelle]', f), kasten = n => $$('[name=Schadenstellen]', f).find(k => k.value === n), stellen = () => $$('[name=Schadenstellen]:checked', f).map(k => k.value);
const skizzeNeu = () => { flaechen.forEach(p => p.classList.toggle('an', kasten(p.dataset.stelle).checked)); $('[data-stellen]', f).textContent = stellen().filter(s => flaechen.some(p => p.dataset.stelle === s)).map(tx).join(', ') || tx('Keine Stelle markiert'); };
flaechen.forEach(p => { p.onclick = () => kasten(p.dataset.stelle).click(); const k = kasten(p.dataset.stelle); k.onfocus = () => p.classList.toggle('fokus', k.matches(':focus-visible')); k.onblur = () => p.classList.remove('fokus'); });

// Fotos: feste Motive, Ablegen per Maus, große Bilder werden vor dem Senden verkleinert
const MOTIVE = ['Vorne schräg', 'Hinten schräg', 'Innenraum', 'Tacho', 'Schäden', 'Fahrzeugschein'], MEHR = 'Mehrere Fotos auf einmal wählen', MAX = 12, fotos = new Map();
const feld = $('[data-feld=Fotos]', f), datei = e.Fotos, raster = document.createElement('div'); raster.className = 'fotos'; datei.after(raster); datei.classList.add('versteckt'); datei.tabIndex = -1; let ziel = null, arbeitet = 0;
const melde = t => { $('.feldfehler', feld)?.remove(); if (t) { const s = document.createElement('small'); s.className = 'feldfehler'; s.setAttribute('role', 'alert'); s.textContent = tx(t); feld.append(s); } };
const zeichne = () => {
  const plaetze = [...MOTIVE, ...[...fotos.keys()].filter(k => !MOTIVE.includes(k))]; if (fotos.size < MAX) plaetze.push(MEHR);
  raster.replaceChildren(...plaetze.map(m => { const x = fotos.get(m), d = document.createElement('div'); d.className = 'foto' + (x ? ' voll' : m === MEHR ? ' mehr' : '');
    const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { ziel = m; datei.multiple = m === MEHR; datei.click(); }; b.setAttribute('aria-label', x ? `${tx(m)}: ${tx('Foto ersetzen')}` : m === MEHR ? tx(m) : `${tx(m)}: ${tx('Foto hinzufügen')}`);
    if (x?.url) { const i = new Image(); i.src = x.url; i.alt = ''; b.append(i); } const t = document.createElement('span'); t.textContent = x && !x.url ? x.file.name : tx(m); b.append(t); d.append(b);
    if (x) { const w = document.createElement('button'); w.type = 'button'; w.className = 'foto-weg'; w.textContent = '×'; w.setAttribute('aria-label', `${tx(m)}: ${tx('Foto entfernen')}`); w.onclick = () => { if (x.url) URL.revokeObjectURL(x.url); fotos.delete(m); melde(''); zeichne(); uebersicht(); }; d.append(w); } return d; }));
};
const verkleinern = async d => {
  const pdf = /\.pdf$/i.test(d.name), gut = /\.(jpe?g|png|gif|pdf)$/i.test(d.name);
  if (!gut && !d.type.startsWith('image/')) throw Error(`„${d.name}“ hat kein erlaubtes Format.`);
  if (!pdf && !/\.gif$/i.test(d.name)) try {
    const b = await createImageBitmap(d, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close();
    const x = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); if (x) return new File([x], d.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {}
  if (!gut) throw Error(`„${d.name}“ kann hier nicht gelesen werden. Bitte als JPG oder PNG wählen.`);
  if (d.size > 6e6) throw Error(`„${d.name}“ ist größer als 6 MB.`);
  return d;
};
const aufnehmen = async (dateien, motiv) => {
  melde(''); arbeitet++; raster.setAttribute('aria-busy', 'true'); let fehl = '';
  for (const d of dateien) try {
    const x = await verkleinern(d); let m = motiv && motiv !== MEHR ? motiv : /\.pdf$/i.test(x.name) && !fotos.has('Fahrzeugschein') ? 'Fahrzeugschein' : null; motiv = null;
    if (!m) { let n = 1; while (fotos.has(`Foto ${n}`)) n++; m = `Foto ${n}`; }
    if (!fotos.has(m) && fotos.size >= MAX) throw Error(`Mehr als ${MAX} Fotos sind nicht möglich.`);
    if (fotos.get(m)?.url) URL.revokeObjectURL(fotos.get(m).url); fotos.set(m, { file: x, url: /\.pdf$/i.test(x.name) ? '' : URL.createObjectURL(x) });
  } catch (x) { fehl = x.message; }
  if (!--arbeitet) raster.removeAttribute('aria-busy'); zeichne(); uebersicht(); melde(fehl);
};
datei.addEventListener('change', x => { x.stopPropagation(); const l = [...datei.files]; datei.value = ''; if (l.length) aufnehmen(l, ziel); ziel = null; });
for (const a of ['dragenter', 'dragover']) feld.addEventListener(a, x => { x.preventDefault(); feld.classList.add('drueber'); }); for (const a of ['dragleave', 'drop']) feld.addEventListener(a, x => { x.preventDefault(); if (a === 'drop' || !feld.contains(x.relatedTarget)) feld.classList.remove('drueber'); });
feld.addEventListener('drop', x => aufnehmen([...x.dataTransfer.files]));
f.daten = () => { const d = new FormData(f); d.delete('Fotos'); for (const [m, x] of fotos) d.append('Fotos', x.file, `${m} - ${x.file.name}`); return d; };

// Übersicht, die beim Ausfüllen mitwächst
const ueb = $('[data-uebersicht]'), wa = $('[data-wa]'), waBasis = wa.href;
const angaben = () => { const j = wert('EZJahr'), m = wert('EZMonat'); return [['Erstzulassung', j && (m && /^\d/.test(j) ? `${m}/${j}` : j)], ['Kilometerstand', wert('kilometer') && wert('kilometer') + ' km'], ['Kraftstoff', wert('Kraftstoff')], ['Getriebe', wert('Getriebe')], ['Vorbesitzer', wert('Vorbesitzer').replace(/ ?Vorbesitzer/, '').replace('Kein', 'Keine')], ['Scheckheft', wert('Scheckheftgepflegt')], ['Unfallfrei', wert('unfallfrei')], ['Schadenstellen', stellen().join(', ')], ['Fotos', fotos.size ? String(fotos.size) : ''], ['Preisvorstellung', wert('Preisvorstellung') && wert('Preisvorstellung') + ' €']].filter(x => x[1]).map(([k, w]) => [tx(k), k === 'Schadenstellen' ? stellen().map(tx).join(', ') : tx(w)]); };
const uebersicht = () => {
  const name = [wert('Marke'), wert('Modell')].filter(Boolean).join(' '), a = angaben(); ueb.hidden = !name; $('h2', ueb).textContent = name;
  const dl = $('dl', ueb), alt = new Map($$('div', dl).map(d => [d.firstChild.textContent, d]));
  for (const [k, w] of a) { let d = alt.get(k); if (!d) { d = document.createElement('div'); d.append(document.createElement('dt'), document.createElement('dd')); d.firstChild.textContent = k; if (!ruhig) d.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' }); } alt.delete(k); d.lastChild.textContent = w; dl.append(d); } alt.forEach(d => d.remove());
  wa.href = name ? `${waBasis}?text=${encodeURIComponent(`${tx('Guten Tag, ich möchte mein Auto verkaufen:')}\n${name}\n${a.filter(x => x[0] !== tx('Fotos')).map(x => x.join(': ')).join('\n')}`)}` : waBasis;
};

// Fortschritt und Schrittwechsel
const teile = $$('[data-schritt]', f), bahn = document.createElement('ol'); bahn.className = 'bahn'; bahn.innerHTML = ['Fahrzeug', 'Daten', 'Zustand', 'Fotos', 'Kontakt'].map(t => `<li><button type="button">${tx(t)}</button></li>`).join(''); f.prepend(bahn);
const punkte = $$('button', bahn); let war = 0, weit = 0;
const stand = i => { weit = Math.max(weit, i); punkte.forEach((b, j) => { b.disabled = j > weit; j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); b.classList.toggle('fertig', j < i); }); if (i !== war && !ruhig) teile[i].animate([{ opacity: 0, transform: `translateX(${i > war ? 44 : -44}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); war = i; };
f.addEventListener('schritt', x => { stand(x.detail); merke(); });
punkte.forEach((b, i) => b.onclick = () => { if (i <= f.schritt.n || f.pruefe(f.schritt.aktuell)) f.schritt.zeig(i); });

// Angaben zum Auto überstehen ein Neuladen in diesem Tab. Kontaktdaten, Kennzeichen und Fotos werden nicht gemerkt.
const MERKEN = ['Marke', 'Modell', 'EZMonat', 'EZJahr', 'kilometer', 'Kraftstoff', 'Getriebe', 'Vorbesitzer', 'Scheckheftgepflegt', 'unfallfrei', 'Preisvorstellung', 'Nachricht'], LAGER = 'ankauf';
const merke = () => { try { sessionStorage.setItem(LAGER, JSON.stringify({ ...Object.fromEntries(MERKEN.map(k => [k, wert(k)])), stellen: stellen(), bezug: e.bezug.value, schritt: Math.min(f.schritt.n, 3) })); } catch {} };
const alles = () => { markeNeu(); reglerNeu(); skizzeNeu(); uebersicht(); };
for (const a of ['input', 'change']) f.addEventListener(a, () => { alles(); merke(); });
f.addEventListener('gesendet', () => { try { sessionStorage.removeItem(LAGER); } catch {} });
const q = new URLSearchParams(location.search); let alt = {}; try { alt = JSON.parse(sessionStorage.getItem(LAGER)) ?? {}; } catch {}
if (q.get('Marke') && (q.get('Marke') !== alt.Marke || (q.get('Modell') && q.get('Modell') !== alt.Modell))) alt = {};
for (const k of MERKEN) { const w = q.get(k) || alt[k]; if (w) e[k].value = k === 'kilometer' ? punkt(w) : w; } (alt.stellen ?? []).forEach(s => { const k = kasten(s); if (k) k.checked = true; });
e.bezug.value = q.get('fuer') ? `Interesse an ${q.get('fuer')}` : alt.bezug ?? '';
zeichne(); alles(); f.schritt.zeig(alt.schritt || (wert('Marke') && wert('Modell') && q.get('Modell') ? 1 : 0)); merke();
if (location.search) history.replaceState(null, '', location.pathname + location.hash); // sonst überschreibt der Link beim Neuladen spätere Änderungen
if (q.get('Marke') && !q.get('Modell')) e.Modell.focus({ preventScroll: true });
f.classList.add('bereit');
