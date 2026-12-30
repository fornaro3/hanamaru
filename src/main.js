// Ponto de partida e navegação. O modo fica no endereço (#frases-ka), então o "voltar"
// do celular funciona e dá para salvar um link direto.
import { $ } from './ui/dom.js';
import { MODES } from './modes.js';
import { load, OLD_NAMES } from './core/storage.js';
import { buildHome, drawBests } from './ui/home.js';
import * as game from './ui/game.js';

let started = false, playing = false, cameFromHome = false;

function route() {
  const hash = location.hash.slice(1), to = OLD_NAMES[hash] || hash, valid = to in MODES;
  cameFromHome = started && !playing && valid;
  started = true;
  playing = valid;
  game.close();
  $('home').hidden = valid;
  $('game').hidden = !valid;
  if (valid) game.open(to); else drawBests();
}

$('back').addEventListener('click', () => {
  $('back').blur();
  if (cameFromHome) history.back(); else location.replace('#');
});
addEventListener('hashchange', route);

load(MODES);
buildHome();
game.listen();
route();
