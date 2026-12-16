import { expect, test } from '@playwright/test';
import { batches, setupE2E } from './e2eFixtures';

test.describe('Page panier', () => {
  test('met à jour la quantité et recalcule le total', async ({ page }) => {
    await setupE2E(page, {
      initialCart: [{ batch: batches[0], quantity: 2 }],
    });
    await page.goto('/BasketPage');

    await expect(
      page.getByRole('heading', { name: 'Votre panier' }),
    ).toBeVisible();
    const quantity = page.getByRole('spinbutton', { name: 'Quantité' });
    await expect(quantity).toHaveValue('2');
    await quantity.fill('3');

    const updateRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/carts/updateQuantity/100') &&
        request.method() === 'PATCH',
    );
    await page.getByRole('button', { name: 'Valider' }).click();

    expect((await updateRequest).postDataJSON()).toEqual({ quantity: 3 });
    await expect(quantity).toHaveValue('3');
    await expect(page.getByText('Total : 10.50€')).toBeVisible();
  });

  test('retire un article et affiche le panier vide', async ({ page }) => {
    await setupE2E(page, {
      initialCart: [{ batch: batches[0], quantity: 1 }],
    });
    await page.goto('/BasketPage');

    const removeRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/carts/delete/100') &&
        request.method() === 'DELETE',
    );
    await page.getByRole('button', { name: 'Retirer' }).click();

    await removeRequest;
    await expect(page.getByText('Panier vide')).toBeVisible();
  });
});