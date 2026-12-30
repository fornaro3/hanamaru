// Explicação curta mostrada antes da lição (e de novo pelo botão "Explicação").
import { $ } from './dom.js';
import { token, textOf, romajiOf } from '../core/sentences.js';

const example = ([parts, pt]) => {
  const tokens = parts.map(token);
  return `<li><p class="ja" lang="ja">${textOf(tokens)}</p><p class="romaji">${romajiOf(tokens)}</p><p class="pt">${pt}</p></li>`;
};

export function drawLesson(lessons, started) {
  $('lesson-text').innerHTML = lessons.map(l => `<article>
    <h2 lang="ja">${l.title}</h2>
    ${l.text.map(t => `<p>${t}</p>`).join('')}
    <ul>${l.examples.map(example).join('')}</ul></article>`).join('');
  $('lesson-text').scrollTop = 0;
  $('lesson-go').textContent = started ? 'Continuar' : 'Começar a treinar';
}
