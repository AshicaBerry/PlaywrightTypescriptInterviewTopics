/**
 * Factory pattern - Creates customers by identifier string
 */

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  email: string;
}

export type CustomerProfile = 'valid' | 'invalid';

export function createUtilityCustomer(
  profile: CustomerProfile,
  uniqueId = Date.now().toString(36),
): Customer {
  if (profile === 'valid') {
    return {
      id: uniqueId,
      firstName: 'Test',
      lastName: 'Customer',
      username: `test_${uniqueId}`,
      password: 'Test123!',
      email: `test_${uniqueId}@example.test`,
    };
  }

  return {
    id: uniqueId,
    firstName: '',
    lastName: '',
    username: '',
    password: '',
    email: 'invalid-address',
  };
}
