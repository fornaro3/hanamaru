// Motor do jogo: baralho, sequência, recorde e correção. Não sabe nada sobre o conteúdo:
// o exercício do modo diz o que mostrar (sheet), como responder (input) e se está certo (judge).
import { $ } from './dom.js';
import { MODES } from '../modes.js';
import { saved, save } from '../core/storage.js';
import { createDeck } from '../core/deck.js';
import { markSvg } from './marks.js';
import { drawLesson } from './lesson.js';

const FLOWER_EVERY = 5;   // acertos seguidos para ganhar o hanamaru

let id = null, mode, ex, progress, deck, question;
let phase = 'typing';     // typing | right | wrong | lesson
let streak = 0, timer, mounted;

export function open(modeId) {
  id = modeId;
  mode = MODES[id];
  ex = mode.exercise;
  progress = saved.modes[id];
  if (progress.deckLevel !== saved.level) Object.assign(progress, { deck: [], deckLevel: saved.level });
  deck = createDeck(mode.cards.filter(c => c.level <= saved.level).map(c => c.id), progress.deck);
  streak = 0;
  if (mounted !== ex.input) { ex.input.mount($('panel')); mounted = ex.input; }
  $('game').dataset.mode = mode.group;
  $('pad').textContent = '';
  $('task').hidden = !ex.label;
  $('explain').hidden = !mode.lessons;
  next();
  drawScore();
  toggleLesson(!!mode.lessons && !saved.seen.includes(id));
}
export function close() { clearTimeout(timer); id = null; }

/* ---------- Explicação ---------- */
let before;
function toggleLesson(show) {
  if (show) {
    clearTimeout(timer);
    before = phase;
    phase = 'lesson';
    drawLesson(mode.lessons, saved.seen.includes(id));
  } else if (phase === 'lesson') {
    phase = before;
    if (!saved.seen.includes(id)) { saved.seen.push(id); save(); }
  }
  $('lesson').hidden = !show;
  $('play').hidden = show;
}

/* ---------- Rodada ---------- */
function drawScore() {
  const lit = streak ? (streak - 1) % FLOWER_EVERY + 1 : 0;
  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i < lit));
  $('dots').setAttribute('aria-label', `${lit} de ${FLOWER_EVERY} para o hanamaru`);
  $('streak').textContent = streak;
  $('best').textContent = progress.best;
}
const sheet = () => $('pad').lastElementChild;

function next() {
  clearTimeout(timer);
  const old = sheet(), cardId = deck.pick();
  document.querySelectorAll('.leaving').forEach(e => e.remove());
  question = ex.ask(mode.cards.find(c => c.id === cardId), saved.level);
  phase = 'typing';
  const fresh = document.createElement('div');
  fresh.className = 'sheet';
  fresh.innerHTML = ex.sheet(question);
  $('pad').append(fresh);
  if (old) {
    old.classList.remove('shake');
    old.classList.add('leaving');
    old.setAttribute('aria-hidden', 'true');
    old.addEventListener('animationend', e => { if (e.target === old) old.remove(); });
  }
  if (ex.label) $('task-label').textContent = ex.label(question);
  $('note').textContent = '';
  $('answer').className = 'answer';
  $('go').textContent = 'Conferir';
  $('skip').disabled = false;
  ex.input.reset(question, ex);
  drawGo();
}
const drawGo = () => { $('go').disabled = phase === 'typing' && !ex.input.value(); };

function finish(value) {
  const result = ex.judge(question, value), mark = kind => sheet().insertAdjacentHTML('beforeend', markSvg(kind, ex.cornerMark));
  let { note } = result;
  if (result.ok) {
    phase = 'right';
    streak++;
    progress.best = Math.max(progress.best, streak);
    const flower = streak % FLOWER_EVERY === 0;
    if (flower) note = ex.flowerNote(streak, question);
    mark(flower ? 'flower' : 'circle');
    navigator.vibrate?.(flower ? [20, 50, 20, 50, 40] : 15);
    timer = setTimeout(next, ex.pause + (flower ? 1100 : result.extraPause || 0));
  } else {
    phase = 'wrong';
    streak = 0;
    deck.reviewSoon(question.card.id);
    if (value) mark('cross');
    ex.showMistake?.(sheet(), result);
    sheet().classList.add('shake');
    navigator.vibrate?.(70);
  }
  sheet().classList.add('graded');
  ex.input.showResult(result, note);
  if (!result.ok || ex.pause > 1500) $('go').textContent = 'Próximo';
  $('go').disabled = false;
  $('skip').disabled = true;
  save();
  drawScore();
}

/* ---------- Entrada ---------- */
function press(key) {
  if (key === 'explain') return toggleLesson(true);
  if (key === 'start') { toggleLesson(false); if (phase === 'right') next(); return; }
  if (phase === 'lesson') { if (key === 'go') press('start'); return; }
  if (key === 'go') {
    if (phase !== 'typing') next();
    else if (ex.input.value()) finish(ex.input.value());
    return;
  }
  if (phase !== 'typing') return;
  if (key === 'skip') return finish('');
  ex.input.press(key);
  drawGo();
}

export function listen() {
  // Responde no toque (sem esperar soltar); "click" fica para leitores de tela e Enter/Espaço.
  $('game').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-key]');
    if (!b || b.disabled || e.button) return;
    b.classList.add('down');
    setTimeout(() => b.classList.remove('down'), 110);
    press(b.dataset.key);
  });
  $('game').addEventListener('mousedown', e => { if (e.target.closest('[data-key]')) e.preventDefault(); });
  $('game').addEventListener('click', e => {
    const b = e.target.closest('[data-key]');
    if (b && e.detail === 0 && !e.pointerType) press(b.dataset.key);
  });
  // Teclado físico
  document.addEventListener('keydown', e => {
    if (!id || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === 'Enter') { if (!e.repeat && !e.target.closest?.('button')) press('go'); }
    else if (e.key === 'Backspace') press('del');
    else if (/^[a-z0-9]$/i.test(e.key)) press(e.key.toLowerCase());
  });
}
