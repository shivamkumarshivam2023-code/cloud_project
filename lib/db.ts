import { neon } from '@neondatabase/serverless';
import { randomUUID } from 'crypto';
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
export async function saveScenario(payload:unknown) {
  const id=randomUUID().replace(/-/g,'').slice(0,12);
  if(sql){
    await sql`CREATE TABLE IF NOT EXISTS scenarios (id TEXT PRIMARY KEY, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`INSERT INTO scenarios (id,payload) VALUES (${id},${JSON.stringify(payload)}::jsonb)`;
    return {id,persisted:true};
  }
  // Demo fallback is intentionally process-local; configure DATABASE_URL for durable shareable links.
  memory.set(id,payload); return {id,persisted:false};
}
const memory=new Map<string,unknown>();
export async function getScenario(id:string) {
  if(sql){
    await sql`CREATE TABLE IF NOT EXISTS scenarios (id TEXT PRIMARY KEY, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    const rows=await sql`SELECT payload FROM scenarios WHERE id=${id} LIMIT 1`;
    return rows[0]?.payload ?? null;
  }
  return memory.get(id) ?? null;
}
export async function listScenarios() {
  if(sql){
    await sql`CREATE TABLE IF NOT EXISTS scenarios (id TEXT PRIMARY KEY, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    return await sql`SELECT id,payload,created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`;
  }
  return [...memory.entries()].map(([id,payload])=>({id,payload,created_at:new Date().toISOString()}));
}
