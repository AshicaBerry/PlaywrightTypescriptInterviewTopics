import { test, expect } from '@playwright/test';

test('Advanced API: negative authorization and missing resource behavior', async ({
  request,
  baseURL,
}) => {
  const missing = await request.get(`${baseURL}/api/customers/no-such-tenant/no-such-user`);
  expect(missing.status()).toBe(404);

  const invalidLogin = await request.post(`${baseURL}/api/login`, {
    data: { username: '', password: '' },
  });
  expect(invalidLogin.status()).toBe(401);
});
