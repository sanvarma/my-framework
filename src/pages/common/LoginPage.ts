import { type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput = this.loc("input[data-test='username']");
  readonly passwordInput = this.loc("input[data-test='password']");
  readonly loginButton = this.loc("input[data-test='login-button']");

  constructor(page: Page) {
    super(page);
  }

  override async goto() {
    await super.goto('/');
    await this.waitForReady();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
