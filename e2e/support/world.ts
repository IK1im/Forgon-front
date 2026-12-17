import { setWorldConstructor, World } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium } from '@playwright/test';

export const BASE_URL = process.env.VITE_APP_URL || 'http://127.0.0.1:5173';
export const API_URL = process.env.E2E_API_URL || 'http://127.0.0.1:8080';


export class ForgonWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;

  async openBrowser() {
    this.browser = await chromium.launch({
      headless: process.env.HEADED !== '1',
    });
    this.context = await this.browser.newContext({
      locale: 'ru-RU',
      viewport: { width: 1280, height: 800 },
    });
    this.page = await this.context.newPage();
  }

  async closeBrowser() {
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(ForgonWorld);
