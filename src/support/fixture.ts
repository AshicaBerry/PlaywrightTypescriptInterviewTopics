/**
 * Playwright custom fixtures - DI for tests
 */
import { test as base } from '@playwright/test';
import { Action } from './action.js';
import { Check } from './check.js';
import { LoginPage } from '../pages/LoginPage.js';
import { SecureAreaPage } from '../pages/SecureAreaPage.js';

/**
 * Type alias is being used where we give custom name to a type. In this case, we are defining a type alias called loginFunction that represents a function signature.
 * loginFunction is a type definition for a function that takes a username and password as parameters and returns a Promise<void>. This type can be used to define the signature of login functions in your tests.
 */
export type loginFunction = (username: string, password: string) => Promise<void>;

/**
 * MyFixtures is a type definition that represents the structure of the custom fixtures we are creating for our Playwright tests. It defines two properties:
 * action: An instance of the Action class, which provides methods for interacting with the web page.
 * login: A function that matches the loginFunction type signature, allowing tests to perform login actions.
 */
type MyFixtures = {
  action: Action;
  check: Check;
  loginPage: LoginPage;
  secureAreaPage: SecureAreaPage;
  login: loginFunction;
};

/**
 * base.extend<MyFixtures>() is a method provided by Playwright's test framework that allows us to extend the base test functionality with our custom fixtures.
 * By passing MyFixtures as a type parameter, we are telling TypeScript that our extended test will include the properties defined in MyFixtures.
 * This means that when we use the test object in our tests, it will have access to the action and login fixtures, allowing us to perform actions on the page and execute login functionality.
 */
export const test = base.extend<MyFixtures>({
  //Instantiate Action class with playwright page object and make it available to all tests
  action: async ({ page }, use) => {
    await use(new Action(page));
  },
  check: async ({ page }, use) => {
    await use(new Check(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  secureAreaPage: async ({ page }, use) => {
    await use(new SecureAreaPage(page));
  },
  login: async ({ loginPage, baseURL }, use) => {
    await use(async (username: string, password: string) => {
      await loginPage.open(baseURL ?? 'http://127.0.0.1:4173');
      await loginPage.login(username, password);
    });
  },
});

export { expect } from '@playwright/test';
