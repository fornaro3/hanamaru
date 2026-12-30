// Tela inicial, montada a partir de GROUPS e LEVELS.
import { $ } from './dom.js';
import { GROUPS, MODES } from '../modes.js';
import { LEVELS } from '../content/levels.js';
import { saved, save } from '../core/storage.js';
import { picture } from './pictures.js';
import { markSvg } from './marks.js';

function option(group, { id, name, art }) {
  const mode = `${group.id}-${id}`;
  const inside = art.text ? `<span lang="ja">${art.text}</span>` : art.pics.map(p => `<img src="${picture(p)}" alt="">`).join('');
  return `<a class="option" href="#${mode}"><span class="art n${(art.text || art.pics).length}" aria-hidden="true">${inside}</span><b>${name}</b><small id="best-${mode}"></small></a>`;
}

const drawLevel = () => { $('level-text').textContent = LEVELS[saved.level - 1][1]; };

export function buildHome() {
  $('logo').innerHTML = markSvg('flower');
  $('groups').innerHTML = GROUPS.map(g => `<section class="group" id="g-${g.id}">
    <h2 id="t-${g.id}">${g.name}</h2>
    <div class="options" role="group" aria-labelledby="t-${g.id}">${g.options.map(o => option(g, o)).join('')}</div></section>`).join('');
  $('levels').innerHTML = LEVELS.map(([name], i) =>
    `<label><input type="radio" name="level" value="${i + 1}"${saved.level === i + 1 ? ' checked' : ''}><span>${name}</span></label>`).join('');
  $('levels').addEventListener('change', e => { saved.level = Number(e.target.value); save(); drawLevel(); });
  drawLevel();
}

export function drawBests() {
  for (const m in MODES) $('best-' + m).textContent = saved.modes[m].best ? `Recorde ${saved.modes[m].best}` : 'Novo';
}
