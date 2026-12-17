import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';

Then('я вижу форму создания игры', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('admin-game-form')).toBeVisible();
  await expect(this.page.getByTestId('admin-title')).toBeVisible();
});
