import { expect, test } from '@playwright/test';
import { setupE2E } from './e2eFixtures';

test.describe('Page de changement du mot de passe', () => {
  test.beforeEach(async ({ page }) => {
    await setupE2E(page);
    await page.goto('/change-password');
  });

  test('modifie le mot de passe avec des valeurs valides', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Changer le mot de passe' }),
    ).toBeVisible();
    await page.getByLabel('Ancien mot de passe').fill('CurrentPassword1!');
    await page
      .getByLabel('Nouveau mot de passe', { exact: true })
      .fill('NewPassword2!');
    await page
      .getByLabel('Confirmer le nouveau mot de passe')
      .fill('NewPassword2!');

    const updateRequest = page.waitForRequest(
      (request) =>
        request.url().includes('/api/auths/updatePassword') &&
        request.method() === 'PATCH',
    );
    await page
      .getByRole('button', { name: 'Changer le mot de passe' })
      .click();

    const request = await updateRequest;
    expect(request.postDataJSON()).toMatchObject({
      email: 'e2e@example.com',
      oldPassword: 'CurrentPassword1!',
      newPassword: 'NewPassword2!',
      confirmPassword: 'NewPassword2!',
    });
    await expect(
      page.getByText(/Le mot de passe a été modifié avec succès/),
    ).toBeVisible();
  });

  test('signale un ancien mot de passe incorrect', async ({ page }) => {
    await page.getByLabel('Ancien mot de passe').fill('WrongPassword1!');
    await page
      .getByLabel('Nouveau mot de passe', { exact: true })
      .fill('NewPassword2!');
    await page
      .getByLabel('Confirmer le nouveau mot de passe')
      .fill('NewPassword2!');

    await page
      .getByRole('button', { name: 'Changer le mot de passe' })
      .click();

    await expect(page.getByText('Mot de passe incorrect')).toBeVisible();
    await expect(page).toHaveURL(/change-password$/);
  });
});