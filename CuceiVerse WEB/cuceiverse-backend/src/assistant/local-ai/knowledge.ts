import { PLATFORM_GUIDES } from '../data/platform-guides.data';
import { TRAMITES_DATA } from '../data/tramites.data';
import { normalizeText } from '../assistant.utils';

export type KnowledgeChunk = {
  id: string;
  kind: 'platform' | 'administrative';
  title: string;
  /** Texto que se le entrega al modelo o al alumno. */
  content: string;
  /** Texto que se indexa; incluye otras formas de preguntar lo mismo. */
  searchText: string;
  /** Cada forma de preguntar por separado, para la busqueda por significado. */
  phrases: string[];
  link?: string;
};

export type KnowledgeHit = { chunk: KnowledgeChunk; score: number };

export function buildKnowledgeChunks(): KnowledgeChunk[] {
  const guides = PLATFORM_GUIDES.map<KnowledgeChunk>((guide) => ({
    id: `guia-${guide.id}`,
    kind: 'platform',
    title: guide.title,
    content: guide.content,
    searchText: [guide.title, ...guide.aliases, guide.content].join('. '),
    phrases: [guide.title, ...guide.aliases, guide.content],
    link: guide.path,
  }));

  const tramites = TRAMITES_DATA.map<KnowledgeChunk>((tramite) => ({
    id: `tramite-${tramite.id}`,
    kind: 'administrative',
    title: tramite.title,
    content: [
      tramite.description,
      `Costo: ${tramite.cost}.`,
      `Tiempo: ${tramite.time}.`,
      `Lugar: ${tramite.location}.`,
      `Requisitos: ${tramite.requirements.join(' ')}`,
    ].join(' '),
    searchText: [tramite.title, ...tramite.aliases, tramite.description].join(
      '. ',
    ),
    phrases: [tramite.title, ...tramite.aliases, tramite.description],
    link: `/tramites?tramite=${tramite.id}`,
  }));

  return [...guides, ...tramites];
}

const STOPWORDS = new Set(
  'a al algo ante aqui asi como con cual cuales cuando de del desde donde el ella en entre era es esa ese eso esta este esto estan estoy fue ha hacer hago hay hola la las le les lo los mas me mi mis muy no nos o para pero por porque puedo que quien quiero se ser si sin sobre son su sus tan te tengo ti tiene tu tus un una uno y ya yo'.split(
    ' ',
  ),
);

/** Raiz muy simple: suficiente para igualar plurales y conjugaciones cortas. */
function stem(token: string): string {
  return token.length > 5 ? token.slice(0, 5) : token.replace(/s$/, '');
}

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(/[\s:]+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token))
    .map(stem);
}

/** Busqueda por palabras (BM25). Funciona aunque Ollama este apagado. */
export class LexicalIndex {
  private readonly documents: Array<{
    chunk: KnowledgeChunk;
    tokens: string[];
  }>;
  private readonly documentFrequency = new Map<string, number>();
  private readonly averageLength: number;

  constructor(chunks: KnowledgeChunk[]) {
    this.documents = chunks.map((chunk) => ({
      chunk,
      tokens: tokenize(chunk.searchText),
    }));
    for (const { tokens } of this.documents) {
      for (const token of new Set(tokens)) {
        this.documentFrequency.set(
          token,
          (this.documentFrequency.get(token) ?? 0) + 1,
        );
      }
    }
    this.averageLength =
      this.documents.reduce((sum, doc) => sum + doc.tokens.length, 0) /
      Math.max(this.documents.length, 1);
  }

  /** `coverage` es la parte de la pregunta que aparece en el documento (0-1). */
  search(query: string): Array<KnowledgeHit & { coverage: number }> {
    const queryTokens = [...new Set(tokenize(query))];
    if (queryTokens.length === 0) return [];
    const total = this.documents.length;

    return this.documents
      .map(({ chunk, tokens }) => {
        let score = 0;
        let matched = 0;
        for (const token of queryTokens) {
          const frequency = tokens.filter((item) => item === token).length;
          if (frequency === 0) continue;
          matched += 1;
          const df = this.documentFrequency.get(token) ?? 0;
          const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
          score +=
            (idf * frequency * 2.2) /
            (frequency +
              1.2 * (0.25 + 0.75 * (tokens.length / this.averageLength)));
        }
        return { chunk, score, coverage: matched / queryTokens.length };
      })
      .filter((hit) => hit.score > 0)
      .sort((left, right) => right.score - left.score);
  }
}

export function cosineSimilarity(left: number[], right: number[]): number {
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let i = 0; i < left.length; i += 1) {
    dot += left[i] * right[i];
    leftNorm += left[i] ** 2;
    rightNorm += right[i] ** 2;
  }
  return leftNorm && rightNorm ? dot / Math.sqrt(leftNorm * rightNorm) : 0;
}
