import { expect, test } from '@playwright/test';

// Ganti nama, teks, dan rute sesuai app. Nama test diawali ID dari docs/spek supaya cakupannya bisa dicek.
test.describe('US-1 mencatat hal baru', () => {
  test('AC-1 catatan tetap ada setelah halaman dimuat ulang', async ({ page }, info) => {
    const isi = `uji-${info.testId}`;
    await page.goto('/');

    await page.getByLabel('Catatan baru').fill(isi);
    await page.getByRole('button', { name: 'Simpan' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: isi })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('listitem').filter({ hasText: isi })).toBeVisible();
  });

  test('AC-2 gagal menyimpan tidak menghilangkan tulisan', async ({ page }) => {
    await page.route('**/api/catatan', (r) => (r.request().method() === 'POST' ? r.fulfill({ status: 500 }) : r.fallback()));
    await page.goto('/');

    await page.getByLabel('Catatan baru').fill('jangan hilang');
    await page.getByRole('button', { name: 'Simpan' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByLabel('Catatan baru')).toHaveValue('jangan hilang');
  });
});
