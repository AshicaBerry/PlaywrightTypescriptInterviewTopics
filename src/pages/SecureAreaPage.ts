import { expect, Locator, Page } from '@playwright/test';

export class SecureAreaPage {
  readonly heading: Locator;
  readonly welcome: Locator;
  readonly inventory: Locator;
  readonly logout: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Secure Area' });
    this.welcome = page.getByText(/Welcome,/);
    this.inventory = page.getByRole('region', { name: 'Inventory' });
    this.logout = page.getByRole('link', { name: 'Log out' });
  }

  async expectLoaded(username: string): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.welcome).toHaveText(`Welcome, ${username}!`);
  }

  async logoutAndExpectLoggedOut(): Promise<void> {
    await this.logout.click();
    await expect(this.page.getByRole('heading', { name: 'Logged out' })).toBeVisible();
  }
}
