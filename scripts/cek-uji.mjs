#!/usr/bin/env node
// Cek test Playwright: pola rapuh dan acceptance criteria yang belum punya test. Hasilnya kandidat.
// Pakai: node cek-uji.mjs <folder|file> [--spek <docs/spek>] [--json]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const asJson = flag('--json');
const spek = opt('--spek');
const target = args[0] ?? 'e2e';
for (const p of [target, spek]) if (p && !existsSync(p)) { console.error(`Tidak ada: ${p}`); process.exit(2); }

const walk = (p, re, out = []) => {
  if (statSync(p).isFile()) { if (re.test(p)) out.push(p); return out; }
  for (const e of readdirSync(p, { withFileTypes: true })) if (e.name !== 'node_modules' && !e.name.startsWith('.')) walk(join(p, e.name), re, out);
  return out;
};
const files = walk(target, /\.(spec|test|setup)\.[cm]?[jt]sx?$/);
const found = [];
const titles = [];

const RULES = [
  ['P1', /\.waitForTimeout\(/g, 'Menunggu waktu: tunggu keadaan lewat expect(locator)'],
  ['P1', /\b(?:test|it|describe)(?:\.describe)?\.only\(/g, 'Ada .only: test lain tidak dijalankan'],
  ['P1', /expect\(\s*await\s+[^;]*?\.(?:isVisible|isHidden|isEnabled|isDisabled|isChecked|textContent|innerText|inputValue|count)\(/g, 'Diperiksa sesaat, tidak menunggu: pakai await expect(locator).toBeVisible() / toHaveText() / toHaveCount()'],
  ['P1', /(?<!await\s)(?<!return\s)(?<![\w.])expect(?:\.soft)?\([^;\n]*\)(?:\.not)?\.(?:toBeVisible|toBeHidden|toHaveText|toContainText|toHaveURL|toHaveTitle|toHaveValue|toHaveCount|toBeEnabled|toBeDisabled|toBeChecked|toHaveAttribute|toHaveScreenshot)\(/g, 'expect tanpa await: hasilnya tidak pernah ditunggu'],
  ['P1', /(?:password|sandi|\bpin)[^;\n]{0,40}\.fill\(\s*['"][^'"]{4,}['"]/gi, 'Password/PIN tertulis di kode: ambil dari env'],
  ['P2', /\.locator\(\s*(['"`])(?:xpath=|\/\/|[.#][\w-]|[^'"`]*(?:>|:nth|\s\.))/g, 'Locator bergantung struktur/kelas: pakai getByRole / getByLabel / getByTestId'],
  ['P2', /force:\s*true/g, 'force: true melewati pengecekan yang dialami pengguna'],
  ['P2', /page\.\$\$?\(/g, 'page.$ sudah tidak disarankan: pakai locator'],
  ['P2', /waitForLoadState\(\s*['"]networkidle/g, 'networkidle tidak bisa diandalkan: tunggu tanda yang terlihat'],
  ['P2', /\btest\.(?:skip|fixme)\(\s*(?:\)|['"`])/g, 'Test dilewati: tulis alasannya, atau hapus'],
];

for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const src = raw.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`/])\/\/[^\n]*/g, (m, a = '') => a + m.slice(a.length).replace(/[^\n]/g, ' '));
  const line = (i) => src.slice(0, i).split('\n').length;
  const lines = raw.split('\n');
  const add = (level, l, text) => { if (!/cek-uji:\s*abaikan/.test(lines[l - 1] ?? '')) found.push({ level, file, line: l, text }); };
  for (const [level, re, text] of RULES) for (const m of src.matchAll(re)) add(level, line(m.index), text);

  const starts = [...src.matchAll(/(?<![\w.])test(?:\.only|\.skip|\.fixme)?\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1\s*,/g)];
  starts.forEach((m, i) => {
    const body = src.slice(m.index, starts[i + 1]?.index ?? src.length);
    const skipped = /^test\.(skip|fixme)/.test(m[0]);
    titles.push({ title: m[2], skipped });
    if (!skipped && !/\bexpect\b/.test(body) && !/\.setup\./.test(file)) add('P1', line(m.index), `"${m[2]}" tidak memastikan apa pun (tanpa expect)`);
  });
  for (const m of src.matchAll(/test\.describe\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/g)) titles.push({ title: m[2], skipped: false });
}

let cover = null;
if (spek) {
  const specs = walk(spek, /\.md$/);
  cover = [];
  // AC diberi nomor per spek. Kalau speknya lebih dari satu, test menyebut nomor spek: "001/AC-2 …"
  for (const f of specs) {
    const src = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
    const no = f.match(/(?:^|[\\/])(\d+)-[^\\/]*$/)?.[1];
    for (const m of src.matchAll(/^\s*[-*]\s+\*\*(AC-\d+)\*\*\s*([^\n]*)/gm)) {
      if (/^\(?\s*batal/i.test(m[2])) continue;
      const id = specs.length > 1 && no ? `${no}/${m[1]}` : m[1];
      const hit = titles.some((t) => !t.skipped && new RegExp(`(?<![\\w/-])${id.replace('/', '\\/')}(?!\\d)`).test(t.title));
      cover.push({ id, hit });
      if (!hit) found.push({ level: 'P2', file: f, line: 0, text: `${id} belum punya test: ${m[2].slice(0, 90)}` });
    }
  }
}

if (asJson) console.log(JSON.stringify(found, null, 1));
else {
  for (const f of found) console.log(`${f.level} ${f.file}${f.line ? `:${f.line}` : ''} ${f.text}`);
  if (cover) console.log(`\nCakupan: ${cover.filter((c) => c.hit).length} dari ${cover.length} AC punya test`);
  console.log(`${files.length} file · ${found.length} temuan`);
}
process.exitCode = found.some((f) => f.level === 'P1') ? 1 : 0;
