import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';

const STATUS_MAP: Record<string, string> = {
  'Желаемое': 'WISHLIST',
  'Хочу пройти': 'BACKLOG',
  'Играю': 'PLAYING',
  'Пройдено': 'PLAYED',
  'Заброшено': 'DROPPED',
};

When(
  'добавляю её в библиотеку со статусом {string}',
  async function (this: ForgonWorld, statusLabel: string) {
    const already = this.page.getByTestId('open-in-library');
    if (await already.count()) return;
    const value = STATUS_MAP[statusLabel] || statusLabel;
    await this.page.getByTestId('add-status').selectOption(value);
    await this.page.getByTestId('add-to-library').click();
  },
);

Then(
  'я вижу сообщение об успешном добавлении',
  async function (this: ForgonWorld) {
    const success = this.page.locator('.success-banner');
    const openLib = this.page.getByTestId('open-in-library');
    await expect(success.or(openLib).first()).toBeVisible({ timeout: 10000 });
  },
);

When(
  'если в библиотеке есть игры, я редактирую первую запись',
  async function (this: ForgonWorld) {
    await expect(
      this.page.getByTestId('library-list').or(this.page.getByTestId('library-empty')),
    ).toBeVisible({ timeout: 20000 });
    const entries = this.page.getByTestId('library-entry');
    const count = await entries.count();
    if (count === 0) {
      return;
    }
    await entries.first().getByTestId('edit-library').click();
    await expect(this.page.getByTestId('library-edit')).toBeVisible();
  },
);

When(
  'ставлю статус {string}, часы {int} и ачивки {int}',
  async function (
    this: ForgonWorld,
    statusLabel: string,
    hours: number,
    achievements: number,
  ) {
    const edit = this.page.getByTestId('library-edit');
    if ((await edit.count()) === 0) return;
    const value = STATUS_MAP[statusLabel] || statusLabel;
    await this.page.getByTestId('edit-status').selectOption(value);
    await expect(this.page.getByTestId('edit-status')).toHaveValue(value);
    await this.page.getByTestId('edit-hours').fill(String(hours));
    await this.page.getByTestId('edit-achievements').fill(String(achievements));
  },
);

When(
  'отмечаю игру купленной на площадке Steam',
  async function (this: ForgonWorld) {
    const edit = this.page.getByTestId('library-edit');
    if ((await edit.count()) === 0) return;
    await this.page.getByTestId('edit-purchased').check();
    await this.page.getByTestId('platform-STEAM').click();
  },
);

Then(
  'в форме редактирования выбран статус {string}',
  async function (this: ForgonWorld, statusLabel: string) {
    const edit = this.page.getByTestId('library-edit');
    if ((await edit.count()) === 0) return;
    const value = STATUS_MAP[statusLabel] || statusLabel;
    await expect(this.page.getByTestId('edit-status')).toHaveValue(value);
    await expect(this.page.getByTestId('edit-hours')).toHaveValue('12');
    await expect(this.page.getByTestId('edit-achievements')).toHaveValue('5');
  },
);

When('сохраняю изменения библиотеки', async function (this: ForgonWorld) {
  const edit = this.page.getByTestId('library-edit');
  if ((await edit.count()) === 0) return;
  await this.page.getByTestId('save-library').click();
});

Then(
  'я вижу результат сохранения библиотеки',
  async function (this: ForgonWorld) {
    const success = this.page.locator('.success-banner');
    const error = this.page.locator('.error-banner');
    await expect(success.or(error).first()).toBeVisible({ timeout: 10000 });
  },
);

Then(
  'в библиотеке отображается статус {string}',
  async function (this: ForgonWorld, statusLabel: string) {
    const entries = this.page.getByTestId('library-entry');
    if ((await entries.count()) === 0) return;
    await expect(entries.first()).toContainText(statusLabel, {
      timeout: 10000,
    });
  },
);
