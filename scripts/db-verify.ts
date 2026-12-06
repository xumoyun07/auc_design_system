import { sql } from 'drizzle-orm';
import { closePool, db } from '../src/db/client.ts';

const EXPECTED = { schools: 8, programmes: 62, news: 163, pages: 19 };

async function count(table: string): Promise<number> {
  const result = await db.execute(sql.raw(`select count(*)::int as value from ${table}`));
  const rows = result.rows as Array<{ value: number }>;
  return rows[0].value;
}

async function main() {
  const actual = {
    schools: await count('schools'),
    programmes: await count('programmes'),
    news: await count('news_articles'),
    pages: await count('pages'),
  };
  let failed = false;
  for (const key of Object.keys(EXPECTED) as Array<keyof typeof EXPECTED>) {
    const ok = actual[key] === EXPECTED[key];
    if (!ok) failed = true;
    console.log((ok ? 'PASS' : 'FAIL') + ' ' + key + ': ' + actual[key] + ' (expected ' + EXPECTED[key] + ')');
  }
  const localeCounts = await db.execute(
    sql`select locale, count(*)::int as value from programme_translations group by locale order by locale`
  );
  console.log('programme translations:', JSON.stringify(localeCounts.rows));
  if (failed) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
