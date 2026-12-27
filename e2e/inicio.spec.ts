import { expect, test } from '@playwright/test';

test('la página de inicio muestra el nombre del proyecto', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('prueba-servidor');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('prueba-servidor');
});

test('al abrir la página cuenta una sola visita y muestra el total de hoy', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && new URL(r.url()).pathname === '/api/visitas') posts.push(r.url());
  });
  await page.goto('/');
  const hoy = page.getByText(/^Hoy: \d+ visitas?$/);
  await expect(hoy).toBeVisible();
  const n = Number((await hoy.textContent())?.match(/\d+/)?.[0]);
  expect(n).toBeGreaterThanOrEqual(1);
  expect(posts).toHaveLength(1);
});

test('con 320 px de ancho no hay desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await expect(page.getByText(/^Hoy: \d+ visitas?$/)).toBeVisible();
  const ancho = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    cliente: document.documentElement.clientWidth,
  }));
  expect(ancho.scroll).toBeLessThanOrEqual(ancho.cliente);
});

test('/salud responde 200: el servidor llega a la base', async ({ request }) => {
  const respuesta = await request.get('/salud');
  expect(respuesta.status()).toBe(200);
  expect(await respuesta.json()).toMatchObject({ estado: 'bien' });
});
