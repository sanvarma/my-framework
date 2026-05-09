import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class LoginPage extends BasePage {
  readonly usernameField = this.loc("input[data-test='username']");
  readonly passwordField = this.loc("input[data-test='password']");
  readonly loginButton = this.loc("input[data-test='login-button']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/');
    await this.waitForReady();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameField.fill(username);
    await this.passwordField.fill(password);
    await this.loginButton.click();
  }
}
