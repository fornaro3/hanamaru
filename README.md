# Hanamaru

Jogo para treinar japonês no celular: letras, palavras ilustradas e frases. O jogo inteiro é o `index.html`, que funciona sem internet e é o que o GitHub Pages publica.

## Mudar o jogo

O `index.html` é gerado. Edite `src/` e gere de novo (precisa do [Node](https://nodejs.org)):

```
npm install
npm test
npm run build
```

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `src/content/` | Letras, palavras, substantivos das frases e lições de gramática. Só dados. |
| `src/core/` | Regras sem tela: leitura em romaji, baralho, montagem e correção das frases, progresso salvo. |
| `src/exercises/` | Um arquivo por tipo de exercício: o que mostrar e como corrigir. |
| `src/inputs/` | Formas de responder: teclado de romaji e blocos. |
| `src/ui/` | Telas e o motor do jogo (`game.js`), que serve para qualquer exercício. |
| `src/modes.js` | O que aparece na tela inicial. |
| `tests/` | Testes das regras e do conteúdo. |

## Receitas

- **Palavra nova:** uma linha em `content/words-hiragana.js` ou `words-katakana.js`. Leitura e nível saem sozinhos.
- **Usar a palavra em frases:** acrescente em `content/nouns.js`, com o artigo em português.
- **Lição de gramática nova:** `content/grammar.js`. As instruções estão no começo do arquivo.
- **Tipo de exercício novo:** um arquivo em `exercises/` com `ask`, `sheet`, `judge` e `flowerNote`, ligado a um grupo em `modes.js`.
- **Renomear um modo:** registre o nome antigo em `OLD_NAMES` (`core/storage.js`) para ninguém perder o recorde.

## Licenças

Fontes Klee One e Zen Maru Gothic: SIL OFL 1.1. Ilustrações Fluent Emoji: MIT, (c) Microsoft Corporation.
