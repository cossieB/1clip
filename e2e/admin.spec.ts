import { test, expect } from '@playwright/test';
import { fakeUser } from './fakeUser';

const adminPages = [
    '/admin',
    '/admin/games',
    '/admin/games/add',
    '/admin/companies',
    '/admin/companies/add',
    '/admin/platforms',
    '/admin/platforms/add',
    '/admin/actors',
    '/admin/actors/add',
];

test.describe('regular user', () => {
    test.beforeEach(async ({ page }) => {
        const user = fakeUser();
        // page.request shares cookies with the page, so this also signs the page in
        const response = await page.request.post('/api/auth/sign-up/email', {
            data: { ...user, name: user.username },
        });
        expect(response.ok()).toBe(true);
    });

    for (const path of adminPages) {
        test(`is redirected home from ${path}`, async ({ page }) => {
            await page.goto(path);

            await expect(page).toHaveURL('/');
            await page.waitForSelector('body[data-test-ready]');
            // still signed in, so the redirect was about the role
            await expect(page.getByRole('link', { name: 'Profile' })).toBeVisible();
            await expect(page.getByRole('navigation', { name: 'Admin' })).toHaveCount(0);
        });
    }
});
