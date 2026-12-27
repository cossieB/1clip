import { test, expect } from '@playwright/test';
import { fakeUser } from './fakeUser';

test("invalid login", async ({ page }) => {
    await page.goto('http://localhost:1337/auth/signin', {
        waitUntil: 'domcontentloaded'
    });
    await page.waitForSelector("body[data-test-ready]")
    const user = fakeUser(); // never registered
    const submitBtn = page.getByRole('button', { name: 'Submit' });
    const usernameInput = page.getByTestId("username");
    const passwordInput = page.getByTestId("password");

    await expect(submitBtn).toBeDisabled();

    await usernameInput.click();
    await usernameInput.fill(user.username);
    await expect(submitBtn).toBeDisabled();

    await usernameInput.press('Tab');
    await passwordInput.fill(user.password);
    await passwordInput.press('Tab');

    await expect(submitBtn).toBeEnabled();
    const responsePromise = page.waitForResponse('http://localhost:1337/api/auth/sign-in/username');
    await submitBtn.click();
    const response = await responsePromise;
    expect(response.status()).toBe(401);
});

test('valid login', async ({ page }) => {
    await page.goto('http://localhost:1337/auth/signin?redirect=/profile', {
        waitUntil: 'domcontentloaded'
    });
    await page.waitForSelector("body[data-test-ready]")
    await page.getByTestId("username").click();
    await page.getByTestId("username").fill('testuser');
    await page.getByTestId("username").press('Tab');
    await page.getByTestId("password").fill('Password123!');
    await page.getByTestId("password").press('Tab');
    const responsePromise = page.waitForResponse('http://localhost:1337/api/auth/sign-in/username');
    await page.getByRole('button', { name: 'Submit' }).click();
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    await page.waitForURL("**/profile")    
});

test('signup flow', async ({ page, request }) => {
    const { username, email, password } = fakeUser()
    await page.goto('http://localhost:1337/auth/signup', {
        waitUntil: "domcontentloaded"
    });
    await page.waitForSelector("body[data-test-ready]")    
    await page.getByTestId("email").click();
    await page.getByTestId("email").fill(email);
    await page.getByTestId("email").press('Tab');
    await page.getByTestId("username").fill(username);
    await page.getByTestId("username").press('Tab');
    await page.getByTestId("password").fill(password);
    await page.getByTestId("password").press('Tab');
    await page.getByTestId("confirmPassword").fill(password);
    await page.getByTestId("confirmPassword").press('Tab');
    const responsePromise = page.waitForResponse('http://localhost:1337/api/auth/sign-up/email');
    await page.getByRole('button', { name: 'Submit' }).click();
    const response = await responsePromise;
    expect(response.ok()).toBe(true)
    const verificationReminder = page.getByText("Your account is unverified")
    // signup doesn't navigate; the reminder appearing shows we're signed in
    await expect(verificationReminder).toBeVisible()
    
    //verify
    const emailResponse = await request.get("/api/testing/verification-token", { params: { email } });
    const verificationLink = await emailResponse.text()
    expect(emailResponse.ok()).toBe(true)
    await page.goto(verificationLink)
    await page.waitForSelector("body[data-test-ready]")   
    // wait for the session to load, or the reminder is "not visible" trivially
    await expect(page.getByRole('link', { name: 'Profile' })).toBeVisible()
    await expect(verificationReminder).not.toBeVisible()
});