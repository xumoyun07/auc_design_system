import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/db-restore.mjs <backup.dump>');
  process.exit(1);
}
statSync(file);
const container = process.env.AUC_DB_CONTAINER ?? 'auc-db-dev';
const inside = '/tmp/auc-restore.dump';

execFileSync('docker', ['cp', path.resolve(file), container + ':' + inside], { stdio: 'inherit' });
try {
  execFileSync(
    'docker',
    ['exec', container, 'pg_restore', '-U', 'auc', '-d', 'auc', '--clean', '--if-exists', '--no-owner', inside],
    { stdio: 'inherit' }
  );
  console.log('restored:', file);
} finally {
  try {
    execFileSync('docker', ['exec', container, 'rm', '-f', inside], { stdio: 'ignore' });
  } catch {
    // ignore cleanup failure
  }
}
