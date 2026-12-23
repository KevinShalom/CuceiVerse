import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

import {
  buildKnowledgeChunks,
  cosineSimilarity,
  KnowledgeChunk,
  LexicalIndex,
} from './knowledge';
import { OllamaClient } from './ollama.client';

export type RankedKnowledge = {
  chunk: KnowledgeChunk;
  /** El fragmento trata de lo que se pregunto. */
  relevant: boolean;
  /** Tan claro que se puede responder con el sin pasar por el modelo. */
  confident: boolean;
};

/**
 * Medidos con bge-m3: las dudas de la plataforma quedan sobre 0.5 y casi todo lo
 * ajeno debajo. Con otro modelo de embeddings hay que volver a medirlos.
 */
const RELEVANT_SIMILARITY = 0.5;
const CONFIDENT_SIMILARITY = 0.6;

/**
 * Promedia el parecido con el tema completo y con su frase mas cercana: el tema
 * solo pierde preguntas cortas y las frases solas aceptan casi cualquier cosa.
 */
function scoreTopic(query: number[], [topic, ...phrases]: number[][]): number {
  const best = Math.max(
    ...phrases.map((vector) => cosineSimilarity(query, vector)),
  );
  return (cosineSimilarity(query, topic) + best) / 2;
}

@Injectable()
export class KnowledgeService implements OnModuleInit {
  private readonly logger = new Logger(KnowledgeService.name);
  private readonly chunks = buildKnowledgeChunks();
  private readonly lexical = new LexicalIndex(this.chunks);
  private embeddings: number[][][] | null = null;
  private indexing: Promise<void> | null = null;

  constructor(private readonly ollama: OllamaClient) {}

  onModuleInit() {
    // En segundo plano: el backend arranca igual si Ollama esta apagado.
    void this.ensureEmbeddings();
  }

  async search(query: string, limit = 4): Promise<RankedKnowledge[]> {
    return (
      (await this.semanticSearch(query, limit)) ??
      this.lexicalSearch(query, limit)
    );
  }

  private async semanticSearch(
    query: string,
    limit: number,
  ): Promise<RankedKnowledge[] | null> {
    await this.ensureEmbeddings();
    if (!this.embeddings) return null;
    const embedded = await this.ollama.embed([query]);
    if (!embedded) return null;

    return this.embeddings
      .map((vectors, index) => ({
        chunk: this.chunks[index],
        score: scoreTopic(embedded[0], vectors),
      }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit)
      .map(({ chunk, score }) => ({
        chunk,
        relevant: score >= RELEVANT_SIMILARITY,
        confident: score >= CONFIDENT_SIMILARITY,
      }));
  }

  private lexicalSearch(query: string, limit: number): RankedKnowledge[] {
    return this.lexical
      .search(query)
      .slice(0, limit)
      .map(({ chunk, coverage }) => ({
        chunk,
        relevant: coverage >= 0.5,
        confident: coverage >= 0.65,
      }));
  }

  private ensureEmbeddings(): Promise<void> {
    if (this.embeddings) return Promise.resolve();
    this.indexing ??= this.ollama
      .embed(
        this.chunks.flatMap((chunk) => [chunk.searchText, ...chunk.phrases]),
      )
      .then((vectors) => {
        if (!vectors) return;
        let offset = 0;
        this.embeddings = this.chunks.map(({ phrases }) =>
          vectors.slice(offset, (offset += phrases.length + 1)),
        );
        this.logger.log(
          `Base de conocimiento lista: ${this.chunks.length} temas.`,
        );
      })
      .finally(() => {
        this.indexing = null;
      });
    return this.indexing;
  }
}
