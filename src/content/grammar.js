// Conteúdo do modo Frases. Para criar uma lição nova:
//   1. se precisar, acrescente blocos em TOKENS e uma estrutura em FORMS;
//   2. descreva os exercícios em DRILLS;
//   3. acrescente a lição em LESSONS (ela aparece sozinha na tela inicial).

// Blocos fixos: [japonês, leitura]. O は partícula se lê "wa".
export const TOKENS = {
  kore: ['これ', 'kore'],
  watashi: ['わたし', 'watashi'],
  tanaka: ['たなかさん', 'Tanaka-san'],
  wa: ['は', 'wa'],
  desu: ['です', 'desu'],
  ja: ['じゃありません', 'ja arimasen'],
  ka: ['か', 'ka'],
  hai: ['はい', 'hai'],
  iie: ['いいえ', 'iie'],
};

// Finais de frase: o que vem depois do substantivo.
export const FORMS = {
  desu: ['desu'],
  ja: ['ja'],
  ka: ['desu', 'ka'],
};

// Assuntos: com que tipo de substantivo combinam e como ficam em português.
export const TOPICS = {
  kore: { nouns: 'things', pt: { desu: b => `Isto é ${b}.`, ja: b => `Isto não é ${b}.`, ka: b => `Isto é ${b}?` } },
  watashi: { nouns: 'people', pt: { desu: b => `Eu sou ${b}.`, ja: b => `Eu não sou ${b}.` } },
  tanaka: { nouns: 'people', pt: { desu: b => `Tanaka é ${b}.`, ja: b => `Tanaka não é ${b}.`, ka: b => `Tanaka é ${b}?` } },
};

// Tarefas:
//   montar    português -> frase em japonês
//   figura    só a figura -> frase em japonês
//   trocar    frase afirmativa -> a forma pedida em "form"
//   responder pergunta + figura -> はい ou いいえ, conforme "truth"
export const DRILLS = {
  'desu-isto': { task: 'montar', form: 'desu', topics: ['kore'] },
  'desu-eu': { task: 'montar', form: 'desu', topics: ['watashi'] },
  'desu-tanaka': { task: 'montar', form: 'desu', topics: ['tanaka'] },
  'desu-figura': { task: 'figura', form: 'desu', topics: ['kore'] },
  'ja-isto': { task: 'montar', form: 'ja', topics: ['kore'] },
  'ja-pessoa': { task: 'montar', form: 'ja', topics: ['watashi', 'tanaka'] },
  'ja-trocar': { task: 'trocar', form: 'ja', topics: ['kore', 'watashi', 'tanaka'] },
  'ka-isto': { task: 'montar', form: 'ka', topics: ['kore'] },
  'ka-tanaka': { task: 'montar', form: 'ka', topics: ['tanaka'] },
  'ka-trocar': { task: 'trocar', form: 'ka', topics: ['kore', 'tanaka'] },
  'ka-sim': { task: 'responder', truth: true, topics: ['kore'] },
  'ka-nao': { task: 'responder', truth: false, topics: ['kore'] },
};

// Exemplo: [blocos, tradução]. Um bloco é uma chave de TOKENS ou [japonês, leitura].
const NEKO = ['ねこ', 'neko'], SENSEI = ['せんせい', 'sensei'];
export const LESSONS = [
  {
    id: 'desu', name: 'Afirmar', sample: 'です', title: 'A は B です',
    text: [
      'Quer dizer “A é B”. A partícula は marca o assunto da frase.',
      'Ela é escrita com a letra ha, mas aqui se lê wa. O です vem sempre no fim.',
    ],
    examples: [[['kore', 'wa', NEKO, 'desu'], 'Isto é um gato.'], [['watashi', 'wa', SENSEI, 'desu'], 'Eu sou professor(a).']],
    drills: ['desu-isto', 'desu-eu', 'desu-tanaka', 'desu-figura'],
  },
  {
    id: 'ja', name: 'Negar', sample: 'じゃありません', title: 'A は B じゃありません',
    text: [
      'Para negar, troque です por じゃありません. O resto da frase não muda.',
      'Em textos formais você também vai ver ではありません, com o mesmo sentido.',
    ],
    examples: [[['kore', 'wa', NEKO, 'desu'], 'Isto é um gato.'], [['kore', 'wa', NEKO, 'ja'], 'Isto não é um gato.']],
    drills: ['ja-isto', 'ja-pessoa', 'ja-trocar'],
  },
  {
    id: 'ka', name: 'Perguntar', sample: 'か', title: 'A は B ですか',
    text: [
      'Ponha か no fim e a frase vira pergunta. A ordem continua igual, e o ponto de interrogação não é necessário.',
      'Responda com はい (sim) ou いいえ (não).',
    ],
    examples: [[['kore', 'wa', NEKO, 'desu', 'ka'], 'Isto é um gato?'], [['iie', NEKO, 'ja'], 'Não, não é um gato.']],
    drills: ['ka-isto', 'ka-tanaka', 'ka-trocar', 'ka-sim', 'ka-nao'],
  },
];
