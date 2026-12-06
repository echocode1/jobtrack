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

test('notes are capped and scroll inside their own box', async ({ page, request }, info) => {
  // Seeding 50 notes would trip the API rate limit if both projects ran back to back.
  test.skip(info.project.name === 'phone', 'covered by the desktop run');
  await signUp(page, 'notes');
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  const headers = { authorization: `Bearer ${token}` };
  const app = await request.post(`${API}/applications`, {
    headers,
    data: { company: 'Acme', role: 'Dev' },
  });
  const id = (await app.json()).data.id;
  const long = 'A long pasted note. '.repeat(90);
  for (let i = 0; i < 50; i += 1) {
    expect(
      (
        await request.post(`${API}/applications/${id}/notes`, { headers, data: { body: long } })
      ).status(),
    ).toBe(201);
  }
  const over = await request.post(`${API}/applications/${id}/notes`, {
    headers,
    data: { body: 'one more' },
  });
  expect(over.status()).toBe(400);
  expect((await over.json()).message).toContain('50 notes');

  await page.goto(`/dashboard/applications/${id}`);
  await expect(page.getByText('50 of 50')).toBeVisible();
  await expect(page.getByText('Note limit reached')).toBeVisible();
  const list = page.getByLabel('Notes list');
  const box = await list.boundingBox();
  expect(box?.height ?? 0).toBeLessThanOrEqual(361);
  await expect(page.getByRole('button', { name: 'Show more' }).first()).toBeVisible();
});

test('the bell counts due follow-ups', async ({ page, request }) => {
  await signUp(page, 'bell');
  const token = await page.evaluate(() => localStorage.getItem('jobtrack.token'));
  await request.post(`${API}/applications`, {
    headers: { authorization: `Bearer ${token}` },
    data: { company: 'Kuda', role: 'Engineer', followUpAt: '2020-01-01' },
  });
  await page.reload();
  await page.getByRole('button', { name: /1 follow-ups due/ }).click();
  await expect(page.getByText('Engineer, Kuda')).toBeVisible();
});

test('legal and missing pages render', async ({ page }) => {
  for (const [path, heading] of [
    ['/privacy', 'Privacy'],
    ['/terms', 'Terms'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  const missing = await page.goto('/no-such-page');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
