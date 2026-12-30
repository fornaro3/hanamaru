// Monta os exercícios de frase a partir dos moldes em content/grammar.js e dos substantivos.
import { TOKENS, FORMS, TOPICS, DRILLS } from '../content/grammar.js';
import { THINGS, PEOPLE } from '../content/nouns.js';
import { WORDS } from '../content/words.js';
import { levelOf, readings } from './kana.js';
import { shuffle } from './deck.js';

const picOf = Object.fromEntries(WORDS.map(([ja, , pic]) => [ja, pic]));
const noun = (ja, pt, pic, group) => ({ ja, ro: readings(ja)[0], pt, pic, group, level: levelOf(ja) });
export const NOUNS = {
  things: Object.entries(THINGS).flatMap(([group, list]) => Object.entries(list).map(([ja, pt]) => noun(ja, pt, picOf[ja], group))),
  people: Object.entries(PEOPLE).map(([ja, [pt, pic]]) => noun(ja, pt, pic, 'pessoas')),
};

const random = list => list[Math.floor(Math.random() * list.length)];

// Sorteia substantivos sem repetir até passar por todos os do nível.
const bags = {};
function drawNoun(kind, level) {
  const bag = bags[kind + level] ||= [];
  if (!bag.length) bag.push(...shuffle(NOUNS[kind].filter(n => n.level <= level)));
  return bag.pop();
}

export const token = t => {
  if (typeof t !== 'string') return Array.isArray(t) ? { ja: t[0], ro: t[1] } : { ja: t.ja, ro: t.ro, noun: t };
  return { ja: TOKENS[t][0], ro: TOKENS[t][1], key: t };
};
const phrase = (...parts) => parts.flat().map(token);

// Texto corrido: これは ねこ じゃありません。
export function textOf(tokens) {
  return tokens.map((t, i) => {
    if (t.key === 'hai' || t.key === 'iie') return t.ja + '、';
    const next = tokens[i + 1]?.key;
    return t.ja + (!next || next === 'ja' ? ' ' : next === 'desu' ? ' ' : '');
  }).join('').trim() + '。';
}
export const romajiOf = tokens => tokens.map(t => t.ro + (t.key === 'hai' || t.key === 'iie' ? ',' : '')).join(' ');

const LABEL = {
  montar: () => 'Monte a frase',
  figura: () => 'Diga o que é, olhando a figura',
  trocar: form => form === 'ja' ? 'Passe para a negativa' : 'Transforme em pergunta',
  responder: () => 'Responda olhando a figura',
};

// Um exercício pronto: enunciado, figura, blocos disponíveis e respostas aceitas.
export function makeQuestion(drillId, level) {
  const { task, form, truth, topics } = DRILLS[drillId];
  const topic = random(topics), { nouns, pt } = TOPICS[topic];
  const n = drawNoun(nouns, level);
  const others = shuffle(NOUNS[nouns].filter(o => o.group === n.group && o.level <= level && o !== n));
  const q = { task, label: LABEL[task](form) };

  if (task === 'responder') {
    const shown = truth ? n : others[0];   // o que a figura mostra
    q.pic = shown.pic;
    q.prompt = { tokens: phrase(topic, 'wa', n, FORMS.ka) };
    q.answers = truth ? [phrase('hai', n, 'desu')] : [phrase('iie', n, 'ja'), phrase('iie', shown, 'desu')];
    q.pt = truth ? `Sim, é ${n.pt}.` : `Não, não é ${n.pt}.`;
    q.pts = [q.pt, `Não, é ${shown.pt}.`];
    q.tiles = phrase('hai', 'iie', n, others[0], 'desu', 'ja');
  } else {
    q.pic = form === 'ja' && task === 'montar' ? others[0].pic : n.pic;   // "não é um gato": mostra outro bicho
    q.answers = [phrase(topic, 'wa', n, FORMS[form])];
    q.pt = pt[form](n.pt);
    q.pts = [q.pt];
    q.prompt = task === 'montar' ? { pt: q.pt } : task === 'trocar' ? { tokens: phrase(topic, 'wa', n, FORMS.desu) } : null;
    q.tiles = phrase(topic, 'wa', n, task === 'trocar' ? [] : others[0],
      task === 'figura' ? [others[1] || [], 'desu'].flat() : ['desu', 'ja', 'ka']);
  }
  q.tiles = shuffle(q.tiles);
  return q;
}

const same = (a, b) => a.length === b.length && a.every((t, i) => t.ja === b[i].ja);

// Confere e, no erro, explica o ponto de gramática que faltou.
export function judge(q, given) {
  const hit = q.answers.findIndex(a => same(a, given));
  if (hit >= 0) return { ok: true, answer: q.answers[hit], pt: q.pts[hit] };
  return { ok: false, answer: q.answers[0], pt: q.pt, why: given.length ? explain(q, given) : '' };
}

function explain(q, given) {
  const want = q.answers[0], has = k => given.some(t => t.key === k), needs = k => want.some(t => t.key === k);
  if (q.task === 'responder') {
    if (needs('hai') && has('iie')) return 'A figura mostra o que foi perguntado, então a resposta é はい.';
    if (needs('iie') && has('hai')) return 'A figura mostra outra coisa, então a resposta é いいえ.';
    if (!has('hai') && !has('iie')) return 'Comece com はい (sim) ou いいえ (não).';
  }
  if (given.length === want.length && want.every(w => given.some(g => g.ja === w.ja)))
    return q.task === 'responder' ? 'Os blocos estão certos, só a ordem mudou.' : 'Os blocos estão certos. A ordem é assunto, は, palavra e o final.';
  if (needs('ja') && !has('ja')) return 'Na negativa, です vira じゃありません.';
  if (!needs('ja') && has('ja')) return 'じゃありません nega a frase. Aqui o final é です.';
  if (needs('ja') && has('desu')) return 'じゃありません já fecha a frase, sem です.';
  if (needs('ka') && !has('ka')) return 'Para perguntar, ponha か no fim.';
  if (!needs('ka') && has('ka')) return 'か faria uma pergunta. Aqui não precisa.';
  const wrong = given.find(g => g.noun && !want.some(w => w.ja === g.ja));
  if (wrong) return `${wrong.ja} é ${wrong.noun.pt}.`;
  if (needs('wa') && !has('wa')) return 'Faltou は, que marca o assunto e aqui se lê wa.';
  if (needs('desu') && !has('desu')) return 'Faltou です no fim da frase.';
  const missing = want.find(w => !given.some(g => g.ja === w.ja));
  return missing ? `Faltou ${missing.ja}.` : '';
}
