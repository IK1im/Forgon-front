import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';
import { BASE_URL } from '../support/world';

Given('я не авторизован', async function (this: ForgonWorld) {
  await this.page.goto(BASE_URL);
  await this.page.evaluate(() => localStorage.removeItem('forgon_token'));
});

Given(
  'я авторизован как {string} с паролем {string}',
  async function (this: ForgonWorld, login: string, password: string) {
    await this.page.goto(`${BASE_URL}/login`, {
      waitUntil: 'domcontentloaded',
    });
    await this.page.getByTestId('login-input').fill(login);
    await this.page.getByTestId('password-input').fill(password);
    await this.page.getByTestId('login-submit').click();
    await expect(this.page.getByTestId('store-page')).toBeVisible({
      timeout: 20000,
    });
  },
);

Given('я открываю страницу входа', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await expect(this.page.getByTestId('login-form')).toBeVisible();
});

Given('я открываю каталог', async function (this: ForgonWorld) {
  await this.page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await expect(this.page.getByTestId('store-page')).toBeVisible({
    timeout: 20000,
  });
});

When(
  'я вхожу как {string} с паролем {string}',
  async function (this: ForgonWorld, login: string, password: string) {
    await this.page.getByTestId('login-input').fill(login);
    await this.page.getByTestId('password-input').fill(password);
    await this.page.getByTestId('login-submit').click();
  },
);

When('я открываю {string}', async function (this: ForgonWorld, path: string) {
  await this.page.goto(`${BASE_URL}${path}`, { waitUntil: 'domcontentloaded' });
});

When('я нажимаю {string}', async function (this: ForgonWorld, label: string) {
  if (label === 'Выйти') {
    await this.page.getByTestId('logout-btn').click();
    return;
  }
  await this.page.getByRole('button', { name: label }).click();
});

When('я открываю библиотеку', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/library`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(this.page.getByTestId('library-page')).toBeVisible({
    timeout: 20000,
  });
  await expect(
    this.page
      .getByTestId('library-list')
      .or(this.page.getByTestId('library-empty')),
  ).toBeVisible({ timeout: 20000 });
});

When('я открываю профиль', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/profile`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(this.page.getByTestId('profile-page')).toBeVisible({
    timeout: 20000,
  });
});

When('я открываю страницу друзей', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/friends`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(this.page.getByTestId('friends-page')).toBeVisible({
    timeout: 20000,
  });
});

When('я открываю страницу подборок', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/collections`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(this.page.getByTestId('collections-page')).toBeVisible({
    timeout: 20000,
  });
});

When('я открываю админку игр', async function (this: ForgonWorld) {
  await this.page.goto(`${BASE_URL}/admin/games`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(this.page.getByTestId('admin-games')).toBeVisible({
    timeout: 20000,
  });
});

Then('я вижу каталог Forgon', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('store-page')).toBeVisible({
    timeout: 15000,
  });
});

Then(
  'я авторизован как {string}',
  async function (this: ForgonWorld, _login: string) {
    await expect(this.page.getByTestId('logout-btn')).toBeVisible();
  },
);

Then('я попадаю на страницу входа', async function (this: ForgonWorld) {
  await expect(this.page).toHaveURL(/\/login/);
  await expect(this.page.getByTestId('login-form')).toBeVisible();
});

Then('я вижу сетку игр', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('game-grid')).toBeVisible();
});

Then('на странице есть бренд Forgon', async function (this: ForgonWorld) {
  await expect(this.page.getByTestId('brand')).toContainText('Forgon');
});

Then(
  'в навигации нет пункта {string}',
  async function (this: ForgonWorld, label: string) {
    await expect(this.page.getByRole('link', { name: label })).toHaveCount(0);
  },
);
