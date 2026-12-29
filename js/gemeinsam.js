// Von Build (Node) und Browser gemeinsam genutzt.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const euro = (n, cent = false) => n.toLocaleString('de-DE', { minimumFractionDigits: cent ? 2 : 0, maximumFractionDigits: cent ? 2 : 0 }) + ' €';
export const zahl = n => n.toLocaleString('de-DE');
export const prozent = n => n.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' %';

export const SOLLZINS = 6.78, EFFZINS = 6.99;
/** Monatsrate eines Kredits mit Schlussrate; auf ganze Euro gerundet wie im bisherigen System. */
export function finanzierung({ preis, anzahlung, schluss, monate, soll = SOLLZINS }) {
  const netto = Math.max(0, preis - anzahlung), i = soll / 1200;
  const s = Math.min(schluss, netto), q = (1 + i) ** -monate;
  const rate = Math.round((netto - s * q) * i / (1 - q));
  return { rate, netto, schluss: s, gesamt: rate * monate + s };
}
export const BANKTEXT = 'Repräsentatives Beispiel: Vorstehende Angaben stellen zugleich das 2/3-Beispiel gem. § 17 Abs. 4 PAngV dar. Ein Finanzierungsangebot der Creditplus Bank AG (Darlehensgeber), Augustenstraße 7, 70178 Stuttgart. Bonität vorausgesetzt. Angaben inkl. MwSt.';

const NAMEN = { AUDI: 'Audi', 'MERCEDES-BENZ': 'Mercedes-Benz', 'LAND ROVER': 'Land Rover', MAYBACH: 'Maybach', PORSCHE: 'Porsche', OPEL: 'Opel' };
export const marke = m => NAMEN[m] ?? m;

export function finTabelle(v) {
  const f = v.fin;
  return `<table class="fin"><tbody>${[
    ['Mtl. Finanzierungsrate', euro(f.rate, true)], ['Effektiver Jahreszins', prozent(f.eff)], ['Sollzins gebunden p. a.', prozent(f.soll)],
    ['Vertragslaufzeit', f.monate + ' Monate'], ['Anzahlung', euro(f.anzahlung, true)], ['Jährliche Fahrleistung', '10.000 km'],
    ['Schlussrate', euro(f.schluss, true)], ['Bruttokreditbetrag', euro(f.rate * f.monate + f.schluss, true)], ['Nettokreditbetrag', euro(v.preis - f.anzahlung, true)],
  ].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table><p class="klein">${BANKTEXT}</p>`;
}
const emi = s => s.replace(/(\d)\.(\d)/g, '$1,$2').replace('100km', '100 km');
export function karte(v, eager = false) {
  const [k, g] = v.bild, name = `${marke(v.marke)} ${v.modell}`;
  return `<article class="karte">
<div class="karte-bild">${k ? `<img src="${esc(k)}"${g ? ` srcset="${esc(k)} 450w, ${esc(g)} 900w" sizes="(min-width:1200px) 380px, (min-width:700px) 46vw, 92vw"` : ''} width="450" height="296" alt="${esc(name)}, ${esc(v.farbe)}" ${eager ? '' : 'loading="lazy"'}>` : ''}</div>
<div class="karte-text">
<h3><a href="${esc(v.pfad)}">${esc(name)}</a></h3>
<p class="karte-titel">${esc(v.titel)}</p>
<p class="karte-daten"><span>${[`EZ ${v.ez}`, `${zahl(v.km)} km`, `${v.ps} PS (${v.kw} kW)`, v.kraftstoff, v.getriebe, v.typ].map(x => `<b>${esc(x)}</b>`).join(' ')}</span></p>
<div class="karte-preis"><p><strong>${euro(v.preis)}</strong><span>MwSt. ${v.mwst ? '' : 'nicht '}ausweisbar</span></p>
<details><summary><strong>${euro(v.fin.rate)}</strong><span>z. B. mtl. Rate</span></summary><div class="fin-pop">${finTabelle(v)}</div></details></div>
<p class="warnung">Achtung! Kreditaufnahme kostet Geld.</p>
${v.emission.length ? `<dl class="emission">${v.emission.map(([a, b]) => `<div><dt>${esc(a.replace('Kraftstoffverbr.', 'Verbrauch').replace('CO2', 'CO₂'))}${/verbr/i.test(a) ? '<sup>1</sup>' : /Emission/.test(a) ? '<sup>2</sup>' : ''}</dt><dd>${esc(emi(b))}</dd></div>`).join('')}</dl>` : ''}
</div></article>`;
}

/** Suchkriterien; Parameternamen wie auf der bisherigen Website, damit alte Links weiter funktionieren. */
export const MERKMALE = {
  'Komfort und Multimedia': { android: ['Android Auto', /android/i], carplay: ['Apple CarPlay', /car ?play/i], bluetooth: ['Bluetooth', /bluetooth/i], bordcomp: ['Bordcomputer', /bord-?computer/i], elfenster: ['Elektr. Fensterheber', /fensterheber/i], elsitze: ['Elektr. Sitzverstellung', /elektrische sitze|sitzverstellung/i], freisprech: ['Freisprecheinrichtung', /freisprech/i], headup: ['Head-up-Display', /head-?up|\bHUD\b/i], klima: ['Klimaanlage', /klima/i], navi: ['Navigationssystem', /navi/i], einparkhilfe: ['PDC/Einparkhilfe', /einparkhilfe|\bPDC\b/i], sitzheizung: ['Sitzheizung', /sitzheizung|sitzhzg/i], standheiz: ['Standheizung', /standheizung/i], tempomat: ['Tempomat', /tempomat/i] },
  Innenausstattung: { leder: ['Lederausstattung', /\bleder(?!lenk)/i], nichtraucher: ['Nichtraucherfahrzeug', /nichtraucher/i], panorama: ['Panoramadach', /panorama/i], schiebedach: ['Schiebedach', /schiebedach/i], sportsitze: ['Sportsitze', /sportsitze/i] },
  Außenausstattung: { alufelgen: ['Alufelgen', /alu-?felgen/i], ahk: ['Anhängerkupplung', /anhängerkupplung|\bAHK\b/i], dachrel: ['Dachreling', /dachreling/i], metallic: ['Metallic-Lackierung', /metall?ic/i] },
  Technik: { allrad: ['Allrad (4WD)', /allrad|xdrive/i], esp: ['ESP', /\bESP\b/], partikelfilter: ['Rußpartikelfilter', /partikelfilter/i], servo: ['Servolenkung', /servolenkung/i], startstop: ['Start/Stop-Automatik', /start\/stop/i], traktion: ['Traktionskontrolle', /traktion/i] },
  Sicherheit: { abs: ['ABS', /\bABS\b/], airbag: ['Airbag', /airbag/i], beifairbag: ['Beifahrer-Airbag', /beifahrer-?airbag|weitere airbags/i], isofix: ['Isofix', /isofix/i], rearview: ['Rückfahrkamera', /kamera|360°/i], seitairbag: ['Seitenairbags', /seiten.*airbags/i], wegfahr: ['Wegfahrsperre', /wegfahrsperre/i], zentralv: ['Zentralverriegelung', /zentralverriegelung/i] },
  'Licht und Sicht': { kurvenlicht: ['Kurvenlicht', /kurvenlicht/i], led: ['LED-Scheinwerfer', /\bLED\b|adapled|laser/i], nebelsw: ['Nebelscheinwerfer', /nebelscheinwerfer/i], regensensor: ['Regensensoren', /regensensor/i], tagfahrlicht: ['Tagfahrlicht', /tagfahrlicht/i], xenon: ['Xenonscheinwerfer', /xenon/i] },
  Sonstiges: { garantie: ['Gebrauchtwagen-Garantie', /^garantie$/i], huneu: ['HU/AU neu', /hu\/au neu/i], scheckheft: ['Scheckheftgepflegt', /scheckheft/i], sportpaket: ['Sportpaket', /sportpaket/i] },
};
const jahr = v => +v.ez.slice(-4);
const wert = { pr: v => v.preis, fr: v => v.fin.rate, ez: jahr, km: v => v.km, ps: v => v.kw };
export const LISTEN = { condition: v => v.zustand, category: v => v.typ, marke: v => v.marke, modell: v => v.modell, fuel: v => v.kraftstoff, gear: v => v.getriebe, color: v => v.farbe };
export const EINZEL = { mwst: v => String(v.mwst), door: v => v.tueren, seat: v => v.sitze, abgas: v => v.norm };
/** q: URLSearchParams. ohne: Kriterium, das ignoriert wird (für Trefferzahlen je Option). */
export function filtern(autos, q, ohne) {
  const tests = [];
  for (const [k, f] of Object.entries(wert)) {
    if ((k === 'pr' && q.get('ptype') === 'f') || (k === 'fr' && q.get('ptype') !== 'f')) continue;
    const von = q.get(k + 'von'), bis = q.get(k + 'bis');
    if (von && ohne !== k + 'von') tests.push(v => f(v) >= +von);
    if (bis && ohne !== k + 'bis') tests.push(v => f(v) <= +bis);
  }
  for (const [k, f] of Object.entries(LISTEN)) { const w = q.getAll(k + '[]').filter(Boolean); if (w.length && ohne !== k) tests.push(v => w.includes(f(v))); }
  for (const [k, f] of Object.entries(EINZEL)) { const w = q.get(k); if (w && ohne !== k) tests.push(v => f(v) === w); }
  for (const m of q.getAll('features[]')) tests.push(v => v.merkmale.includes(m));
  const worte = (q.get('ftxt') ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (worte.length) tests.push(v => { const t = `${v.id} ${v.marke} ${v.modell} ${v.titel} ${v.farbe}`.toLowerCase(); return worte.every(w => t.includes(w)); });
  return autos.filter(v => tests.every(t => t(v)));
}
export const SORTIERUNG = { pra: ['Preis aufsteigend', (a, b) => a.preis - b.preis], prb: ['Preis absteigend', (a, b) => b.preis - a.preis], kma: ['Kilometer aufsteigend', (a, b) => a.km - b.km], kmb: ['Kilometer absteigend', (a, b) => b.km - a.km], psa: ['Leistung aufsteigend', (a, b) => a.kw - b.kw], psb: ['Leistung absteigend', (a, b) => b.kw - a.kw] };
export const SEITENGROESSE = 12;

// Öffnungszeiten inkl. gesetzlicher Feiertage in Niedersachsen
export const ZEITEN = { Verkauf: { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] }, Werkstatt: { 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17] } };
function feiertag(y, m, d) {
  if (['1-1', '5-1', '10-3', '10-31', '12-25', '12-26'].includes(`${m}-${d}`)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, n = Math.floor((a + 11 * h + 22 * l) / 451), t = h + l - 7 * n + 114;
  const ostern = Date.UTC(y, Math.floor(t / 31) - 1, (t % 31) + 1);
  return [-2, 1, 39, 50].includes(Math.round((Date.UTC(y, m - 1, d) - ostern) / 864e5));
}
export function geoeffnet(jetzt = new Date(), bereich = 'Verkauf') {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(jetzt).map(x => [x.type, +x.value]));
  const zeit = ts => { const d = new Date(ts); return feiertag(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()) ? null : ZEITEN[bereich][d.getUTCDay()]; };
  const heute = Date.UTC(p.year, p.month - 1, p.day), std = p.hour + p.minute / 60, z = zeit(heute), hh = n => String(n).padStart(2, '0') + ':00';
  if (z && std >= z[0] && std < z[1]) return { offen: true, text: `Heute geöffnet bis ${hh(z[1])} Uhr` };
  if (z && std < z[0]) return { offen: false, text: `Heute geöffnet ab ${hh(z[0])} Uhr` };
  for (let i = 1; i < 10; i++) { const n = zeit(heute + i * 864e5); if (n) return { offen: false, text: `Wieder geöffnet ${i === 1 ? 'morgen' : ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][new Date(heute + i * 864e5).getUTCDay()]} ab ${hh(n[0])} Uhr` }; }
}
