import { expect, test } from '@playwright/test';
import { setupE2E } from './e2eFixtures';

test.describe('Tableau de bord', () => {
  test.beforeEach(async ({ page }) => {
    await setupE2E(page, { role: 'MANAGER' });
    await page.goto('/dashboard');
  });

  test('filtre les produits par recherche', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Pommes Gala')).toBeVisible();
    await expect(page.getByText('Poires', { exact: true })).toBeVisible();

    await page.getByPlaceholder('Recherche...').fill('Pommes');

    await expect(page.getByText('Pommes Gala')).toBeVisible();
    await expect(page.getByText('Poires', { exact: true })).toHaveCount(0);
  });

  test('ajoute un type de produit et le recharge', async ({ page }) => {
    await page
      .getByRole('button', { name: 'Ajouter/ un nouveau type' })
      .click();
    await page.getByLabel('Nom du type').fill('Herbes aromatiques');

    const createRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/batches/AddProductTypes') &&
        request.method() === 'POST',
    );
    await page.getByRole('button', { name: 'Ajouter', exact: true }).click();

    expect((await createRequest).postDataJSON()).toEqual({
      libelle: 'Herbes aromatiques',
    });
    await page.getByRole('button', { name: 'Ajouter/ un nouveau type' }).click();
    await expect(page.getByText('Herbes aromatiques')).toBeVisible();
  });
});