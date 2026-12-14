import { faker } from '@faker-js/faker';

export interface CustomerProfile {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export function buildCustomer(overrides: Partial<CustomerProfile> = {}): CustomerProfile {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    username:
      faker.internet
        .username({ firstName, lastName })
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') + faker.string.numeric(4),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    firstName,
    lastName,
    password: `Test${faker.string.alphanumeric(8)}!`,
    ...overrides,
  };
}
