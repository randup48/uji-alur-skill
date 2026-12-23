---
name: uji-alur
description: Buat dan rawat test end-to-end Playwright untuk alur utama app, termasuk keadaan kosong, gagal, lambat, dan offline, dengan nama test yang tersambung ke acceptance criteria di docs/spek. Mode - rancang, tulis, audit, perbaiki. Pakai saat user minta test e2e, Playwright, Cypress-ke-Playwright, "tes alurnya", regression test, "pastiin gak rusak", cek acceptance criteria sudah teruji, test yang kadang lulus kadang gagal (flaky), atau setelah fitur dengan alur penting selesai dibangun dan sebelum rilis.
argument-hint: "[rancang|tulis|audit|perbaiki] [alur/fitur/file]"
---

# Uji Alur

Membuktikan pengguna bisa menyelesaikan tugasnya dari awal sampai akhir, juga saat keadaannya tidak ideal. **ui-polish** memeriksa apakah layarnya rapi;
skill ini memeriksa apakah layarnya **bekerja**.

Test e2e mahal dijalankan dan dirawat, jadi isinya sedikit dan penting. Aturan hitungan dan validasi diuji di unit test.

## Langkah 0
1. Daftar alur dari `docs/design.md` (tugas utama) dan `docs/spek/` (US dan AC). Belum ada → simpulkan 3–5 tugas dari router dan menu, lalu konfirmasi.
2. Cek yang sudah ada: `playwright.config.*`, folder test, cara login, data uji, CI. Pakai itu, jangan membuat susunan kedua.
3. **Uji di mana?** Bawaannya lokal atau lingkungan uji. Jangan menjalankan test yang menulis data ke production.
4. Pasang Playwright hanya setelah user setuju, karena menambah dependensi dan mengunduh browser.

## Aturan tetap
1. **Cari elemen seperti pengguna**: `getByRole` → `getByLabel` → `getByText` → `getByTestId`. Bukan kelas CSS atau XPath. Tidak ketemu lewat role sering
   berarti aksesibilitasnya yang kurang; perbaiki di app.
2. **Tunggu keadaan, bukan waktu.** `await expect(locator).toBeVisible()`, tidak pernah `waitForTimeout`.
3. **Tiap test berdiri sendiri**: membuat datanya sendiri, bisa dijalankan sendirian, acak, atau paralel.
4. **Pastikan akibatnya, bukan kliknya.** Setelah simpan: muat ulang halaman, datanya masih ada.
5. **Backend sendiri dipakai sungguhan di alur utama.** Yang dipalsukan: layanan luar, dan keadaan yang susah dibuat (gagal, lambat).
6. **Test yang belum pernah gagal belum terbukti.** Rusak sebentar perilakunya, lihat test-nya merah, lalu kembalikan.
7. **Test merah berarti cari tahu dulu mana yang salah.** Jangan melonggarkan `expect` atau menambah `retries` supaya hijau.
8. **Nama test menyebut AC**: `test('AC-2 penarikan ditolak kalau sudah disetujui', …)`. Spek lebih dari satu → sertakan nomornya:
   `001/AC-2 …`, karena nomor AC berulang di tiap spek.
9. Akun uji dari env, tidak ditulis di kode. Jangan memakai data orang sungguhan.

## Mode

### rancang: tentukan yang diuji
Tabel *Alur · AC · Keadaan · Kenapa penting · Prioritas*. Isi menurut **peluang rusak × akibatnya**. Mulai dari: login, tugas tersering, yang menyangkut uang
atau tidak bisa dibatalkan, dan yang pernah rusak. Tiap alur utama: satu jalur sukses dan 1–2 keadaan buruk yang paling mungkin.
Sebut juga yang sengaja **tidak** diuji di sini.

### tulis: buat test-nya
1. Belum ada susunan → salin [playwright.config.ts](assets/playwright.config.ts), sesuaikan perintah dan port.
2. Ikuti [contoh-alur.spec.ts](assets/contoh-alur.spec.ts) dan resep di [keadaan.md](reference/keadaan.md).
3. Page object hanya untuk layar yang dipakai tiga test atau lebih.
4. Jalankan: sekali biasa, lalu `--repeat-each=5` untuk melihat yang goyah, lalu buktikan bisa merah (aturan 6).
5. `node scripts/cek-uji.mjs <folder test> --spek docs/spek`.

### audit: nilai test yang ada
Jalankan script, lalu jawab: alur mana yang tidak terjaga? Test mana yang tetap hijau walau fiturnya rusak? Mana yang mengulang unit test?
Laporan: tabel cakupan AC, temuan P1–P3, dan usulan **hapus** selain usulan tambah.

### perbaiki: test merah atau goyah
1. Baca trace (`npx playwright show-trace`) sebelum mengubah apa pun.
2. Golongkan: **app rusak** (laporkan, lanjut dengan **bedah-bug**) · **perilaku memang berubah** (perbarui test sesuai spek) · **test rapuh** (perbaiki cara menunggu, data, atau
   locator) · **lingkungan** (server belum siap, data bentrok).
3. Buktikan stabil dengan `--repeat-each=20` untuk test itu.

## Alat
`node scripts/cek-uji.mjs <folder|file> [--spek <docs/spek>] [--json]` (Node ≥ 18, tanpa dependensi): `waitForTimeout`, `test.only`, `test.skip` tanpa alasan, `expect` tanpa `await`,
pengecekan sesaat (`expect(await x.isVisible())`), locator rapuh, `force: true`, test tanpa `expect`, password tertulis di kode, dan **AC yang belum punya test**.
`node scripts/selftest.mjs` wajib lulus setelah script diubah.

## Dasar keputusan
[dasar.md](reference/dasar.md) mencatat sumber tiap aturan, kekuatan buktinya (**A** standar · **B** riset · **C** panduan ahli · **D** pendapat), dan batasnya.
- Mengusulkan sesuatu yang mengubah hasil → sebut dasarnya dan tingkatnya. Tingkat D ditawarkan sebagai pilihan, tidak disebut aturan.
- Keputusan baru yang belum ada di sana → cari sumbernya dulu, termasuk yang membantah. Tidak ketemu → bilang terus terang bahwa itu pendapat.
- Jangan pernah mengarang sumber, angka, atau kutipan.

## Referensi
| File | Baca saat |
|---|---|
| [keadaan.md](reference/keadaan.md) | menguji kosong, gagal, lambat, offline, sesi habis, klik ganda, waktu; login dan data uji |
| [playwright.config.ts](assets/playwright.config.ts) | repo belum punya konfigurasi |
| [contoh-alur.spec.ts](assets/contoh-alur.spec.ts) | menulis test pertama |

## Selesai berarti
Alur utama hijau berulang kali, tiap test pernah terbukti merah, AC penting punya test, dan yang tidak diuji disebutkan.
