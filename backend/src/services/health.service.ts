import { pool } from '../db';

export interface HealthStatus {
  status: string;
  database: string;
  timestamp: string;
}

/** Checks that the database is reachable and builds the health payload. */
export async function getHealth(): Promise<HealthStatus> {
  await pool.query('SELECT 1');
  return { status: 'ok', database: 'up', timestamp: new Date().toISOString() };
}
