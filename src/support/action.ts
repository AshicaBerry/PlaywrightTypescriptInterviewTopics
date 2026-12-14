/**
 * All UI interactions are defined here ( click, fill, navigate, API)
 */

import { Page, test } from '@playwright/test';

export class Action {
  readonly page: Page; // page reference must never be swapped mid-test
  constructor(page: Page) {
    this.page = page;
  }

  //Navigate to a URL and wait for the DOM to be ready
  async openWebsite(url: string): Promise<void> {
    await test.step(`open website: ${url}`, async () => {
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    });
  }

  async clickElement(selector: string): Promise<void> {
    await test.step(`click element: ${selector}`, async () => {
      await this.page.locator(selector).click();
    });
  }

  async fillElement(selector: string, value: string): Promise<void> {
    await test.step(`fill element: ${selector}`, async () => {
      await this.page.locator(selector).fill(value);
    });
  }

  async getText(selector: string): Promise<string> {
    return test.step(`read text: ${selector}`, async () => {
      return (await this.page.locator(selector).textContent()) ?? '';
    });
  }

  async waitForURL(urlOrPattern: string | RegExp): Promise<void> {
    await test.step('wait for navigation', async () => {
      await this.page.waitForURL(urlOrPattern);
    });
  }
}
