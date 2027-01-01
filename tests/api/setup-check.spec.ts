import { expect, test } from '@playwright/test';

test('API returns products', async ({ request }) => {
  const response = await request.get('/products');

  expect(response.status()).toBe(200);
});