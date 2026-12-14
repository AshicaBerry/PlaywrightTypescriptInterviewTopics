import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import { InMemoryDatabase } from '../src/support/utility/dbLevelUtility.js';
import { createUtilityCustomer } from '../src/support/utility/customerFactory.js';
import { signJwt } from '../src/support/utility/jwtHelper.js';
import { comparePngBuffers } from '../src/utils/compareImages.js';

test.describe('Framework utilities', () => {
  test('database utility supports CRUD operations', async () => {
    const database = new InMemoryDatabase<{ id: string; name: string }>();
    await database.insert({ id: '1', name: 'Laptop' });

    expect(await database.findById('1')).toEqual({ id: '1', name: 'Laptop' });
    expect(await database.count()).toBe(1);
    expect(await database.delete('1')).toBe(true);
    expect(await database.count()).toBe(0);
  });

  test('customer factory creates valid and invalid profiles', () => {
    const valid = createUtilityCustomer('valid', 'abc123');
    const invalid = createUtilityCustomer('invalid', 'abc123');

    expect(valid.username).toBe('test_abc123');
    expect(valid.email).toBe('test_abc123@example.test');
    expect(invalid.email).toBe('invalid-address');
  });

  test('JWT helper signs verifiable payload structure', () => {
    const token = signJwt({ sub: 'tomsmith' }, 'test-secret');
    const segments = token.split('.');

    expect(segments).toHaveLength(3);
    expect(JSON.parse(Buffer.from(segments[1] ?? '', 'base64url').toString())).toMatchObject({
      sub: 'tomsmith',
    });
  });

  test('image utility compares identical and different PNG buffers', () => {
    const createImage = (red: number, green: number, blue: number): Buffer => {
      const image = new PNG({ width: 1, height: 1 });
      image.data[0] = red;
      image.data[1] = green;
      image.data[2] = blue;
      image.data[3] = 255;
      return PNG.sync.write(image);
    };

    const red = createImage(255, 0, 0);
    expect(comparePngBuffers(red, red).identical).toBe(true);

    const blue = createImage(0, 0, 255);
    const result = comparePngBuffers(red, blue);
    expect(result.identical).toBe(false);
    expect(result.diffPixels).toBe(1);
  });

  test('login and customer API endpoints work', async ({ request, baseURL }) => {
    const login = await request.post(`${baseURL}/api/login`, {
      data: { username: 'tomsmith', password: 'SuperSecretPassword!' },
    });
    expect(login.ok()).toBe(true);
    expect(await login.json()).toMatchObject({ authenticated: true });

    const customer = await request.post(`${baseURL}/api/customers`, {
      data: { username: 'customer1', email: 'customer1@example.test' },
    });
    expect(customer.status()).toBe(201);
    expect(await customer.json()).toMatchObject({ id: 'customer-1', username: 'customer1' });
  });
});
