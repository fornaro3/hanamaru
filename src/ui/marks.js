// Marcas da caneta vermelha: círculo, hanamaru e X.
const line = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
const polar = (a, r) => [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
function circlePath() {
  const pts = [];
  for (let i = 0; i <= 70; i++) pts.push(polar(-1.9 + i / 70 * 6.65, 43 + 2.5 * i / 70));
  return line(pts);
}
function flowerPath() {
  const pts = [], turns = Math.PI * 5;
  for (let i = 0; i <= 150; i++) pts.push(polar(i / 150 * turns, 3 + 31 * i / 150));
  for (let i = 0; i <= 200; i++) {
    const a = i / 200 * Math.PI * 2;
    pts.push(polar(turns + a, 35 + 13 * Math.sqrt(Math.abs(Math.sin(a * 4)))));
  }
  return line(pts);
}
const MARKS = { circle: [circlePath()], flower: [flowerPath()], cross: ['M76 10L92 26', 'M92 10L76 26'] };

// corner: marca pequena no canto da folha, em vez de cobrir tudo.
export const markSvg = (kind, corner) =>
  `<svg class="mark ${kind}" viewBox="${kind === 'cross' && corner ? '74 8 20 20' : '0 0 100 100'}" aria-hidden="true">${
    MARKS[kind].map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
