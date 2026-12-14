import { test, expect } from '../src/support/apiFixture.js';
import { buildCustomer } from '../src/testData/dataBuilder.js';

test.describe('API contract suite', () => {
  test('status endpoint returns service health', async ({ api }) => {
    const response = await api.get('/api/status');

    expect(response.ok()).toBe(true);
    expect(await response.json()).toMatchObject({ status: 'ok', service: 'automation-demo' });
  });

  test('valid login returns token', async ({ api }) => {
    const response = await api.post('/api/login', {
      username: 'tomsmith',
      password: 'SuperSecretPassword!',
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, token: 'demo-token' });
  });

  test('invalid login is rejected', async ({ api }) => {
    const response = await api.post('/api/login', {
      username: 'invalid',
      password: 'invalid',
    });

    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ authenticated: false });
  });

  test('customer creation validates required fields', async ({ api }) => {
    const response = await api.post('/api/customers', {});

    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ error: 'username and email are required' });
  });

  test('customer creation accepts generated test data', async ({ api }) => {
    const customer = buildCustomer();
    const response = await api.post('/api/customers', customer);

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({
      username: customer.username,
      email: customer.email,
      firstName: customer.firstName,
      lastName: customer.lastName,
    });
  });

  test('customer retrieval returns the expected shape', async ({ api }) => {
    const response = await api.get('/api/customers');

    expect(response.ok()).toBe(true);
    const customers = (await response.json()) as Array<{
      id: string;
      username: string;
      email: string;
    }>;
    expect(customers).toHaveLength(1);
    expect(customers[0]).toMatchObject({ id: 'customer-1', username: 'tomsmith' });
  });
});
