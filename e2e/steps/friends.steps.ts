import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';

Then('я вижу форму добавления друга', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('friend-add-input')).toBeVisible();
});

Then('я вижу список друзей', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('friends-list')).toBeAttached();
});
