// Regras de leitura: de kana para romaji, e conferência do que foi digitado.
import { KANA, HIRAGANA, KATAKANA } from '../content/kana.js';

const READ = Object.fromEntries(KANA.map(([k, ...r]) => [k, r]));

export const isKatakana = text => text >= 'ァ';

// 1 = letras básicas, 2 = mais ゛ e ゜, 3 = mais っ e combinações como きゃ.
export const levelOf = text =>
  /[っゃゅょッャュョ]/.test(text) ? 3 : /[\u3099\u309A]/.test(text.normalize('NFD')) ? 2 : 1;

// Separa a palavra em sons: きゃ é um só, com dois caracteres.
export const sounds = word => word.match(/.[ゃゅょャュョ]?/g);

// Leituras aceitas do som i. '' quer dizer que ele pode ser omitido, o que só vale
// para alongamentos: ー (koohii ou kohi) e o う de "ou" e "uu" (hikouki ou hikoki).
export function readAt(list, i) {
  const s = list[i], before = i ? readAt(list, i - 1)[0].slice(-1) : '';
  if (s === 'ー') return [before, ''];
  if (s === 'う' && (before === 'o' || before === 'u')) return ['u', ''];
  if (s === 'っ' || s === 'ッ') {   // dobra a consoante seguinte: kippu; antes de chi, tchi ou cchi
    const first = [...new Set(READ[list[i + 1]].map(r => r[0]))];
    return first.includes('c') ? ['t', 'c'] : first;
  }
  if ((s === 'ん' || s === 'ン') && /^[bpm]/.test(READ[list[i + 1]]?.[0])) return [...READ[s], 'm'];   // tempura
  return READ[s];
}

// Todas as leituras aceitas; a primeira é a que o jogo mostra.
export function readings(word) {
  const list = sounds(word);
  return list.reduce((all, _, i) => all.flatMap(r => readAt(list, i).map(o => r + o)), ['']);
}

// De qual letra é esta leitura, dentro do mesmo alfabeto da letra dada?
export const kanaFor = (reading, like) =>
  (isKatakana(like) ? KATAKANA : HIRAGANA).find(([, ...r]) => r.includes(reading))?.[0];

// Reparte o que foi digitado entre os sons da palavra, com o menor número de letras
// trocadas, e devolve a posição dos sons que não bateram.
export function missedSounds(word, text) {
  const list = sounds(word), n = list.length, L = text.length;
  const best = [[{ cost: 0, missed: [] }]];
  for (let i = 1; i <= n; i++) {
    const opts = readAt(list, i - 1);
    best[i] = [];
    for (let j = 0; j <= L; j++) for (let k = 0; k <= j; k++) {
      const from = best[i-1][k];
      if (!from) continue;
      const part = text.slice(k, j), diff = Math.min(...opts.map(o => distance(o, part)));
      const cost = from.cost + (diff ? diff + .1 : 0);
      if (!best[i][j] || cost < best[i][j].cost - 1e-9)
        best[i][j] = { cost, missed: diff ? [...from.missed, i - 1] : from.missed };
    }
  }
  return best[n][L].missed;
}

// Quantas letras trocar, pôr ou tirar para ir de a até b.
function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const nextRow = [i];
    for (let j = 1; j <= b.length; j++)
      nextRow[j] = Math.min(row[j-1] + (a[i-1] === b[j-1] ? 0 : 1), row[j] + 1, nextRow[j-1] + 1);
    row = nextRow;
  }
  return row[b.length];
}
