// Evaluate an expression in the studio page at given times.
// node indradhanu/tools/probe.mjs "<js expression>" t1 t2 ...
import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [expr, ...ts] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', (m) => console.log('[console]', m.text()));
await page.goto(pathToFileURL(path.resolve('indradhanu/studio/index.html')).href);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
for (const t of ts) {
  await page.evaluate((t) => window.seek(t), Number(t));
  console.log(t, JSON.stringify(await page.evaluate(expr)));
}
await browser.close();
