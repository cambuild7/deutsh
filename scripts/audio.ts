import { phrases, pairs, vocabulary, lessons } from '../lib/curriculum'
console.log(
  JSON.stringify([
    ...new Set([
      ...vocabulary.flatMap((v) => [v.de, v.example]),
      ...phrases.map((p) => p[0]),
      ...pairs.flatMap((p) => p.slice(0, 2)),
      ...lessons.map((l) => l.noun.de),
    ]),
  ]),
)
