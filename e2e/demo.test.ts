import { expect, test } from '@playwright/test';

test('home page redirects to login', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL(/\/login$/);
	await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
});

test('login page shows the main authentication controls', async ({ page }) => {
	await page.goto('/login');

	await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
	await expect(page.getByLabel('Identifiant spécial')).toBeVisible();
	await expect(page.getByLabel('Mot de passe')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Connexion CAS' })).toBeVisible();
});

test('login form displays the backend error message when credentials are invalid', async ({ page }) => {
	await page.route('**/login', async (route) => {
		if (route.request().method() === 'POST') {
			await route.fulfill({
				status: 400,
				contentType: 'application/json',
				body: JSON.stringify({ message: "Le mdp n'est pas lié au compte" })
			});
			return;
		}

		await route.continue();
	});

	await page.goto('/login');
	await page.getByLabel('Identifiant spécial').fill('12537184');
	await page.getByLabel('Mot de passe').fill('wrong-password');
	await page.getByRole('button', { name: 'Se connecter' }).click();

	await expect(page.getByText("Le mdp n'est pas lié au compte")).toBeVisible();
});

test('CAS button points to the authentication endpoint', async ({ page }) => {
	await page.goto('/login');

	await expect(page.locator('a[href="/api/cas/login"]')).toBeVisible();
});
