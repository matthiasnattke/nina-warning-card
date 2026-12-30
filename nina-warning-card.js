/* NINA Warning Card – official warnings (German NINA integration) for several places, merged.
   The same warning (same ID) is shown once with all affected places. Colour by severity, icon by type.
   MIT License – see LICENSE */
const NWC_VERSION = '1.2.0';
// English and German are built in. All other languages of Home Assistant are in nina-warning-card-lang.js (made from translations/*.json) and are loaded when needed.
const NWC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const NWC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const NWC_CARDS = new Set(), NWC_WAIT = {};
const NWC_LOAD = (l) => {
  if (NWC_WAIT[l]) return;
  NWC_WAIT[l] = import(new URL('./nina-warning-card-lang.js?v=' + NWC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    NWC_FORM[l] = x.NWC_FORM; NWC_I18N[l] = x.NWC_I18N;
    NWC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { NWC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('nina-warning-card: language file not loaded, texts stay in English', e));
};
const NWC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = NWC_ALIAS[w] || (NWC_CODES.includes(w) ? w : w.split('-')[0]);
  if (NWC_I18N[l]) return l;
  if (NWC_CODES.includes(l)) NWC_LOAD(l);
  return 'en';
};
const NWC_I18N = {
  en: { warning: 'Warning', sev: { minor: 'Minor', moderate: 'Moderate', severe: 'Severe', extreme: 'Extreme' }, from: 'from', until: 'until', today: 'today', tomorrow: 'tomorrow', clock: '', details: 'Details ›', none: (p) => `✅ No official warnings for ${p}` },
  de: { warning: 'Warnung', sev: { minor: 'Hinweis', moderate: 'Markant', severe: 'Unwetter', extreme: 'Extremes Unwetter' }, from: 'ab', until: 'bis', today: 'heute', tomorrow: 'morgen', clock: ' Uhr', details: 'Details ›', none: (p) => `✅ Keine amtlichen Warnungen für ${p}` },
};
// Sensor suffixes of the NINA integration in German and English installations; override with `keys:`.
const NWC_KEYS = {
  head: ['uberschrift', 'headline'], sender: ['absender', 'sender'], sev: ['schweregrad', 'severity'],
  start: ['start'], end: ['lauft_ab', 'expires', 'expiry'], url: ['weitere_informationen_url', 'more_information_url', 'more_info_url', 'web'],
};
const NWC_ATTR = { head: 'headline', sender: 'sender', sev: 'severity', start: 'start', end: 'expires', url: 'web' };
// Labels of the visual editor follow the language of the Home Assistant user.
const NWC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[NWC_LANG(el && el.hass)]; };
const NWC_FORM = {
  en: { places: 'Places', places_: 'The prefix is the part of the entity ID between binary_sensor.warning_ and _1', name: 'Name', prefix: 'Entity ID prefix', slots: 'Warning slots', show_empty: 'Also show when there are no warnings' },
  de: { places: 'Orte', places_: 'Der Anfang ist der Teil der Entitäts-ID zwischen binary_sensor.warning_ und _1', name: 'Name', prefix: 'Anfang der Entitäts-ID', slots: 'Warnplätze', show_empty: 'Auch ohne Warnungen anzeigen' },
};
// Places of the NINA integration: one per prefix, with the number of warning slots.
const nwcPlaces = (h) => {
  const o = {};
  Object.keys((h && h.states) || {}).forEach((i) => { const m = /^binary_sensor\.warning_(.+)_(\d+)$/.exec(i), e = h.entities && h.entities[i]; if (!m || (e && e.platform && e.platform !== 'nina')) return; const p = (o[m[1]] = o[m[1]] || { name: m[1].split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), prefix: m[1], slots: 0 }); p.slots = Math.max(p.slots, Number(m[2])); });
  return Object.values(o);
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let NWC_F = { n: 'en', t: {} }, NWC_L = null;
const NWC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === NWC_L) return; NWC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  NWC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const NWC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; NWC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
class NinaWarningCard extends HTMLElement {
  static getStubConfig(h) { const p = nwcPlaces(h); return { places: p.length ? p : [{ name: 'My town', prefix: '' }], show_empty: true }; }
  static getConfigForm() {
    const T = NWC_UI(NWC_FORM);
    return {
      schema: [
        { name: 'places', required: true, selector: { object: { multiple: true, label_field: 'name', description_field: 'prefix', fields: { name: { label: T.name, required: true, selector: { text: {} } }, prefix: { label: T.prefix, required: true, selector: { text: {} } }, slots: { label: T.slots, selector: { number: { mode: 'box', min: 1, max: 20 } } } } } } },
        { name: 'show_empty', selector: { boolean: {} } },
      ],
      computeLabel: (s) => T[s.name], computeHelper: (s) => T[s.name + '_'],
    };
  }
  setConfig(c) { if (!c || !Array.isArray(c.places) || !c.places.length) throw new Error('places is required'); this._c = c; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); NWC_A11Y(this, { hide: '.ic', more: (r, set) => r.querySelectorAll('a.mo').forEach((a) => set(a, 'aria-label', a.textContent.replace('›', '').trim() + ': ' + a.parentNode.querySelector('.hd').textContent)) }); }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }
  _keys(k) { const o = this._c.keys && this._c.keys[k]; return o ? [].concat(o) : NWC_KEYS[k]; }
  _ents() {
    const a = [];
    this._c.places.forEach((p) => { for (let i = 1; i <= (p.slots || 5); i++) { a.push('binary_sensor.warning_' + p.prefix + '_' + i); Object.keys(NWC_KEYS).forEach((k) => this._keys(k).forEach((s) => a.push('sensor.' + p.prefix + '_' + s + '_' + i))); } });
    return a;
  }
  set hass(h) { NWC_SYNC(h); this._h = h; const sig = this._ents().map((e) => { const s = h.states[e]; return s ? s.state + (s.attributes.id || '') : '-'; }).join('|') + NWC_LANG(h); if (sig === this._sig) return; this._sig = sig; this._render(); }
  _render() {
    const h = this._h, c = this._c, T = NWC_I18N[NWC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en';
    const S = (e) => h.states[e], ok = (s) => s && !['unknown', 'unavailable', ''].includes(s.state);
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const W = new Map();
    c.places.forEach((p) => {
      for (let i = 1; i <= (p.slots || 5); i++) {
        const b = S('binary_sensor.warning_' + p.prefix + '_' + i); if (!b || b.state !== 'on') continue;
        const g = (k) => { for (const suf of this._keys(k)) { const s = S('sensor.' + p.prefix + '_' + suf + '_' + i); if (ok(s)) return s.state; } const v = b.attributes[NWC_ATTR[k]]; return v != null && v !== '' ? String(v) : null; };
        const head = g('head') || T.warning, key = b.attributes.id || head;
        if (!W.has(key)) W.set(key, { head, sender: g('sender'), sev: (g('sev') || '').toLowerCase(), start: g('start'), end: g('end'), url: g('url'), places: [] });
        const w = W.get(key); if (!w.places.includes(p.name)) w.places.push(p.name);
      }
    });
    const SEV = { minor: ['#f2c94c', '#3a2f00'], moderate: ['#f2994a', '#3a1f00'], severe: ['#e5484d', '#fff'], extreme: ['#8e3fd6', '#fff'] }, RANK = { extreme: 4, severe: 3, moderate: 2, minor: 1 };
    const KIND = [[/gewitter|thunder/i, '⛈️'], [/sturm|orkan|wind|böen|storm|gust/i, '🌬️'], [/glätte|glatteis|eis|ice|icy/i, '🧊'], [/frost/i, '❄️'], [/schnee|snow/i, '🌨️'], [/regen|rain/i, '🌧️'], [/hitze|heat|uv/i, '🌡️'], [/nebel|fog/i, '🌫️'], [/hochwasser|flut|flood/i, '🌊'], [/brand|feuer|fire/i, '🔥']];
    const icon = (t) => (KIND.find((k) => k[0].test(t)) || [0, '⚠️'])[1];
    const short = (t) => String(t).replace(/^amtliche\s+(unwetter)?warnung\s+vor\s+/i, '').replace(/^(unwetter)?warnung\s+vor\s+/i, '');
    const nice = (t) => { const s = short(t); return s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s; };
    const fmt = (v) => { if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const now = new Date(), same = d.toDateString() === now.toDateString(), tom = new Date(now.getTime() + 864e5).toDateString() === d.toDateString(); return (same ? T.today + ' ' : tom ? T.tomorrow + ' ' : d.toLocaleDateString(loc, { weekday: 'short', day: '2-digit', month: '2-digit' }) + ' ') + d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', ...NWC_F.t }) + T.clock; };
    const list = [...W.values()].sort((a, b) => (RANK[b.sev] || 0) - (RANK[a.sev] || 0));
    const all = c.places.map((p) => p.name);
    if (!list.length) { this.shadowRoot.innerHTML = c.show_empty ? `<style>ha-card{padding:14px 16px;font-size:15px;color:var(--secondary-text-color)}</style><ha-card>${esc(T.none(all.join(' & ')))}</ha-card>` : ''; this.style.display = c.show_empty ? '' : 'none'; return; }
    this.style.display = '';
    const rows = list.map((w) => {
      const sv = SEV[w.sev] || SEV.moderate, lvl = T.sev[w.sev] || T.sev.moderate, where = w.places.join(' & ');
      const when = [w.start ? T.from + ' ' + fmt(w.start) : '', w.end ? T.until + ' ' + fmt(w.end) : ''].filter(Boolean).join(' · ');
      const url = w.url && /^https?:\/\//i.test(w.url) ? w.url : '';
      return `<div class="w" style="--bg:${sv[0]};--fg:${sv[1]}"><div class="ic">${icon(w.head)}</div><div class="tx"><div class="lv">${esc(lvl)}${w.sender ? ' · ' + esc(w.sender) : ''}</div><div class="hd">${esc(nice(w.head))}</div><div class="pl">📍 ${esc(where)}${when ? ' · ' + esc(when) : ''}</div></div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="mo">${T.details}</a>` : ''}</div>`;
    }).join('');
    this.shadowRoot.innerHTML = `<style>
ha-card{padding:0;display:flex;flex-direction:column;gap:8px;background:transparent;box-shadow:none;border:none}
.w{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:var(--bg);color:var(--fg);box-shadow:0 2px 10px rgba(0,0,0,.25);position:relative;overflow:hidden}
.w::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.08) 0 10px,transparent 10px 20px);pointer-events:none}
.ic{font-size:34px;line-height:1;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
.tx{flex:1;min-width:0}.lv{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;opacity:.85}
.hd{font-size:20px;font-weight:800;line-height:1.15;margin:1px 0 3px}.pl{font-size:13px;font-weight:600;opacity:.9}
.mo{flex:none;color:var(--fg);font-weight:700;font-size:13px;text-decoration:none;padding:7px 11px;border-radius:10px;background:rgba(0,0,0,.14);position:relative}
</style><ha-card>${rows}</ha-card>`;
  }
}
if (!customElements.get('nina-warning-card')) customElements.define('nina-warning-card', NinaWarningCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'nina-warning-card')) window.customCards.push({ type: 'nina-warning-card', name: 'NINA Warning Card', description: 'Official warnings (NINA) for several places, merged and coloured by severity', preview: true, documentationURL: 'https://github.com/matthiasnattke/nina-warning-card', getEntitySuggestion: (h, id) => { const all = nwcPlaces(h), p = all.find((x) => id.startsWith(`binary_sensor.warning_${x.prefix}_`) && /^\d+$/.test(id.slice(`binary_sensor.warning_${x.prefix}_`.length))); if (!p) return null; const type = 'custom:nina-warning-card', de = NWC_LANG(h) === 'de'; return all.length > 1 ? [{ label: p.name, config: { type, places: [p], show_empty: true } }, { label: de ? 'Alle Orte' : 'All places', config: { type, places: all, show_empty: true } }] : { config: { type, places: [p], show_empty: true } }; } });
console.info(`%c NINA-WARNING-CARD %c ${NWC_VERSION} `, 'color:#fff;background:#e5484d;font-weight:700', 'color:#e5484d;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) NWC_LANG(el.hass); }
