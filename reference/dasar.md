# Dasar keputusan

Dari mana aturan di skill ini berasal, seberapa kuat buktinya, dan di mana batasnya. Saat menjelaskan keputusan ke user, sebut tingkatnya:
"standar bilang", "riset menunjukkan", atau "ini pendapat saya".

| Tingkat | Artinya | Sikap |
|---|---|---|
| **A** | standar atau dokumentasi resmi alatnya | ikuti; menyimpang butuh alasan tertulis |
| **B** | riset atau pengujian pengguna yang diterbitkan | ikuti kalau konteksnya mirip |
| **C** | panduan ahli atau sistem desain besar | bawaan yang baik, boleh kalah oleh kebutuhan app |
| **D** | pendapat atau pengalaman, **tanpa sumber** | tawarkan sebagai pilihan, jangan disebut aturan |

Sumber bertanda ✓ dicek 2026-12-23 lewat hasil pencarian (kutipan atau ringkasan halamannya, bukan seluruh isi). Tanpa ✓ = dari versi sebelumnya atau pengetahuan umum, belum dibuka ulang.

## Aturan yang punya dasar

| Aturan | Sumber | Tingkat | Batas / yang membantah |
|---|---|---|---|
| Locator menurut yang dilihat pengguna, tunggu keadaan, test berdiri sendiri, layanan luar dipalsukan | [Playwright: best practices](https://playwright.dev/docs/best-practices) | A | cocokkan dengan versi Playwright repo |
| Login disimpan sekali | [auth](https://playwright.dev/docs/auth) | A | file state berisi sesi: jangan di-commit |
| Memalsukan jaringan | [mock](https://playwright.dev/docs/mock) | A | alur utama tetap memakai backend sendiri |
| Memalsukan waktu | [clock](https://playwright.dev/docs/clock) | A |  |

## Tingkat D: belum punya sumber

- `--repeat-each` 5 dan 20, page object mulai 3 test, 1–2 keadaan buruk per alur.
- "Test yang belum pernah gagal belum terbukti": prinsip kerja kami.
- Prioritas = peluang rusak × akibatnya: cara pikir risiko yang umum, belum dicarikan sumbernya.

## Menambah atau mengubah aturan
1. Cari sumbernya dulu, termasuk yang **membantah**. Buka halamannya, jangan mengandalkan ingatan atau ringkasan orang.
2. Tulis barisnya di sini: aturan, sumber, tingkat, batas. Tidak ketemu → tingkat D, dan katakan begitu.
3. Sumber saling bertentangan → tulis keduanya, pilih bersama user.
4. Aturan yang terbukti salah **dihapus atau dikoreksi**, lalu dicatat di *Koreksi*.
