import test from 'node:test';
import assert from 'node:assert/strict';
import { readings, missedSounds, sounds, levelOf } from '../src/core/kana.js';
import { createDeck } from '../src/core/deck.js';
import { migrate } from '../src/core/storage.js';
import { WORDS } from '../src/content/words.js';
import { THINGS, PEOPLE } from '../src/content/nouns.js';
import { DRILLS, LESSONS } from '../src/content/grammar.js';
import { NOUNS, makeQuestion, judge, textOf, token } from '../src/core/sentences.js';

const missed = (w, t) => missedSounds(w, t).map(i => sounds(w)[i]).join(' ');

test('leituras aceitas', () => {
  for (const [w, r] of [['コーヒー', 'kohi'], ['きっぷ', 'kippu'], ['サンドイッチ', 'sandoicchi'], ['さんぽ', 'sampo'], ['びょういん', 'byoin'], ['じてんしゃ', 'zitensya']])
    assert(readings(w).includes(r), `${w} deveria aceitar ${r}`);
  assert(!readings('きっぷ').includes('kipu'));
});
test('toda palavra tem leitura e nenhuma resposta certa é marcada como erro', () => {
  assert.equal(new Set(WORDS.map(w => w[0])).size, WORDS.length);
  for (const [w] of WORDS) for (const r of readings(w)) { assert.match(r, /^[a-z]+$/); assert.equal(missed(w, r), ''); }
});
test('marca só o som errado', () => {
  assert.equal(missed('ひまわり', 'himawali'), 'り');
  assert.equal(missed('きっぷ', 'kipu'), 'っ');
  assert.equal(missed('コーヒー', 'kohe'), 'ヒ');
});
test('baralho: uma de cada por rodada, erro volta logo, sem repetir em seguida', () => {
  for (const n of [1, 3, 5, 12, 46, 92]) {
    const ids = Array.from({ length: n }, (_, i) => 'c' + i), d = createDeck(ids, []);
    assert.equal(new Set(Array.from({ length: n }, () => d.pick())).size, n);
    if (n < 5) continue;
    const id = d.pick(); d.reviewSoon(id);
    const after = Array.from({ length: 12 }, () => d.pick());
    assert.notEqual(after[0], id);
    assert(after.includes(id));
  }
});
test('progresso antigo não se perde', () => {
  const modes = { 'letras-hiragana': { cards: [{ id: 'あ' }] }, 'palavras-hiragana': { cards: [{ id: 'ねこ' }] } };
  assert.equal(migrate({ best: 23, deck: ['あ'] }, modes).modes['letras-hiragana'].best, 23);
  assert.equal(migrate({ hiragana: { best: 7 }, palavras: { best: 9 } }, modes).modes['palavras-hiragana'].best, 9);
  const v5 = migrate({ level: 2, 'letras-hiragana': { best: 31, deckLevel: 2, deck: ['あ*', 'x'] } }, modes);
  assert.deepEqual([v5.level, v5.modes['letras-hiragana'].best, v5.modes['letras-hiragana'].deck], [2, 31, ['あ*']]);
  assert.deepEqual(migrate(v5, modes), v5);
});
test('substantivos das frases existem, têm figura e opção errada em todos os níveis', () => {
  for (const n of [...NOUNS.things, ...NOUNS.people]) assert(n.pic && n.pt, n.ja);
  for (const g of [...Object.values(THINGS), PEOPLE]) assert(Object.keys(g).filter(w => levelOf(w) === 1).length >= 2);
});
test('todo exercício de frase pode ser resolvido e explica o erro', () => {
  for (const id in DRILLS) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const q = makeQuestion(id, level), tiles = q.tiles.map(t => t.ja);
    assert.equal(new Set(tiles).size, tiles.length, id);
    q.answers.forEach((a, k) => {
      assert(a.every(t => tiles.includes(t.ja)), id);
      const r = judge(q, a); assert(r.ok); assert.equal(r.pt, q.pts[k]);
    });
    assert(q.tiles.every(t => !t.noun || t.noun.level <= level));
    const wrong = judge(q, [...q.answers[0]].reverse());
    assert(!wrong.ok && wrong.why);
    for (const t of q.tiles) { const r = judge(q, [t]); assert(!r.ok && r.why, id + t.ja); }
  }
});
test('lições usam exercícios que existem', () => {
  for (const l of LESSONS) { l.drills.forEach(d => assert(DRILLS[d], d)); l.examples.forEach(([p]) => textOf(p.map(token))); }
  assert.equal(textOf(['kore', 'wa', ['ねこ', 'neko'], 'desu', 'ka'].map(token)), 'これは ねこ ですか。');
  assert.equal(textOf(['iie', ['ねこ', 'neko'], 'ja'].map(token)), 'いいえ、ねこ じゃありません。');
});
