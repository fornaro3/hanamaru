// Palavras: ilustração + palavra em kana, pede o romaji.
import { typing } from '../inputs/typing.js';
import { sounds, readAt, readings, missedSounds, isKatakana } from '../core/kana.js';
import { picture } from '../ui/pictures.js';

export const word = {
  input: typing,
  max: 16,
  pause: 1700,
  cornerMark: true,
  ask: card => ({ card, readings: readings(card.id) }),
  sheet({ card }) {
    const list = sounds(card.id);
    return `<img class="pic" src="${picture(card.pic)}" alt="">
      <div class="cells" lang="ja" style="--n:${Math.max(card.id.length, 3)}">${list.map((s, i) =>
        `<span class="cell">${[...s].map(k => `<span class="box">${k}</span>`).join('')}<span class="read" lang="ja-Latn">${readAt(list, i)[0]}</span></span>`).join('')}</div>`;
  },

  judge({ card, readings }, typed) {
    const meaning = `<strong>${card.meaning}</strong>`;
    if (readings.includes(typed)) return { ok: true, note: `Certo! ${meaning}`, extraPause: typed !== readings[0] ? 700 : 0 };
    const missed = typed ? missedSounds(card.id, typed) : [], list = sounds(card.id);
    const hint = missed.some(i => 'っッ'.includes(list[i])) ? ` (${isKatakana(card.id) ? 'ッ' : 'っ'} dobra a consoante)`
      : card.id.includes('ー') ? ' (ー alonga a vogal)' : '';
    return { ok: false, solution: readings[0], note: meaning + hint, missed };
  },
  flowerNote: (streak, { card }) => `Hanamaru! <strong>${card.meaning}</strong>`,
  showMistake: (sheet, { missed }) =>
    missed.forEach(i => sheet.querySelectorAll('.cell')[i].classList.add('missed')),
};
