import { expect, test, type Page } from '@playwright/test';

const API = process.env.E2E_API_URL ?? 'http://localhost:4000/api';
const password = 'password123';
async function signUp(page: Page, tag: string) {
  const email = `${tag}-${Date.now()}@example.com`;
  await page.goto('/signup');
  await page.getByLabel('Name (optional)').fill('Ada Obi');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Welcome, Ada/ })).toBeVisible();
}
test('account reminders can be switched off and settings retains the choice', async ({ page }) => {
  await signUp(page, 'settings');
  if ((page.viewportSize()?.width ?? 1280) < 900)
    await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .getByRole('navigation', { name: 'Dashboard' })
    .getByRole('link', { name: 'Settings' })
    .click();
  const toggle = page.getByRole('checkbox', { name: 'Email me when follow-ups are due' });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await page.reload();
  await expect(toggle).not.toBeChecked();
});
test('another account cannot read or delete an application', async ({ page, request }) => {
  await signUp(page, 'owner');
  await page.getByRole('button', { name: 'Add application' }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/^Company/).fill('Kuda');
  await dialog.getByLabel(/^Role/).fill('Engineer');
  await dialog.getByRole('button', { name: 'Save' }).click();
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  const response = await request.get(`${API}/applications`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const id = (await response.json()).data[0].id;
  const other = await request.post(`${API}/auth/signup`, {
    data: { email: `other-${Date.now()}@example.com`, password },
  });
  const otherToken = (await other.json()).data.token;
  const headers = { authorization: `Bearer ${otherToken}` };
  expect((await request.get(`${API}/applications/${id}`, { headers })).status()).toBe(404);
  expect((await request.delete(`${API}/applications/${id}`, { headers })).status()).toBe(404);
});
