// Capture real footage of the deployed Map Patch Finder (offline map matching).
// Usage (from D:\video-1): node indradhanu\tools\capture_mapmatch.mjs [shots|clip|hq|all] [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] || 'all';
const URL = process.argv[3] || 'https://mapp-s-5lj8.onrender.com/';
const OUT = 'D:/video-1/indradhanu/research/footage/mapmatch';
const RAW = path.join(OUT, '_raw');
fs.mkdirSync(RAW, { recursive: true });
const VIEW = { width: 1920, height: 1080 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const metaFile = path.join(RAW, 'meta.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const save = () => fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
const browser = await chromium.launch({ headless: true });

async function open(recordVideo) {
  const opts = { viewport: VIEW, deviceScaleFactor: 1 };
  if (recordVideo) opts.recordVideo = { dir: RAW, size: VIEW };
  const t0 = Date.now();
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 180000 });
  await sleep(1500);
  return { ctx, page, t0 };
}
async function runDemo(page) {
  const t = Date.now();
  await page.click('#demo');
  await page.waitForFunction(() => !document.querySelector('#demo').disabled && !/Searching/.test(document.querySelector('#status').textContent), null, { timeout: 240000 });
  await page.waitForFunction(() => [...document.querySelectorAll('#results img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 60000 });
  await sleep(800);
  return (Date.now() - t) / 1000;
}
async function smoothScroll(page, to, ms) {
  await page.evaluate(([to, ms]) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); const f = n => { const k = Math.min(1, (n - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + (to - y0) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [to, ms]);
}

async function shots() {
  const { ctx, page } = await open(false);
  meta.datasets = await page.$$eval('#dataset option', os => os.map(o => ({ value: o.value, label: o.textContent, selected: o.selected })));
  const from = Number(process.env.RUNS_FROM || 1), count = Number(process.env.RUNS_COUNT || 3);
  if (from === 1) { await page.screenshot({ path: path.join(OUT, 'mm_00_landing.png') }); meta.runs = []; }
  meta.runs = (meta.runs || []).filter(r => r.run < from);
  for (let i = from; i < from + count; i++) {
    await page.evaluate(() => scrollTo(0, 0));
    const secs = await runDemo(page);
    const statusText = await page.$eval('#status', e => e.textContent);
    const tag = `mm_run${i}`;
    await page.evaluate(() => scrollTo(0, 0)); await sleep(300);
    await page.screenshot({ path: path.join(OUT, `${tag}_a_status_top.png`) });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.evaluate(() => document.querySelector('#results').scrollIntoView({ block: 'start' })); await sleep(300);
    await page.screenshot({ path: path.join(OUT, `${tag}_b_results_view.png`) });
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(300);
    await page.screenshot({ path: path.join(OUT, `${tag}_c_ranking_bottom.png`) });
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(OUT, `${tag}_d_fullpage.png`), fullPage: true });
    // native-resolution result images straight from the response
    const imgs = await page.$$eval('#results figure', fs => fs.map(f => ({ label: f.querySelector('figcaption').textContent, src: f.querySelector('img').src, w: f.querySelector('img').naturalWidth, h: f.querySelector('img').naturalHeight })));
    const files = [];
    for (const [k, im] of imgs.entries()) {
      const slug = im.label.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
      const fn = path.join(OUT, `${tag}_img${k + 1}_${slug}.png`);
      let buf;
      if (im.src.startsWith('data:')) buf = Buffer.from(im.src.split(',')[1], 'base64');
      else buf = Buffer.from(await (await page.request.get(im.src)).body());
      fs.writeFileSync(fn, buf);
      files.push({ file: fn, label: im.label, w: im.w, h: im.h, mime: im.src.slice(0, 30) });
    }
    meta.runs.push({ run: i, secs, statusText, pageHeight: h, images: files });
    save();
    console.log(`run ${i}: ${secs.toFixed(1)} s\n${statusText}\n`);
  }
  await ctx.close();
}

async function interaction(page) {
  await sleep(1200);
  await page.mouse.move(900, 300); await page.hover('#demo'); await sleep(600);
  const secs = await runDemo(page);
  await sleep(1500);
  const y = await page.evaluate(() => document.querySelector('#results').getBoundingClientRect().top + scrollY - 20);
  await smoothScroll(page, y, 2500); await sleep(2000);
  const bottom = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await smoothScroll(page, bottom, 3000); await sleep(2000);
  return secs;
}

async function clip() {
  const { ctx, page, t0 } = await open(true);
  const start = (Date.now() - t0) / 1000;
  const secs = await interaction(page);
  const end = (Date.now() - t0) / 1000;
  const status = await page.$eval('#status', e => e.textContent);
  const v = page.video(); await ctx.close();
  const webm = path.join(RAW, 'mm_clip01_full_interaction.webm');
  fs.renameSync(await v.path(), webm);
  meta.clip = { webm, start, end, matchSecs: secs, status }; save();
  console.log('clip', start, end, 'match took', secs);
}

async function hq() {
  const { ctx, page } = await open(false);
  const dir = path.join(RAW, 'hq_frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const cdp = await ctx.newCDPSession(page); const frames = [];
  cdp.on('Page.screencastFrame', f => { frames.push({ ts: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080 });
  const tStart = Date.now() / 1000;
  const secs = await interaction(page);
  const tEnd = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  const status = await page.$eval('#status', e => e.textContent);
  await ctx.close();
  // static pages emit few frames: hold each frame until the next one; pad tail to the wall-clock end
  const lines = ['ffconcat version 1.0'];
  frames.forEach((f, i) => { const fn = `f${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(path.join(dir, fn), Buffer.from(f.data, 'base64'));
    const next = i + 1 < frames.length ? frames[i + 1].ts : Math.max(f.ts + 0.04, f.ts + (tEnd - Math.min(tEnd, f.ts)));
    lines.push(`file '${fn}'`, `duration ${(next - f.ts).toFixed(5)}`); });
  lines.push(`file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'`);
  fs.writeFileSync(path.join(dir, 'list.ffconcat'), lines.join('\n'));
  meta.hq = { dir, frames: frames.length, first: frames[0]?.ts, last: frames.at(-1)?.ts, tStart, tEnd, matchSecs: secs, status }; save();
  console.log('hq frames', frames.length, 'match took', secs);
}

if (mode === 'shots' || mode === 'all') await shots();
if (mode === 'clip' || mode === 'all') await clip();
if (mode === 'hq' || mode === 'all') await hq();
await browser.close();
