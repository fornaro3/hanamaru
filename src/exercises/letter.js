// Letras: mostra um kana, pede o romaji.
import { typing } from '../inputs/typing.js';
import { kanaFor } from '../core/kana.js';

export const letter = {
  input: typing,
  max: 4,
  pause: 800,
  ask: card => ({ card, readings: card.readings }),
  sheet: ({ card }) => `<span class="kana${card.id.length > 1 ? ' two' : ''}" lang="ja">${card.id}</span>`,

  judge({ card, readings }, typed) {
    if (readings.includes(typed)) {
      const variant = typed !== readings[0];
      return { ok: true, note: variant ? `Certo! Também se escreve ${readings[0]}` : 'Certo!', extraPause: variant ? 700 : 0 };
    }
    // Se o que foi digitado é a leitura de outro kana, mostra qual, para comparar.
    const other = typed && kanaFor(typed, card.id), self = `<b lang="ja">${card.id}</b> é ${readings[0]}`;
    return { ok: false, solution: readings[0], note: other ? `${self}, e ${typed} é <b lang="ja">${other}</b>` : self };
  },
  flowerNote: streak => `Hanamaru! ${streak} seguidos`,
};
