/**
 * Low level API calls  : register, login, set Pin, OTP
 */

import { Action } from '../action.js';

export async function loginAs(action: Action, username: string, password: string): Promise<void> {
  await action.fillElement('#username', username);
  await action.fillElement('#password', password);
  await action.clickElement('button[type="submit"]');
}
