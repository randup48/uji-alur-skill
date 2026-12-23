#!/usr/bin/env node
// Uji mandiri cek-uji.mjs. File contoh dibuat di folder sementara supaya tidak ikut terbaca sebagai test sungguhan.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'uji-alur-'));
const run = (...a) => JSON.parse(spawnSync(process.execPath, [join(here, 'cek-uji.mjs'), ...a, '--json'], { encoding: 'utf8' }).stdout);
const SALAH = `
test.only('AC-1 buka', async ({ page }) => {
  await page.waitForTimeout(3000);
  expect(await page.getByText('x').isVisible()).toBe(true);
  expect(page.getByText('x')).toBeVisible();
  await page.locator('.btn > span').click({ force: true });
  await page.getByLabel('Password').fill('rahasia123');
});
test('tanpa bukti', async ({ page }) => { await page.goto('/'); });
test.skip('AC-3 dilewati', async () => { expect(1).toBe(1); });
`;
const EXPECT = ['Menunggu waktu', '.only', 'Diperiksa sesaat', 'tanpa await', 'Locator bergantung', 'force: true', 'Password/PIN', 'tidak memastikan apa pun', 'dilewati', 'AC-2 belum punya test', 'AC-3 belum punya test'];
let fail = 0;
try {
  for (const d of ['salah', 'ok', 'spek1', 'spek2']) mkdirSync(join(tmp, d));
  writeFileSync(join(tmp, 'salah/a.spec.ts'), SALAH);
  copyFileSync(join(here, '../assets/contoh-alur.spec.ts'), join(tmp, 'ok/a.spec.ts'));
  writeFileSync(join(tmp, 'spek1/001-x.md'), '- **AC-1** a\n- **AC-2** b\n- **AC-3** c\n- **AC-4** (batal) d\n');
  writeFileSync(join(tmp, 'spek2/001-x.md'), '- **AC-1** a\n- **AC-2** b\n');
  const bad = run(join(tmp, 'salah'), '--spek', join(tmp, 'spek1'));
  for (const t of EXPECT) if (!bad.some((f) => f.text.includes(t))) { fail++; console.log(`GAGAL tidak tertangkap: ${t}`); }
  if (bad.some((f) => /AC-[14] belum/.test(f.text))) { fail++; console.log('GAGAL AC-1/AC-4 seharusnya tidak dilaporkan'); }
  for (const f of run(join(tmp, 'ok'), '--spek', join(tmp, 'spek2'))) { fail++; console.log(`GAGAL salah tangkap di contoh: ${f.line} ${f.text}`); }
} finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(fail ? `\n${fail} gagal` : `lulus · ${EXPECT.length} pola tertangkap, contoh bersih`);
process.exitCode = fail ? 1 : 0;
