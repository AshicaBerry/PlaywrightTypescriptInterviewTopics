import { test } from '@playwright/test';
import { Action } from './action.js';

/**
 * optional parameters for customer registration.
 */
export interface CustomerOptions {
  phone?: string;
}

export interface CustomerData {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
}

export async function createCustomer(
  identifier: string,
  options: CustomerOptions = {},
): Promise<CustomerData> {
  return test.step(`create customer with identifier: ${identifier}`, async () => {
    const phone = options.phone ?? '123456789';
    switch (identifier) {
      case 'validData':
        return {
          firstName: 'Test',
          lastName: 'One',
          address: '1 Test Street',
          city: 'Testville',
          state: 'Test State',
          zipCode: '123456',
          phone: phone,
          ssn: '123456789',
          username: `willow_${Date.now()}`,
          password: 'Test123!',
        };

      case 'invalidData':
        return {
          firstName: '',
          lastName: '',
          address: '',
          city: '',
          state: '',
          zipCode: '',
          phone: phone,
          ssn: '',
          username: '',
          password: '',
        };
      default:
        throw new Error(`Unknown customer identifier: ${identifier}`);
    }
  });
}

export async function customerRegistration(
  action: Action,
  firstName: string,
  lastName: string,
  address: string,
  city: string,
  state: string,
  zipCode: string,
  phoneNumber: string,
  ssn: string,
  username: string,
  password: string,
): Promise<void> {
  await action.openWebsite('http://127.0.0.1:4173/login');
  await action.fillElement('#username', username);
  await action.fillElement('#password', password);
}
