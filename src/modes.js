// Tudo o que aparece na tela inicial. Um modo = cartas + um exercício que sabe mostrá-las.
//   GROUPS -> seções da tela inicial; cada uma tem suas opções.
//   MODES  -> o mesmo, indexado por id (é o id que vai no endereço e no progresso salvo).
import { HIRAGANA, KATAKANA, KANA } from './content/kana.js';
import { HIRAGANA_WORDS, KATAKANA_WORDS, WORDS } from './content/words.js';
import { LESSONS } from './content/grammar.js';
import { levelOf } from './core/kana.js';
import { letter } from './exercises/letter.js';
import { word } from './exercises/word.js';
import { sentence } from './exercises/sentence.js';

const letters = list => list.map(([id, ...readings]) => ({ id, level: levelOf(id), readings }));
const words = list => list.map(([id, meaning, pic]) => ({ id, level: levelOf(id), meaning, pic }));
// Em frases, a carta é o tipo de exercício; as palavras são sorteadas na hora.
const drills = list => list.map(id => ({ id, level: 1 }));

export const GROUPS = [
  { id: 'letras', name: 'Letras', exercise: letter, options: [
    { id: 'hiragana', name: 'Hiragana', art: { text: 'あ' }, cards: letters(HIRAGANA) },
    { id: 'katakana', name: 'Katakana', art: { text: 'ア' }, cards: letters(KATAKANA) },
    { id: 'misto', name: 'Misto', art: { text: 'あア' }, cards: letters(KANA) },
  ] },
  { id: 'palavras', name: 'Palavras', exercise: word, options: [
    { id: 'hiragana', name: 'Hiragana', art: { pics: ['cat'] }, cards: words(HIRAGANA_WORDS) },
    { id: 'katakana', name: 'Katakana', art: { pics: ['camera'] }, cards: words(KATAKANA_WORDS) },
    { id: 'misto', name: 'Misto', art: { pics: ['cat', 'camera'] }, cards: words(WORDS) },
  ] },
  { id: 'frases', name: 'Frases', exercise: sentence, options: [
    ...LESSONS.map(l => ({ id: l.id, name: l.name, art: { text: l.sample }, cards: drills(l.drills), lessons: [l] })),
    { id: 'misto', name: 'Misto', art: { text: 'です か' }, cards: drills(LESSONS.flatMap(l => l.drills)), lessons: LESSONS },
  ] },
];

export const MODES = Object.fromEntries(GROUPS.flatMap(g =>
  g.options.map(o => [`${g.id}-${o.id}`, { ...o, group: g.id, exercise: g.exercise }])));
