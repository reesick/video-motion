// Read-only 1920x1080 Playwright video of Indradhanu / DisruptionOps routes (one .webm per route).
//   node indradhanu/tools/record_live.mjs <base_url> <out_dir> <seconds> route1 route2 ...
//   env: LOGIN_EMAIL, LOGIN_PASS, LOGIN_CLICK (seeded demo identity on /login)
// Only navigates and waits. Never clicks buttons that change state.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [base, out, secs, ...routes] = process.argv.slice(2);
const DUR = Number(secs || 15) * 1000;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const vp = { width: 1920, height: 1080 };

// sign in once, keep storage state for the recording contexts
const lctx = await browser.newContext({ viewport: vp });
const lp = await lctx.newPage();
const settle = async (p, ms) => { await p.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(ms); };
if (process.env.LOGIN_EMAIL || process.env.LOGIN_CLICK) {
  await lp.goto(base + '/login', { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await settle(lp, 3000);
  if (process.env.LOGIN_EMAIL) {
    await lp.locator('input[type=email], input[name=email]').first().fill(process.env.LOGIN_EMAIL).catch(() => {});
    await lp.locator('input[type=password]').first().fill(process.env.LOGIN_PASS || '').catch(() => {});
    await lp.locator('button[type=submit], button:has-text("Sign in"), button:has-text("Log in")').first().click().catch(() => {});
    await settle(lp, 5000);
  }
  if (/\/login/.test(lp.url()) && process.env.LOGIN_CLICK) {
    await lp.goto(base + '/login', { waitUntil: 'domcontentloaded' }).catch(() => {}); await settle(lp, 2500);
    await lp.getByText(process.env.LOGIN_CLICK, { exact: true }).first().click().catch((e) => console.log('click failed', String(e).slice(0, 120)));
    await settle(lp, 6000);
  }
  console.log('after login at', lp.url());
}
const state = await lctx.storageState();
await lctx.close();

for (const r of routes) {
  const name = r.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';
  // warm the route first (outside the recording) so the clip starts on a rendered page
  const wctx = await browser.newContext({ viewport: vp, storageState: state });
  const wp = await wctx.newPage();
  await wp.goto(base + r, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await settle(wp, 4000);
  await wctx.close();

  const dir = path.join(out, '_raw_' + name);
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: vp, storageState: state, recordVideo: { dir, size: vp } });
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto(base + r, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await settle(p, 6000);
  const lead = (Date.now() - t0) / 1000;          // seconds of loading at the clip start (trim later)
  await p.waitForTimeout(DUR);
  const vid = p.video();
  await ctx.close();
  const src = await vid.path();
  const dst = path.join(out, name + '.webm');
  fs.copyFileSync(src, dst);
  fs.writeFileSync(path.join(out, name + '.lead.txt'), lead.toFixed(2));
  console.log('recorded', r, '->', dst, 'lead', lead.toFixed(2));
}
await browser.close();
