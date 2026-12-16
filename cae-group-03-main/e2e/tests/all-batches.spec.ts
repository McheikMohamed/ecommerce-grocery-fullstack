import { expect, test } from '@playwright/test';
import { setupE2E } from './e2eFixtures';

test.describe('Historique de tous les lots', () => {
  test.beforeEach(async ({ page }) => {
    await setupE2E(page, { role: 'MANAGER' });
    await page.goto('/all-batches');
  });

  test('affiche les lots de chaque statut', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Historique des lots' }),
    ).toBeVisible();
    await expect(page.getByText('Lots approuvés')).toBeVisible();
    await expect(page.getByText('Lots refusés')).toBeVisible();
    await expect(
      page.getByText("Lots en attente d'approbation"),
    ).toBeVisible();
    await expect(
      page.getByText('Lots mis en vente actuellement'),
    ).toBeVisible();
    await expect(
      page.getByText('Lots mis en vente dans le passé'),
    ).toBeVisible();
    await expect(page.getByText('Qualite insuffisante')).toBeVisible();
    await expect(page.getByText('Pommes Gala')).toBeVisible();
  });

  test('marque un lot approuvé comme livré et le met en vente', async ({
    page,
  }) => {
    const statusRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/batches/101/status') &&
        request.method() === 'PATCH',
    );
    await page.getByRole('button', { name: 'livré' }).click();

    expect((await statusRequest).postDataJSON()).toMatchObject({
      status: 'available',
    });
    await expect(
      page.getByRole('link', { name: /Carottes/ }),
    ).toHaveAttribute('href', '/batch-info/101');
  });
});