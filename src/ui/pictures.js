// O build junta aqui só as ilustrações citadas no conteúdo.
import PICS from 'virtual:pictures';

export const picture = name => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${PICS[name]}</svg>`);
