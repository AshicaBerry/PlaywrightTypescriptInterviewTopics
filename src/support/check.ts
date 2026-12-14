import { expect, Locator, Page } from '@playwright/test';

export class Check {
  constructor(private readonly page: Page) {}

  async textVisible(selector: string, text: string | RegExp): Promise<void> {
    await expect(this.page.locator(selector)).toContainText(text);
  }

  async urlIs(url: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(url);
  }

  async valueIs(selector: string, value: string): Promise<void> {
    await expect(this.page.locator(selector)).toHaveValue(value);
  }

  async countIs(selector: string, count: number): Promise<void> {
    await expect(this.page.locator(selector)).toHaveCount(count);
  }

  locator(selector: string): Locator {
    return this.page.locator(selector);
  }
}
