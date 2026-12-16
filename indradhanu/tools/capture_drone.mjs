// Capture real footage of the DisruptionOS drone swarm simulator (local server on :8787).
// Usage (from D:\video-1): node indradhanu\tools\capture_drone.mjs [shots|clips|hq|all]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const URL = 'http://localhost:8787/';
const OUT = 'D:/video-1/indradhanu/research/footage/drone';
const RAW = path.join(OUT, '_raw');
fs.mkdirSync(RAW, { recursive: true });
const mode = process.argv[2] || 'all';
const VIEW = { width: 1920, height: 1080 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const meta = fs.existsSync(path.join(RAW, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(RAW, 'meta.json'), 'utf8')) : { shots: [], clips: [], hq: [] };
const saveMeta = () => fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1));

const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function open(recordVideo) {
  const opts = { viewport: VIEW, deviceScaleFactor: 1 };
  if (recordVideo) opts.recordVideo = { dir: RAW, size: VIEW };
  const t0 = Date.now();
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('pageerror', String(e).slice(0, 200)));
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForFunction(() => document.querySelector('#connection')?.textContent === 'Connected', null, { timeout: 60000 });
  await sleep(8000);
  return { ctx, page, t0 };
}

async function status(page) {
  return page.evaluate(() => ({
    title: document.querySelector('#mission-title')?.textContent,
    t: document.querySelector('#mission-time')?.textContent,
    issues: document.querySelector('#header-issues')?.textContent,
    active: document.querySelector('#header-active')?.textContent,
    people: document.querySelector('#metric-people')?.textContent,
  }));
}

async function setScenario(page, id) {
  await page.click('#tab-mission');
  await page.selectOption('#scenario-select', id);
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForFunction(i => document.querySelector('#scenario-select')?.value === i, id, { timeout: 15000 });
  await sleep(1500);
}
async function setSpeed(page, v) { await page.selectOption('#speed', String(v)); await page.evaluate(() => document.activeElement?.blur()); }
async function cam(page, which) { await page.click(`#camera-${which}`); await sleep(2500); }
async function logVisible(page, on) {
  const vis = await page.evaluate(() => !document.querySelector('#oplog')?.hidden && getComputedStyle(document.querySelector('#oplog')).display !== 'none');
  if (on && !vis) await page.click('#oplog-open').catch(() => page.click('#toggle-log'));
  if (!on && vis) await page.click('#oplog-close').catch(() => page.click('#toggle-log'));
  await sleep(800);
}
async function pickBusyDrone(page) {
  await page.click('#tab-fleet'); await sleep(800);
  const cards = await page.$$eval('#fleet-list [data-select="drone"]', els => els.map(e => ({ id: e.dataset.id, text: e.innerText.replace(/\s+/g, ' ') })));
  const busy = cards.find(c => /deliver|assess|scan|search|transit|route|outbound|flying|survey/i.test(c.text) && !/charg|dock|idle|land/i.test(c.text)) || cards[4] || cards[0];
  console.log('drone pick', busy);
  await page.click(`#fleet-list [data-select="drone"][data-id="${busy.id}"]`);
  await sleep(2500);
  return busy;
}
async function shot(page, name, what) {
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file });
  const st = await status(page);
  meta.shots = meta.shots.filter(s => s.file !== file);
  meta.shots.push({ file, what, ...st });
  saveMeta();
  console.log('shot', name, JSON.stringify(st));
}
async function slowWheel(page, x, y, total, steps, ms) {
  await page.mouse.move(x, y);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, total / steps); await sleep(ms); }
}
async function slowDrag(page, x0, y0, dx, dy, steps, ms, button = 'left') {
  await page.mouse.move(x0, y0); await page.mouse.down({ button });
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x0 + dx * i / steps, y0 + dy * i / steps); await sleep(ms); }
  await page.mouse.up({ button });
}

// ---------------- screenshots ----------------
async function shots() {
  const { ctx, page } = await open(false);
  for (const [sid, tag] of [['rooftop_flood', 'rooftop'], ['pccoe_pawana_night', 'pccoe']]) {
    await setScenario(page, sid);
    await setSpeed(page, 2);
    await page.click('#camera-overview'); await sleep(14000); // let drones launch and spread
    await page.click('#tab-mission'); await sleep(500);
    await shot(page, `${tag}_01_overview_mission`, 'Overview camera, Mission panel (scenario, fleet size, agency scorecard) + live log');
    await logVisible(page, false);
    await shot(page, `${tag}_02_overview_clean`, 'Overview camera with the live log hidden: whole 3D map, drone footprints, flood zone, incidents');
    await cam(page, 'top');
    await shot(page, `${tag}_03_top_view`, 'Top (plan) camera of the district with drone routes and flood zone');
    await logVisible(page, true);
    await page.click('#tab-incidents'); await sleep(1200);
    await shot(page, `${tag}_04_incident_queue`, 'Incidents tab: incident queue with status, people count and assigned units');
    // select first incident and focus on it
    const inc = await page.$('#incident-list [data-select="incident"]');
    if (inc) { await inc.click(); await sleep(1000); await page.click('#camera-focus'); await sleep(3500);
      await shot(page, `${tag}_05_incident_focus`, 'Camera flown to the first incident (Focus) with its selection card'); }
    await page.click('#tab-response'); await sleep(1200);
    await shot(page, `${tag}_06_ground_response`, 'Response tab: real PCMC/Pune ground units (fire, ambulance, rescue) with status');
    const d = await pickBusyDrone(page);
    await shot(page, `${tag}_07_drone_fleet_panel`, `Fleet tab: 50-drone fleet list with charge and task; drone ${d.id} selected`);
    await cam(page, 'follow'); await sleep(3000);
    await shot(page, `${tag}_08_follow_view`, `Follow camera chasing drone ${d.id} (planned route + flown trail)`);
    await logVisible(page, false); await sleep(1500);
    await shot(page, `${tag}_09_follow_clean`, `Follow camera on drone ${d.id}, log hidden`);
    await logVisible(page, true);
    await page.click('#oplog-filters [data-f="decisions"]'); await sleep(1200);
    await shot(page, `${tag}_10_live_log_decisions`, 'Live log filtered to Decisions (why each drone took a task)');
    await page.click('#oplog-filters [data-f="agencies"]'); await sleep(1200);
    await shot(page, `${tag}_11_live_log_agencies`, 'Live log filtered to Agencies (ground-unit dispatch and handoffs)');
    await page.click('#rtab-command'); await sleep(1200);
    await shot(page, `${tag}_12_command_messages`, 'Command tab: message thread between swarm, command centre and agencies');
    await page.click('#rtab-log'); await page.click('#oplog-filters [data-f="all"]'); await sleep(500);
    // search-probability layer in overview
    await page.click('#camera-overview'); await sleep(2500);
    await page.click('#layers-btn'); await sleep(400); await page.click('#toggle-search'); await page.click('#layers-btn'); await sleep(1500);
    await shot(page, `${tag}_13_search_probability_layer`, 'Overview with Search map layer on (search probability grid)');
    await page.click('#layers-btn'); await sleep(400); await page.click('#toggle-search'); await page.click('#toggle-coverage'); await page.click('#layers-btn'); await sleep(1500);
    await shot(page, `${tag}_14_coverage_layer`, 'Overview with Coverage layer on (observed vs unobserved cells)');
    await page.click('#layers-btn'); await sleep(400); await page.click('#toggle-coverage'); await page.click('#layers-btn'); await sleep(500);
    await page.click('#tab-mission');
  }
  await ctx.close();
}

// ---------------- clips ----------------
const CLIPS = [
  { name: 'clip01_rooftop_overview_zoom', scenario: 'rooftop_flood', secs: 16, log: true,
    what: 'Rooftop flood rescue, overview camera at 2x playback, slow scroll-zoom toward the flood zone while drones launch and fan out; live log streaming',
    run: async page => { await page.click('#camera-overview'); await sleep(1500); return async () => { await slowWheel(page, 960, 560, -900, 60, 230); await sleep(2000); }; } },
  { name: 'clip02_rooftop_follow_drone', scenario: 'rooftop_flood', secs: 16, log: false, warm: 12000,
    what: 'Rooftop flood rescue, Follow camera chasing one working drone across the map at 2x, log hidden',
    run: async page => { await pickBusyDrone(page); await page.click('#camera-follow'); await sleep(3000); return async () => { await slowDrag(page, 1100, 600, 380, 0, 80, 170); await sleep(2000); }; } },
  { name: 'clip03_pccoe_pawana_top_orbit', scenario: 'pccoe_pawana_night', secs: 16, log: true, warm: 8000,
    what: 'PCMC Pawana night flood round PCCOE, overview then a slow orbit drag around the PCMC region at 2x; incidents panel open',
    run: async page => { await page.click('#tab-incidents'); await page.click('#camera-overview'); await sleep(2000); return async () => { await slowDrag(page, 1300, 700, -500, 0, 90, 150); await sleep(2000); }; } },
];

async function prepareClip(page, c) {
  await setScenario(page, c.scenario);
  await setSpeed(page, 2);
  await logVisible(page, c.log);
  await sleep(c.warm || 4000);
  return c.run(page);
}

async function clips() {
  for (const c of CLIPS) {
    const { ctx, page, t0 } = await open(true);
    const action = await prepareClip(page, c);
    const start = (Date.now() - t0) / 1000;
    const end0 = Date.now() + c.secs * 1000;
    await action();
    while (Date.now() < end0) await sleep(200);
    const end = (Date.now() - t0) / 1000;
    const st = await status(page);
    const v = page.video();
    await ctx.close();
    const src = await v.path();
    const webm = path.join(RAW, c.name + '.webm');
    fs.renameSync(src, webm);
    meta.clips = meta.clips.filter(x => x.name !== c.name);
    meta.clips.push({ name: c.name, webm, start, end, what: c.what, ...st });
    saveMeta();
    console.log('clip', c.name, start.toFixed(2), end.toFixed(2));
  }
}

// ---------------- HQ takes via CDP screencast (JPEG q95 frames, timestamped) ----------------
async function hq() {
  for (const c of CLIPS) {
    const { ctx, page } = await open(false);
    const action = await prepareClip(page, c);
    const dir = path.join(RAW, 'hq_' + c.name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', f => { frames.push({ ts: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    const end0 = Date.now() + c.secs * 1000;
    await action();
    while (Date.now() < end0) await sleep(200);
    await cdp.send('Page.stopScreencast');
    await ctx.close();
    const lines = ['ffconcat version 1.0'];
    frames.forEach((f, i) => {
      const fn = `f${String(i).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(dir, fn), Buffer.from(f.data, 'base64'));
      const dur = i + 1 < frames.length ? frames[i + 1].ts - f.ts : 1 / 30;
      lines.push(`file '${fn}'`, `duration ${dur.toFixed(5)}`);
    });
    lines.push(`file 'f${String(frames.length - 1).padStart(5, '0')}.jpg'`);
    fs.writeFileSync(path.join(dir, 'list.ffconcat'), lines.join('\n'));
    const span = frames.length ? frames.at(-1).ts - frames[0].ts : 0;
    meta.hq = meta.hq.filter(x => x.name !== c.name);
    meta.hq.push({ name: c.name, dir, frames: frames.length, span, fps: frames.length / (span || 1), what: c.what });
    saveMeta();
    console.log('hq', c.name, frames.length, 'frames over', span.toFixed(2), 's');
  }
}

if (mode === 'shots' || mode === 'all') await shots();
if (mode === 'clips' || mode === 'all') await clips();
if (mode === 'hq' || mode === 'all') await hq();
await browser.close();
