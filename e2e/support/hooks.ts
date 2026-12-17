import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  setDefaultTimeout,
} from '@cucumber/cucumber';
import { chromium, type Browser } from '@playwright/test';
import type { ForgonWorld } from './world';

setDefaultTimeout(60_000);

let sharedBrowser: Browser;

BeforeAll(async function () {
  sharedBrowser = await chromium.launch({
    headless: process.env.HEADED !== '1',
  });
});

AfterAll(async function () {
  await sharedBrowser?.close();
});

Before(async function (this: ForgonWorld) {
  this.browser = sharedBrowser;
  this.context = await this.browser.newContext({
    locale: 'ru-RU',
    viewport: { width: 1280, height: 800 },
  });
  this.page = await this.context.newPage();
});

After(async function (this: ForgonWorld) {
  await this.context?.close();
});
