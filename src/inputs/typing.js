// Entrada por teclado de romaji.
// Toda entrada tem: mount, reset, press, value, showResult.
import { $ } from '../ui/dom.js';

let typed = '', max = 4;
const key = l => `<button type="button" data-key="${l}">${l}</button>`;
const DEL = '<button type="button" class="del" data-key="del" aria-label="Apagar"><svg viewBox="0 0 24 24"><path d="M8 5h13v14H8l-6-7zM12 9.5l5 5M17 9.5l-5 5"/></svg></button>';

function draw() {
  $('answer').innerHTML = typed ? `<span>${typed}</span>` : '<i class="caret"></i><span class="hint">Digite em romaji</span>';
}

export const typing = {
  mount(panel) {
    panel.innerHTML = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
      .map((r, i) => `<div class="row">${[...r].map(key).join('')}${i === 2 ? DEL : ''}</div>`).join('');
  },
  reset(question, exercise) { typed = ''; max = exercise.max; draw(); },
  press(k) {
    if (k === 'del') typed = typed.slice(0, -1);
    else if (/^[a-z]$/.test(k) && typed.length < max) typed += k;
    draw();
  },
  value: () => typed,
  showResult(result, note) {
    if (!result.ok) $('answer').innerHTML = (typed ? `<s>${typed}</s>` : '') + `<span class="fix">${result.solution}</span>`;
    $('note').innerHTML = note;
  },
};
