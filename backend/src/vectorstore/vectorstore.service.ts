import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as fs from 'fs';
import * as path from 'path';

const EMBEDDING_MODEL = 'Xenova/bge-small-en-v1.5';
const CHUNK_SIZE = 800;
const OVERLAP = 100;

@Injectable()
export class VectorstoreService implements OnModuleInit {
  private readonly logger = new Logger(VectorstoreService.name);
  private extractor: any = null;

  constructor(private readonly db: DatabaseService) {}

  async onModuleInit() {
    this.logger.log('Loading embedding model (first run downloads ~45 MB)...');
    const transformers = await import('@xenova/transformers') as any;
    const pipeline = transformers.pipeline ?? transformers.default?.pipeline;
    this.extractor = await pipeline('feature-extraction', EMBEDDING_MODEL);
    this.logger.log('Embedding model ready.');
  }

  async embed(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    for (const text of texts) {
      const output = await this.extractor(text, { pooling: 'mean', normalize: true });
      results.push(Array.from(output.data as Float32Array));
    }
    return results;
  }

  async isPopulated(): Promise<boolean> {
    const rows = await this.db.query<{ count: string }>('SELECT COUNT(*) as count FROM document_chunks');
    return parseInt(rows[0].count, 10) > 0;
  }

  async query(queryText: string, k = 3): Promise<Array<{ content: string; source: string; title: string; relevance: number }>> {
    const [queryEmb] = await this.embed([queryText]);
    const vectorStr = `[${queryEmb.join(',')}]`;

    const rows = await this.db.query<any>(
      `SELECT content, source, title,
              1 - (embedding <=> $1::vector) AS similarity
       FROM document_chunks
       ORDER BY embedding <=> $1::vector
       LIMIT $2`,
      [vectorStr, k],
    );

    return rows.map((r) => ({
      content: r.content,
      source: r.source,
      title: r.title,
      relevance: parseFloat(r.similarity),
    }));
  }

  async ingestDocuments(dataDir = './data'): Promise<number> {
    const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.md'));
    if (!files.length) throw new Error(`No .md files found in ${dataDir}`);

    const texts: string[] = [];
    const metas: { source: string; title: string; filepath: string }[] = [];
    const chunkIds: string[] = [];
    let idx = 0;

    for (const file of files) {
      const filepath = path.join(dataDir, file);
      const content = fs.readFileSync(filepath, 'utf-8');
      const title = path.basename(file, '.md').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      for (const chunk of this.chunkText(content)) {
        texts.push(chunk);
        metas.push({ source: file, title, filepath });
        chunkIds.push(`chunk_${idx++}`);
      }
    }

    this.logger.log(`Generating embeddings for ${texts.length} chunks...`);
    const embeddings = await this.embed(texts);

    await this.db.query('DELETE FROM document_chunks');
    for (let i = 0; i < texts.length; i++) {
      const vectorStr = `[${embeddings[i].join(',')}]`;
      await this.db.query(
        `INSERT INTO document_chunks (chunk_id, content, embedding, source, title, filepath)
         VALUES ($1, $2, $3::vector, $4, $5, $6)
         ON CONFLICT (chunk_id) DO UPDATE
           SET content = EXCLUDED.content, embedding = EXCLUDED.embedding`,
        [chunkIds[i], texts[i], vectorStr, metas[i].source, metas[i].title, metas[i].filepath],
      );
    }

    return texts.length;
  }

  private chunkText(text: string): string[] {
    const paragraphs = text.split('\n\n').map((p) => p.trim()).filter(Boolean);
    const chunks: string[] = [];
    let current: string[] = [];
    let currentLen = 0;

    for (const para of paragraphs) {
      if (currentLen + para.length > CHUNK_SIZE && current.length) {
        chunks.push(current.join('\n\n'));
        let overlapChunk: string[] = [];
        let overlapLen = 0;
        for (const p of [...current].reverse()) {
          if (overlapLen + p.length <= OVERLAP) { overlapChunk.unshift(p); overlapLen += p.length; }
          else break;
        }
        current = overlapChunk;
        currentLen = overlapLen;
      }
      current.push(para);
      currentLen += para.length;
    }
    if (current.length) chunks.push(current.join('\n\n'));
    return chunks.length ? chunks : [text];
  }
}
