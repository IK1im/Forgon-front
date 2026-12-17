import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';
import { API_URL, BASE_URL } from '../support/world';

When(
  'я ищу игру по запросу {string}',
  async function (this: ForgonWorld, query: string) {
    await this.page.getByTestId('search-input').fill(query);
    await this.page.getByTestId('search-input').press('Enter');
    await this.page.waitForURL(new RegExp(`[?&]q=${encodeURIComponent(query)}`));
  },
);

Then(
  'я вижу результаты поиска или пустой список',
  async function (this: ForgonWorld) {
    const grid = this.page.getByTestId('game-grid');
    const empty = this.page.getByTestId('store-empty');
    await expect(grid.or(empty)).toBeVisible({ timeout: 15000 });
  },
);

When(
  'я открываю первую игру из списка',
  async function (this: ForgonWorld) {
    const tile = this.page.getByTestId('game-tile').first();
    await expect(tile).toBeVisible({ timeout: 15000 });
    await tile.click();
    await expect(this.page.getByTestId('game-detail')).toBeVisible();
  },
);

When(
  'я открываю первую игру из каталога',
  async function (this: ForgonWorld) {
    await this.page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(this.page.getByTestId('store-page')).toBeVisible({
      timeout: 20000,
    });
    await expect
      .poll(async () => this.page.getByTestId('game-tile').count(), {
        timeout: 25000,
      })
      .toBeGreaterThan(0);
    await this.page.getByTestId('game-tile').first().click();
    await expect(this.page.getByTestId('game-detail')).toBeVisible();
  },
);

When(
  'я открываю игру с id {int}',
  async function (this: ForgonWorld, id: number) {
    const apiGame = await this.page.request.get(`${API_URL}/api/games/${id}`);
    expect(apiGame.ok()).toBeTruthy();

    await this.page.goto(`${BASE_URL}/games/${id}`, {
      waitUntil: 'domcontentloaded',
    });
    const detail = this.page.getByTestId('game-detail');
    const err = this.page.getByTestId('game-detail-error');
    await expect(detail.or(err)).toBeVisible({ timeout: 25000 });
    if (await err.isVisible()) {
      const msg = await err.textContent();
      throw new Error(`Карточка игры не загрузилась: ${msg}`);
    }
    await expect(detail).toBeVisible();
  },
);

Then('я вижу название игры', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('game-title')).toBeVisible();
});

Then('я вижу блок требований ПК', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('pc-min')).toBeVisible();
  await expect(this.page.getByTestId('pc-rec')).toBeVisible();
});
