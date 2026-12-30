// Entrada por blocos: toque para pôr na frase, toque de novo para devolver.
// Depois da correção, a resposta completa ocupa o lugar dos blocos.
import { $ } from '../ui/dom.js';

let tiles = [], chosen = [], panel;
const bankTile = i => panel.querySelector(`[data-key="block-${i}"]`);

// O bloco sai de onde estava e desliza até o lugar novo.
function slide(el, from) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const to = el.getBoundingClientRect();
  el.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }],
    { duration: 170, easing: 'cubic-bezier(.2,.8,.3,1)' });
}

// Muitos blocos não cabem nas duas linhas: aí eles encolhem.
function fitTray() {
  const tray = $('answer');
  tray.classList.remove('many');
  const last = tray.lastElementChild;
  if (last && last.getBoundingClientRect().bottom > tray.getBoundingClientRect().bottom) tray.classList.add('many');
}

function put(i) {
  const source = bankTile(i), from = source.getBoundingClientRect();
  chosen.push(i);
  source.disabled = true;
  source.classList.add('used');
  $('answer').querySelector('.hint')?.remove();
  $('answer').insertAdjacentHTML('beforeend', `<button type="button" class="block" lang="ja" data-key="back-${i}">${tiles[i].ja}</button>`);
  fitTray();
  slide($('answer').lastElementChild, from);
}
function takeBack(i) {
  const el = $('answer').querySelector(`[data-key="back-${i}"]`), from = el.getBoundingClientRect(), home = bankTile(i);
  chosen = chosen.filter(c => c !== i);
  el.remove();
  home.disabled = false;
  home.classList.remove('used');
  fitTray();
  slide(home, from);
  if (!chosen.length) hint();
}
const hint = () => { $('answer').innerHTML = '<span class="hint">Toque nos blocos na ordem certa</span>'; };

export const blocks = {
  mount(el) { panel = el; },
  reset(question) {
    ({ tiles } = question);
    chosen = [];
    panel.innerHTML = `<div class="bank">${tiles.map((t, i) =>
      `<button type="button" class="block" lang="ja" data-key="block-${i}">${t.ja}</button>`).join('')}</div>`;
    hint();
  },
  press(k) {
    const [kind, n] = k.split('-');
    if (/^[1-9]$/.test(k)) { if (tiles[k - 1] && !chosen.includes(k - 1)) put(k - 1); }   // teclado físico: 1 a 9
    else if (kind === 'block' && !chosen.includes(+n)) put(+n);
    else if (kind === 'back') takeBack(+n);
    else if (k === 'del' && chosen.length) takeBack(chosen.at(-1));
  },
  value: () => chosen.length ? chosen.map(i => tiles[i]) : '',
  showResult(result, note) {
    $('answer').classList.toggle('wrong', !result.ok);
    $('answer').querySelectorAll('button').forEach(b => { b.disabled = true; });
    if (!chosen.length) $('answer').innerHTML = '';
    panel.innerHTML = `<div class="result ${result.ok ? 'ok' : 'no'}" role="status">
      <p class="verdict">${result.ok ? note || 'Certo!' : 'O certo é'}</p>
      <p class="ja" lang="ja">${result.text}</p>
      <p class="romaji">${result.romaji}</p>
      <p class="pt">${result.pt}</p>
      ${result.why ? `<p class="why">${result.why}</p>` : ''}</div>`;
  },
};
