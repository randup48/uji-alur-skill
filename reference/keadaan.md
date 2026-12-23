# Resep keadaan

`page.route` dipasang **sebelum** `page.goto`. Pola URL dibuat sesempit mungkin supaya permintaan lain tetap sungguhan.

```ts
// Kosong
await page.route('**/api/pesanan*', (r) => r.fulfill({ json: [] }));
await expect(page.getByText('Belum ada pesanan')).toBeVisible();

// Gagal, lalu berhasil setelah dicoba lagi
let gagal = true;
await page.route('**/api/pesanan*', (r) => (gagal ? r.fulfill({ status: 500, json: { kode: 'GALAT' } }) : r.fallback()));
await page.goto('/pesanan');
await expect(page.getByRole('alert')).toBeVisible();
gagal = false;
await page.getByRole('button', { name: 'Coba lagi' }).click();
await expect(page.getByRole('listitem').first()).toBeVisible();

// Lambat: tahan jawabannya sampai kerangka terlihat, tanpa menebak detik
let lepas!: () => void;
const tahan = new Promise<void>((ok) => { lepas = ok; });
await page.route('**/api/pesanan*', async (r) => { await tahan; await r.fallback(); });
await page.goto('/pesanan');
await expect(page.getByRole('status')).toBeVisible();
lepas();
await expect(page.getByRole('status')).toBeHidden();

// Offline di tengah pemakaian: isian tidak boleh hilang
await page.getByLabel('Catatan').fill('jangan hilang');
await context.setOffline(true);
await page.getByRole('button', { name: 'Simpan' }).click();
await expect(page.getByRole('alert')).toBeVisible();
await expect(page.getByLabel('Catatan')).toHaveValue('jangan hilang');
await context.setOffline(false);

// Klik ganda: hanya satu yang dibuat
let kirim = 0;
await page.route('**/api/pesanan', (r) => { if (r.request().method() === 'POST') kirim++; return r.fallback(); });
await page.getByRole('button', { name: 'Pesan' }).dblclick();
await expect(page.getByText('Pesanan dibuat')).toBeVisible();
expect(kirim).toBe(1);

// Sesi habis
await context.clearCookies();
await page.reload();
await expect(page).toHaveURL(/masuk/);

// Waktu: bekukan jam supaya "hari ini" selalu sama
await page.clock.setFixedTime(new Date('2026-01-31T23:59:00+07:00'));
```

- **Dua pengguna sekaligus**: dua `browser.newContext()` dalam satu test. Cocok untuk pengaju dan penyetuju.
- `r.fallback()` meneruskan ke handler lain atau ke jaringan; `r.continue()` langsung ke jaringan.
- Service worker bisa menangkap permintaan sebelum `page.route`. Mock tidak berpengaruh → `serviceWorkers: 'block'` di config.
- Zona dan bahasa ditetapkan di config (`timezoneId`, `locale`), supaya hasil di CI sama dengan di laptop.

## Login sekali untuk semua test
Buat project `setup` yang login, simpan `page.context().storageState({ path })`, lalu dipakai project lain lewat `storageState` dan `dependencies`. File sesinya masuk
`.gitignore`. Satu test khusus tetap menguji halaman login sungguhan. `storageState` tidak menyimpan `sessionStorage`; app yang menaruh token di sana perlu mengisinya
lewat `addInitScript`.

## Data uji
- Buat lewat API di `beforeEach` atau fixture, dengan nama unik (`uji-${testInfo.testId}`). Hapus sesudahnya kalau lingkungannya dipakai bersama.
- Jangan bergantung pada "data yang sudah ada di staging". Suatu hari datanya diubah orang.

## Menemukan test goyah
| Gejala | Biasanya |
|---|---|
| Gagal hanya di CI | mesin lebih lambat, menunggu waktu, bukan keadaan |
| Gagal kalau dijalankan bersama | data atau akun dipakai bergantian |
| Klik "berhasil" tapi tidak terjadi apa-apa | halaman belum siap dipakai; tunggu tanda siap yang terlihat |
| Gagal di tanggal tertentu | jam tidak dibekukan |

## Sumber
- https://playwright.dev/docs/best-practices
- https://playwright.dev/docs/mock
- https://playwright.dev/docs/auth
- https://playwright.dev/docs/clock
