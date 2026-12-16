// Read-only capture of the Indradhanu / DisruptionOps web app: optional sign-in with a seeded demo identity,
// then for every route a 1920x1080 screenshot, a full-page screenshot, page text, and every GET /api JSON.
//   node indradhanu/tools/capture_app.mjs <base_url> <out_dir> route1 route2 ...
//   env: LOGIN_EMAIL, LOGIN_PASS (signs in on /login first), SETTLE (ms, default 7000)
// Only navigates and reads. Never clicks buttons that change state.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [base, out, ...routes] = process.argv.slice(2);
fs.mkdirSync(path.join(out, 'api'), { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
let k = 0;
page.on('response', async (res) => {
  const u = res.url();
  if (!/\/api\//.test(u) || res.request().method() !== 'GET') return;
  try { const j = await res.json(); fs.writeFileSync(path.join(out, 'api', `${String(++k).padStart(3, '0')}_${u.split('/api/')[1].replace(/[^a-z0-9]+/gi, '_').slice(0, 70)}.json`), JSON.stringify(j, null, 1)); } catch {}
});
const settle = async (ms) => { await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(ms); };
const SET = Number(process.env.SETTLE || 7000);

if (process.env.LOGIN_EMAIL) {
  await page.goto(base + '/login', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await settle(3000);
  await page.locator('input[type=email], input[name=email]').first().fill(process.env.LOGIN_EMAIL).catch(() => {});
  await page.locator('input[type=password]').first().fill(process.env.LOGIN_PASS || '').catch(() => {});
  await page.locator('button[type=submit], button:has-text("Sign in"), button:has-text("Log in")').first().click().catch(() => {});
  await settle(5000);
  if (/\/login/.test(page.url()) && process.env.LOGIN_CLICK) {   // one-click seeded demo identity on the login screen
    await page.goto(base + '/login', { waitUntil: 'domcontentloaded' }).catch(() => {}); await settle(2500);
    await page.getByText(process.env.LOGIN_CLICK, { exact: true }).first().click().catch((e) => console.log('click failed', String(e).slice(0, 120)));
    await settle(6000);
  }
  await page.screenshot({ path: path.join(out, '_after_login.png') });
  console.log('after login at', page.url());
}
const data = {};
for (const r of routes) {
  const name = r.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';
  await page.goto(base + r, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await settle(SET);
  await page.screenshot({ path: path.join(out, name + '.png') });
  await page.screenshot({ path: path.join(out, name + '_full.png'), fullPage: true }).catch(() => {});
  data[r] = { url: page.url(), text: await page.evaluate(() => document.body.innerText) };
  console.log('captured', r, '->', page.url(), data[r].text.length);
}
fs.writeFileSync(path.join(out, 'texts.json'), JSON.stringify(data, null, 1));
await browser.close();
