// Übersetzung für Build und Browser. Deutsch ist die Quelle; Wörterbücher liegen in sprachen/*.txt.
// Schlüssel: # steht für Zahlen, Wochentage und „Zitate“, * für beliebigen Text (wird selbst nachgeschlagen).
export const SPRACHEN = [['de', 'Deutsch', 'de_DE'], ['en', 'English', 'en_GB'], ['fr', 'Français', 'fr_FR'], ['nl', 'Nederlands', 'nl_NL'], ['da', 'Dansk', 'da_DK'], ['es', 'Español', 'es_ES'], ['ru', 'Русский', 'ru_RU']];
const TRENNER = { en: [',', '.'], fr: ['\u202f', ','], ru: ['\u00a0', ','] }, MARKE = /„[^“]*“|\b(?:Sonn|Mon|Diens|Donners|Frei|Sams)tag\b|\bMittwoch\b|\d+(?:[.,:/]\d+)*/g;
const ab = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), zu = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function uebersetzer(L, W, fehlt) {
  if (L === 'de') return { tx: s => s, th: h => h, pf: p => p };
  const [T, K] = TRENNER[L] ?? ['.', ','], basis = globalThis.BASIS ?? '';
  const zahlen = s => s.replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+/g, z => z.replace(/[.,]/g, c => c === '.' ? T : K));
  const muster = Object.keys(W).filter(k => k.includes('*')).sort((a, b) => b.length - a.length).map(k => [new RegExp('^' + k.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), W[k]]);
  const suche = s => {
    if (Object.hasOwn(W, s)) return W[s];
    if (/^[\d.,\s/:–-]*\s?(€|km|%|kW|l\/100 ?km|g\/km|kWh\/100 ?km)?$/.test(s)) return zahlen(s);
    const t = s.match(MARKE); if (t) { const k = s.replace(MARKE, '#'); if (k !== '#' && Object.hasOwn(W, k)) { let i = 0; return W[k].replace(/#/g, () => { const x = t[i++]; return Object.hasOwn(W, x) ? W[x] : zahlen(x); }); } }
    const code = s.match(/^((?=[A-Z]?\d)[0-9A-Z]{3,5}) (\D.+)$/); if (code) { const x = suche(code[2]); if (x != null) return `${code[1]} ${x}`; }
    if (s.endsWith(',')) { const x = suche(s.slice(0, -1)); return x == null ? null : x + ','; }
    if (s.includes(' | ')) { const x = s.split(' | ').map(y => [suche(y), y]); return x.some(y => y[0] != null) ? x.map(y => y[0] ?? y[1]).join(' | ') : null; }
    for (const [r, z] of muster) { const m = s.match(r); if (m) { let i = 1; return z.replace(/\*/g, () => { const x = m[i++]; return suche(x) ?? x; }); } }
    const kl = s.match(/^(.+) \((.+)\)$/); if (kl) { const a = suche(kl[1]), b = suche(kl[2]); if (a != null && /\p{L}/u.test(a) || b != null && /\p{L}/u.test(b)) return `${a ?? kl[1]} (${b ?? kl[2]})`; }
    const i = s.lastIndexOf(', '); if (i > 0) { const b = suche(s.slice(i + 2)); if (b != null && s.length < 60) return `${suche(s.slice(0, i)) ?? s.slice(0, i)}, ${b}`; }
    return null;
  };
  const tx = s => { s = String(s); if (s.includes('\n')) return s.split('\n').map(tx).join('\n'); const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2]) return s; const k = m[2].replace(/[ \t\u00a0]+/g, ' '), x = suche(k); if (x == null) fehlt?.(k); return m[1] + (x ?? m[2]) + m[3]; };
  const pf = p => { const ohne = basis && p.startsWith(basis + '/') ? p.slice(basis.length) : p; return /^\/(?!\/)/.test(ohne) && !/^\/(bilder|fonts|js|daten|api|fahrzeuge-bilder)\/|^\/[^/?#]+\.(?!html)\w+/.test(ohne) ? `${basis}/${L}${ohne}` : p; };
  const attr = w => zu(tx(ab(w)));
  function th(html) {
    const t = html.split(/(<!--[^]*?-->|<(?:script|style)\b[^]*?<\/(?:script|style)>|<[^>]*>)/); let deutsch = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i]; if (!x) continue;
      if (i % 2 === 0) { if (!deutsch && /\S/.test(x)) t[i] = zu(tx(ab(x))).replace(/&quot;/g, '"'); continue; }
      if (x === '<!--de-->') deutsch = true; else if (x === '<!--/de-->') deutsch = false;
      if (/^<(!|\/|script|style)/.test(x)) continue;
      let y = x;
      if (!/ hreflang=/.test(y)) y = y.replace(/ (href|action)="(\/[^"]*)"/g, (_, a, p) => ` ${a}="${pf(p)}"`);
      if (!deutsch) {
        y = y.replace(/ (alt|title|aria-label|placeholder|data-betreff)="([^"]+)"/g, (_, a, w) => ` ${a}="${attr(w)}"`).replace(/ data-danke="([^"]+)"/, (_, w) => ` data-danke="${w.split('|').map(attr).join('|')}"`);
        if (/^<meta (name="description"|property="og:(title|description)")/.test(y)) y = y.replace(/ content="([^"]+)"/, (_, w) => ` content="${attr(w)}"`);
        if (/^<option(?![^>]* value=)/.test(y)) y = y.replace('<option', `<option value="${t[i + 1]}"`);
        if (/^<input type="(submit|button)"/.test(y)) y = y.replace(/ value="([^"]+)"/, (_, w) => ` value="${attr(w)}"`);
      }
      t[i] = y;
    }
    return t.join('');
  }
  return { tx, th, pf };
}
export const L = typeof document === 'undefined' ? 'de' : document.documentElement.lang;
export const { tx, th, pf } = uebersetzer(L, L === 'de' ? {} : (await import(`./sprache/${L}.js`)).default);
