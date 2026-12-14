import { test, expect } from '@playwright/test';

test('Advanced API: bearer-style Authorization header', async ({ request, baseURL }) => {
  const login = await request.post(`${baseURL}/api/login`, {
    data: { username: 'tomsmith', password: 'SuperSecretPassword!' },
  });
  const loginBody = (await login.json()) as { token: string };

  const protectedResponse = await request.get(`${baseURL}/api/customers`, {
    headers: { Authorization: `Bearer ${loginBody.token}` },
  });
  expect(protectedResponse.status()).toBe(200);
});
