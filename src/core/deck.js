// Baralho: cada rodada tem todas as cartas, uma de cada, embaralhadas. Carta errada volta
// um pouco depois, só uma vez por rodada (a cópia de revisão leva um '*' no nome).

export const plain = card => card.replace('*', '');

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ids: cartas da rodada. cards: a fila, alterada no lugar (é ela que fica salva).
export function createDeck(ids, cards) {
  // Baralhos pequenos (frases) precisam de distâncias menores do que os de letras.
  const small = ids.length <= 12;
  const gap = small ? Math.min(1, ids.length - 1) : 4;   // cartas até poder repetir
  const ahead = small ? 3 : 12;                          // "vai voltar logo"
  const [from, spread] = small ? [1, 2] : [4, 4];        // onde entra a revisão
  let recent = [], isReview = false;

  function refill() {
    while (cards.length <= ahead) {
      const last = gap ? [...recent, ...cards].slice(-gap).map(plain) : [];
      let round;
      do round = shuffle(ids); while (round.slice(0, gap).some(c => last.includes(c)));
      cards.push(...round);
    }
  }
  return {
    pick() {
      refill();
      const card = cards.shift(), id = plain(card);
      isReview = card !== id;
      recent = [...recent, id].slice(-4);
      return id;
    },
    reviewSoon(id) {
      if (isReview) return;
      refill();
      if (cards.slice(0, ahead).some(c => plain(c) === id)) return;
      cards.splice(from + Math.floor(Math.random() * spread), 0, id + '*');
    },
  };
}
