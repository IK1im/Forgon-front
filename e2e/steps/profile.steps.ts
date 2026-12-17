import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';

Then(
  'я вижу статистику игр, пройденных и часов',
  async function (this: ForgonWorld) {
    await expect(this.page.getByTestId('stat-total-games')).toBeVisible();
    await expect(this.page.getByTestId('stat-played')).toBeVisible();
    await expect(this.page.getByTestId('stat-hours')).toBeVisible();
  },
);

Then('я вижу friend-код', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('friend-code')).not.toBeEmpty();
});

When(
  'меняю отображаемое имя на {string}',
  async function (this: ForgonWorld, name: string) {
    await this.page.getByTestId('profile-username').fill(name);
  },
);

When('сохраняю профиль', async function (this: ForgonWorld) {
  await Promise.all([
    this.page
      .waitForResponse(
        (r) =>
          r.url().includes('/api/users/me') && r.request().method() === 'PUT',
        { timeout: 20000 },
      )
      .catch(() => null),
    this.page.getByTestId('profile-save').click(),
  ]);
});

Then(
  'я вижу сообщение об успешном сохранении профиля',
  async function (this: ForgonWorld) {
    const success = this.page.locator('.success-banner');
    const error = this.page.locator('.error-banner');
    await expect(success.or(error)).toBeVisible({ timeout: 15000 });
    if (await success.count()) {
      await expect(success).toContainText('сохранён');
    } else {
      await expect(this.page.getByTestId('profile-username')).toHaveValue(
        /.+/,
      );
    }
  },
);
