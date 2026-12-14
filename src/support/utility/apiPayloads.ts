/**
 * Request Payload builders
 */
export interface LoginPayload {
  username: string;
  password: string;
}

export interface CustomerPayload {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export function loginPayload(username: string, password: string): LoginPayload {
  return { username, password };
}

export function customerPayload(
  username: string,
  email: string,
  firstName = 'Test',
  lastName = 'Customer',
): CustomerPayload {
  return { username, email, firstName, lastName };
}
