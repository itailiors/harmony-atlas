import { execSync } from 'node:child_process';

const env = { ...process.env, HARMONY_OFFLINE: '1' };
execSync('npx vite build', { stdio: 'inherit', env });
execSync('npx tsx scripts/generate.ts --offline', { stdio: 'inherit', env });
