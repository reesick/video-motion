import { chromium } from 'playwright';
const headless = process.argv[2] !== 'headed';
const browser = await chromium.launch({ headless, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error') console.log('console.error:', m.text().slice(0, 200)); });
await page.goto('http://localhost:8787/', { waitUntil: 'networkidle', timeout: 120000 });
await page.waitForTimeout(8000);
const info = await page.evaluate(() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return {
    renderer: gl ? (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'gl-no-ext') : 'NO WEBGL',
    role: document.querySelector('#operator-role')?.textContent,
    conn: document.querySelector('#connection')?.textContent,
    notice: document.querySelector('#scene-notice')?.textContent,
    noticeVisible: getComputedStyle(document.querySelector('#scene-notice')).display,
    fleet: [...document.querySelectorAll('#fleet-list [data-select]')].slice(0, 3).map(e => e.outerHTML.slice(0, 200)),
    scenarios: [...document.querySelectorAll('#scenario-select option')].map(o => o.value + '=' + o.textContent),
  };
});
console.log(JSON.stringify(info, null, 1));
// fps estimate
const fps = await page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); }));
console.log('fps', fps);
await page.screenshot({ path: `D:/video-1/indradhanu/tools/logs/probe_${headless ? 'headless' : 'headed'}.png` });
await browser.close();
