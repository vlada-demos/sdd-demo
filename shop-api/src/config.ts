import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ENV_FILE = resolve(process.cwd(), '../.env');

export interface Config {
  mongoUri: string;
  port: number;
}

export function loadConfig(): Config {
  if (existsSync(ENV_FILE)) {
    process.loadEnvFile(ENV_FILE);
  }

  return {
    mongoUri: requireEnv('MONGO_URI'),
    port: Number(new URL(requireEnv('API_URL')).port || 80),
  };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}
