import { expect, test } from '@playwright/test';
import { batches, setupE2E } from './e2eFixtures';

test.describe('Page de détail d’un lot', () => {
  test('ajoute un lot au panier et retrouve la quantité enregistrée', async ({
    page,
  }) => {
    await setupE2E(page);
    await page.goto(`/batch/${batches[0].idBatch}`);

    await expect(
      page.getByRole('heading', { name: 'Pommes Gala' }),
    ).toBeVisible();
    await expect(page.getByText(/Quantité disponible\s*:\s*7/)).toBeVisible();
    await page.getByRole('spinbutton', { name: 'Quantité' }).fill('3');

    const addRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/carts/add') &&
        request.method() === 'POST',
    );
    await page.getByRole('button', { name: 'Ajouter au panier' }).click();

    expect((await addRequest).postDataJSON()).toEqual({
      idBatch: batches[0].idBatch,
      quantity: 3,
    });
    await expect(
      page.getByText('Quantité mise à jour avec succès !'),
    ).toBeVisible();

    await page.goto('/BasketPage');
    await expect(page.getByText('Pommes Gala')).toBeVisible();
    await expect(
      page.getByRole('spinbutton', { name: 'Quantité' }),
    ).toHaveValue('3');
  });

  test('affiche un message si le lot demandé est introuvable', async ({
    page,
  }) => {
    await setupE2E(page);
    await page.goto('/batch/999');

    await expect(page.getByText('Lot introuvable')).toBeVisible();
  });
});