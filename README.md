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

## Referensi & kredit

Skill ini berdiri di atas karya orang lain. Terima kasih untuk:

- **Playwright**: [Best Practices](https://playwright.dev/docs/best-practices) · [Authentication](https://playwright.dev/docs/auth) · [Mock APIs](https://playwright.dev/docs/mock) · [Clock](https://playwright.dev/docs/clock)

Aturannya ditulis ulang dengan kata sendiri; kesalahan tafsir tanggung jawab skill ini. Hak cipta dan merek milik pemiliknya masing-masing, dan pencantuman
di sini bukan berarti mereka mendukung atau terkait dengan skill ini. Kekuatan bukti dan batas tiap aturan ada di [reference/dasar.md](reference/dasar.md).
