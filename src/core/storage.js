// Progresso salvo no aparelho. O formato pode crescer, mas nunca pode perder recordes:
// ao renomear um modo, acrescente o nome antigo em OLD_NAMES.
import { plain } from './deck.js';

const KEY = 'hanamaru-v1';
export const OLD_NAMES = { hiragana: 'letras-hiragana', palavras: 'palavras-hiragana' };

export const saved = { level: 3, seen: [], modes: {} };

export function migrate(old, modes) {
  if ('best' in old) old = { hiragana: old };          // 1ª versão: um modo só
  const from = { ...(old.modes || old) };              // até a 5ª versão os modos ficavam soltos
  for (const name in OLD_NAMES) if (name in from) from[OLD_NAMES[name]] ??= from[name];
  const out = {
    level: [1, 2, 3].includes(old.level) ? old.level : 3,
    seen: Array.isArray(old.seen) ? old.seen : [],     // explicações já lidas
    modes: {},
  };
  for (const id in modes) {
    const o = from[id] || {}, known = new Set(modes[id].cards.map(c => c.id));
    out.modes[id] = {
      best: Number(o.best) || 0,
      deckLevel: o.deckLevel || 1,                     // o baralho só vale para o nível em que foi montado
      deck: (Array.isArray(o.deck) ? o.deck : []).filter(c => known.has(plain(c))),
    };
  }
  return out;
}

export function load(modes) {
  let old = {};
  try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  Object.assign(saved, migrate(old, modes));
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
}
