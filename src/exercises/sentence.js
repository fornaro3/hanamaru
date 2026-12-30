// Frases: monta a resposta tocando em blocos.
import { blocks } from '../inputs/blocks.js';
import { makeQuestion, judge, textOf, romajiOf } from '../core/sentences.js';
import { picture } from '../ui/pictures.js';

export const sentence = {
  input: blocks,
  pause: 3200,
  cornerMark: true,
  ask: (card, level) => ({ card, ...makeQuestion(card.id, level) }),
  label: q => q.label,
  sheet: ({ pic, prompt }) => `<img class="pic" src="${picture(pic)}" alt="">${
    !prompt ? '' : prompt.pt ? `<p class="prompt">${prompt.pt}</p>` : `<p class="prompt ja" lang="ja">${textOf(prompt.tokens)}</p>`}`,

  judge(q, tokens) {
    const r = judge(q, tokens);
    return { ...r, text: textOf(r.answer), romaji: romajiOf(r.answer) };
  },
  flowerNote: streak => `Hanamaru! ${streak} seguidos`,
};
