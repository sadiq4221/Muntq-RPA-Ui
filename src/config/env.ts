import path from 'node:path';
import dotenv from 'dotenv';

const root = path.resolve(__dirname, '../..');
dotenv.config({ path: path.join(root, '.env'), quiet: true });

export interface Credentials {
  email: string;
  password: string;
}

function credentials(prefix: 'USER' | 'ADMIN'): Credentials | undefined {
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  return email && password ? { email, password } : undefined;
}

export const env = {
  baseURL: process.env.BASE_URL || 'https://muntqrpa.qbscocloud.net',
  user: credentials('USER'),
  admin: credentials('ADMIN'),
  runLiveNegative: process.env.RUN_LIVE_NEGATIVE === '1',
};

/** Saved sign-in sessions, written by the setup projects. */
export const authFile = {
  user: path.join(root, '.auth/user.json'),
  admin: path.join(root, '.auth/admin.json'),
};
