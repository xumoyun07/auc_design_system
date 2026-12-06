import { execFileSync } from 'node:child_process';
import { mkdirSync, openSync, closeSync } from 'node:fs';
import path from 'node:path';

const container = process.env.AUC_DB_CONTAINER ?? 'auc-db-dev';
const dir = process.env.AUC_BACKUP_DIR ?? path.resolve('backups');
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const target = path.join(dir, 'auc-' + stamp + '.dump');
const fd = openSync(target, 'w');
try {
  execFileSync(
    'docker',
    ['exec', container, 'pg_dump', '-U', 'auc', '-d', 'auc', '-Fc'],
    { stdio: ['ignore', fd, 'inherit'] }
  );
  console.log('backup written:', target);
} finally {
  closeSync(fd);
}
