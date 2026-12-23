# uji-alur

Test end-to-end Playwright untuk alur utama, termasuk keadaan kosong, gagal, dan offline.

Mode: `rancang` · `tulis` · `audit` · `perbaiki`

## Pasang

```bash
git clone https://github.com/randup48/uji-alur-skill ~/.claude/skills/uji-alur
```

Lalu di Claude Code: `/uji-alur rancang`.

## Alat

```bash
node scripts/cek-uji.mjs e2e --spek docs/spek
```

Bagian dari satu keluarga: product-design → identitas-brand → spek-fitur → angular-rapi → copywriter-human → ui-polish → uji-alur → siap-rilis, dan bedah-bug kapan saja.

Sumber tiap aturan dan kekuatan buktinya ada di [reference/dasar.md](reference/dasar.md).
