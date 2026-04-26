/**
 * Standalone ingest script — populates Neon pgvector with knowledge base embeddings.
 * Usage: npm run ingest
 */
import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = process.env.DATA_DIR ?? './data';
const CHUNK_SIZE = 800;
const OVERLAP = 100;

async function embed(extractor: any, texts: string[]): Promise<number[][]> {
  const results: number[][] = [];
  for (const t of texts) {
    const out = await extractor(t, { pooling: 'mean', normalize: true });
    results.push(Array.from(out.data as Float32Array));
  }
  return results;
}

function chunkText(text: string): string[] {
  const paragraphs = text.split('\n\n').map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current: string[] = [], len = 0;
  for (const para of paragraphs) {
    if (len + para.length > CHUNK_SIZE && current.length) {
      chunks.push(current.join('\n\n'));
      let ol: string[] = [], olen = 0;
      for (const p of [...current].reverse()) {
        if (olen + p.length <= OVERLAP) { ol.unshift(p); olen += p.length; } else break;
      }
      current = ol; len = olen;
    }
    current.push(para); len += para.length;
  }
  if (current.length) chunks.push(current.join('\n\n'));
  return chunks.length ? chunks : [text];
}

async function main() {
  console.log('CyberSentinel — Knowledge Base Ingestion (NestJS)');
  console.log('='.repeat(50));

  if (!process.env.DATABASE_URL) { console.error('ERROR: DATABASE_URL not set'); process.exit(1); }
  if (!process.env.GROQ_API_KEY)  { console.error('ERROR: GROQ_API_KEY not set');  process.exit(1); }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

  // Run migrations
  await pool.query(`CREATE EXTENSION IF NOT EXISTS vector`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS document_chunks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      chunk_id TEXT UNIQUE NOT NULL, content TEXT NOT NULL,
      embedding VECTOR(384) NOT NULL, source TEXT NOT NULL,
      title TEXT NOT NULL, filepath TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS document_chunks_embedding_idx ON document_chunks USING hnsw (embedding vector_cosine_ops)`);
  console.log('Migrations applied.');

  // Load embedding model
  console.log('Loading embedding model...');
  const transformers = await import('@xenova/transformers') as any;
  const pipeline = transformers.pipeline ?? transformers.default?.pipeline;
  const extractor = await pipeline('feature-extraction', 'Xenova/bge-small-en-v1.5');
  console.log('Model ready.');

  // Read files
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.md'));
  if (!files.length) { console.error(`No .md files in ${DATA_DIR}`); process.exit(1); }

  const texts: string[] = [], metas: any[] = [], ids: string[] = [];
  let idx = 0;
  for (const file of files) {
    const fp = path.join(DATA_DIR, file);
    const content = fs.readFileSync(fp, 'utf-8');
    const title = path.basename(file, '.md').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    for (const chunk of chunkText(content)) {
      texts.push(chunk); metas.push({ source: file, title, filepath: fp }); ids.push(`chunk_${idx++}`);
    }
  }

  console.log(`Generating embeddings for ${texts.length} chunks...`);
  const embeddings = await embed(extractor, texts);

  await pool.query('DELETE FROM document_chunks');
  for (let i = 0; i < texts.length; i++) {
    const vec = `[${embeddings[i].join(',')}]`;
    await pool.query(
      `INSERT INTO document_chunks (chunk_id, content, embedding, source, title, filepath)
       VALUES ($1, $2, $3::vector, $4, $5, $6)
       ON CONFLICT (chunk_id) DO UPDATE SET content = EXCLUDED.content, embedding = EXCLUDED.embedding`,
      [ids[i], texts[i], vec, metas[i].source, metas[i].title, metas[i].filepath],
    );
  }

  console.log(`\nSuccess! Ingested ${texts.length} chunks into Neon.`);
  await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
