import { auditAllContrastPairs } from '../src/utils/theme.ts';

const rows = auditAllContrastPairs();
const failures = rows.filter((r) => !r.pass);

const pad = (val: string, len: number) => val.padEnd(len, ' ');

console.log('AUC One Design System — WCAG 2.1 Contrast Audit');
console.log('='.repeat(108));
console.log(
  `${pad('THEME', 7)} | ${pad('CATEGORY', 9)} | ${pad('PAIR', 36)} | ${pad('FG / BG', 25)} | ${pad('RATIO', 7)} | ${pad('MIN', 5)} | STATUS`
);
console.log('-'.repeat(108));

for (const row of rows) {
  const ratioStr = `${row.ratio.toFixed(2)}:1`;
  const minStr = `${row.minRatio.toFixed(1)}:1`;
  const colors = `${row.fgValue} / ${row.bgValue}`;
  const status = row.pass ? 'PASS' : 'FAIL';
  console.log(
    `${pad(row.theme, 7)} | ${pad(row.category, 9)} | ${pad(row.label, 36)} | ${pad(colors, 25)} | ${pad(ratioStr, 7)} | ${pad(minStr, 5)} | ${status}`
  );
}

console.log('='.repeat(108));
console.log(`Total pairs audited: ${rows.length} | Passed: ${rows.length - failures.length} | Failed: ${failures.length}`);

if (failures.length > 0) {
  console.error('\nContrast failures detected:');
  for (const f of failures) {
    console.error(`  - [${f.theme}] ${f.label}: ${f.ratio.toFixed(2)}:1 < ${f.minRatio.toFixed(1)}:1`);
  }
  process.exit(1);
}
