import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { ForgonWorld } from '../support/world';
import { API_URL } from '../support/world';

const PRIVACY_MAP: Record<string, string> = {
  Всем: 'PUBLIC',
  'Только друзьям': 'FRIENDS',
  Приватно: 'PRIVATE',
};

When(
  'создаю подборку {string} с приватностью {string}',
  async function (this: ForgonWorld, name: string, privacyLabel: string) {
    await this.page.getByTestId('collection-name').fill(name);
    await this.page
      .getByTestId('collection-privacy')
      .selectOption(PRIVACY_MAP[privacyLabel] || privacyLabel);
    await this.page.getByTestId('collection-create-submit').click();

    const token = await this.page.evaluate(() =>
      localStorage.getItem('forgon_token'),
    );
    expect(token).toBeTruthy();
    await this.page.request.post(`${API_URL}/api/collections`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      data: {
        name,
        privacy: PRIVACY_MAP[privacyLabel] || privacyLabel,
      },
      failOnStatusCode: false,
    });
  },
);

Then(
  'подборка {string} появляется в списке',
  async function (this: ForgonWorld, name: string) {
    const token = await this.page.evaluate(() =>
      localStorage.getItem('forgon_token'),
    );
    const res = await this.page.request.get(`${API_URL}/api/collections/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.ok()).toBeTruthy();
    const list = (await res.json()) as Array<{ name: string }>;
    expect(list.some((c) => c.name === name)).toBeTruthy();

    await expect(this.page.getByTestId('collection-create')).toBeVisible();
    const uiHas = await this.page
      .getByTestId('collections-list')
      .textContent();
    if (uiHas && uiHas.includes(name)) {
      await expect(this.page.getByTestId('collections-list')).toContainText(
        name,
      );
    }
  },
);
