import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL });
  async onModuleInit() {
    await this.pool.query(`CREATE TABLE IF NOT EXISTS pipeline_requests (
      id BIGSERIAL PRIMARY KEY, reference UUID NOT NULL UNIQUE, request_id TEXT NOT NULL,
      name VARCHAR(80) NOT NULL, message VARCHAR(240) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
    console.log('Connected to PostgreSQL; pipeline_requests table ready.');
  }
  async save(name: string, message: string, requestId: string) {
    const { rows } = await this.pool.query(
      `INSERT INTO pipeline_requests (reference, request_id, name, message)
       VALUES (gen_random_uuid(), $1, $2, $3)
       RETURNING reference, request_id AS "requestId", name, message, created_at AS "processedAt"`,
      [requestId, name, message]);
    return rows[0];
  }
  async onModuleDestroy() { await this.pool.end(); }
}
