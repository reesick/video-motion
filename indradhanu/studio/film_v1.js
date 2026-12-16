// INDRADHANU explainer (135.6 s). Every visual is a real asset: deck numbers, repo footage, live control-room screenshots.
// Scenes are anchored to the voice (L(n) = start of line n, W(word, after) = when a word is spoken).
(function () {
  const { S, show, E, ep, lerp, clamp, spring, pop, settle, drift, typed } = M;
  const stage = document.getElementById('stage');
  const L = (i) => VO.lines[i - 1].start, LE = (i) => VO.lines[i - 1].end;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$.%,]/g, '');
  const W = (word, after = 0) => { const k0 = word.toLowerCase(); for (const w of WORDS) { if (w.start >= after - 0.01 && norm(w.word).replace(/,/g, '').startsWith(k0)) return w.start; } return after; };
  const html = (s) => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild; };
  const add = (root, s) => { const e = html(s); root.appendChild(e); return e; };
  const q = (r, k) => r.querySelector(`[data-k="${k}"]`), qa = (r, k) => [...r.querySelectorAll(`[data-k="${k}"]`)];
  const IMG = (n) => `assets/img/${n}`;
  const rise = (el, t, t0, d = 0.4) => { const k = ep(t, t0, t0 + d, E.outCubic); el.style.transform = `translateY(${(1 - k) * 110}%)`; return k; };
  const maskWords = (s) => s.split(' ').map((w) => `<span class="mask"><span>${w}</span></span>`).join(' ');
  const appear = (e, t, t0, dy = 40) => S(e, { opacity: clamp((t - t0) * 5), transform: `translateY(${(1 - settle(t, t0)) * dy}px)` });
  const bump = (t, a, b) => (t < a || t > b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  // ---------- image sequences (pre-extracted frames); seek waits for every frame it changed to decode ----------
  const PEND = [];
  const setSrc = (img, src) => { if (img._s !== src) { img._s = src; img.src = src; PEND.push(img.decode().catch(() => {})); } };
  const SEQ = { vlm_flood: 325, vlm_annot: 325, vlm_raw: 240, drone_overview: 360, drone_follow: 300, drone_pccoe: 300, mapmatch: 450, scenario_phone: 345, scenario_swarm: 240 };
  function seq(name) { const img = document.createElement('img'); img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover'; return { el: img, at(ct) { const f = clamp(Math.floor(ct * 30), 0, SEQ[name] - 1) + 1; setSrc(img, `assets/seq/${name}/${String(f).padStart(4, '0')}.jpg`); } }; }

  // ---------- scenes ----------
  const scenes = [];
  // tin/tout: transition lengths; kind: 'fade' | 'wipe' (circle from cx,cy) | 'zoom'
  function scene(t0, t1, z, build, o = {}) {
    const root = document.createElement('div'); root.className = 'layer ' + (o.cls ?? 'bgrid'); root.style.zIndex = z; stage.appendChild(root);
    const up = build(root);
    scenes.push({ t0, t1, root, up, o });
  }
  function trans(s, t) {
    const { t0, t1, root, o } = s, tin = o.tin ?? 0.45, tout = o.tout ?? 0.35;
    const ki = ep(t, t0, t0 + tin, E.inOutCubic), ko = ep(t, t1 - tout, t1, E.inCubic);
    if ((o.kind || 'wipe') === 'wipe') { const r = 2300 * ki; root.style.clipPath = ki >= 1 ? 'none' : `circle(${r}px at ${o.cx ?? 960}px ${o.cy ?? 540}px)`; root.style.opacity = 1; }
    else root.style.opacity = ki;
    if (o.keepOut) return;
    root.style.filter = ko > 0 ? `blur(${6 * ko}px)` : '';
    root.style.opacity = (+root.style.opacity || 1) * (1 - ko);
  }

  const CUR = { on: false, x: 0, y: 0, s: 1 };
  const cursor = (t, a, b, pts, clicks = []) => { if (t < a || t > b) return; let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++; const [ta, xa, ya] = pts[i], [tb, xb, yb] = pts[Math.min(i + 1, pts.length - 1)]; const k = E.inOutCubic(clamp((t - ta) / Math.max(1e-3, tb - ta))); Object.assign(CUR, { on: true, x: lerp(xa, xb, k), y: lerp(ya, yb, k), s: 1 - 0.15 * Math.max(0, ...clicks.map((c) => bump(t, c - 0.06, c + 0.12))) }); };

  const title = (a, b) => `<div class="title">${a} <span class="hl">${b}</span></div>`;
  const ICON = {
    tower: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M12 10v12M8 22l4-12 4 12M9.5 17h5"/><path d="M8.5 7.5a5 5 0 0 0 0 5M15.5 7.5a5 5 0 0 1 0 5M6 5a8.5 8.5 0 0 0 0 10M18 5a8.5 8.5 0 0 1 0 10"/><circle cx="12" cy="10" r="1.6" fill="${c}"/></svg>`,
    x: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
    check: (c, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>`,
    lock: (c, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="2.2"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  };
  const browser = (url, inner, w, hh, x, y, extra = '') => `<div class="card" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;${extra}"><div class="chrome"><i style="background:#ff6b6b"></i><i style="background:#fcc419"></i><i style="background:#51cf66"></i><span class="url">${url}</span></div><div data-k="vp" style="position:absolute;left:0;top:46px;right:0;bottom:0;overflow:hidden">${inner}</div></div>`;
  const RAINBOW = ['#e03131', '#f76707', '#fab005', '#37b24d', '#1c7ed6', '#4263eb', '#7048e8'];
  const arcSVG = (w, hgt, r0, gap, sw) => `<svg viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" style="overflow:visible">${RAINBOW.map((c, i) => { const r = r0 - i * gap; const cx = w / 2, cy = hgt; return `<path data-k="arc" d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`; }).join('')}</svg>`;

  // ===== 1. Problem: deaths + golden hours, over the real news collage =====
  scene(0, L(3) + 0.15, 1, (root) => {
    root.style.background = '#0d1726';
    const bg = add(root, `<img class="abs" src="${IMG('news_collage.png')}" style="left:0;top:0;width:1920px;height:1280px;object-fit:cover;transform-origin:70% 40%">`);
    add(root, `<div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(10,20,38,.94) 0%,rgba(10,20,38,.82) 42%,rgba(10,20,38,.35) 100%)"></div>`);
    const n = add(root, `<div class="abs" style="left:120px;top:250px;color:#fff"><div style="font-size:26px;font-weight:600;color:#9fb3d1;letter-spacing:2px">INDIA · 2023</div><div data-k="v" style="font-size:210px;font-weight:800;letter-spacing:-8px;line-height:1;margin-top:10px;color:#ff6b6b">0</div><div style="font-size:36px;font-weight:600;margin-top:6px">${maskWords('deaths from the forces of nature')}</div><div style="font-size:17px;color:#7f93b3;margin-top:14px">NCRB ADSI, via Down To Earth</div></div>`);
    const k = add(root, `<div class="abs" style="left:1120px;top:300px;width:680px;display:flex;gap:26px">
      ${[['DAY 1', 75, '#51cf66', 'one'], ['DAY 4', 5, '#ff6b6b', 'four']].map(([d, v, c, w]) => `<div data-k="kc" style="flex:1;height:440px;border-radius:24px;background:rgba(12,22,40,.94);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 70px rgba(0,0,0,.45);padding:28px;position:relative;color:#fff">
        <div style="font-size:22px;font-weight:700;color:#9fb3d1;letter-spacing:2px">${d}</div><div data-k="kv" style="font-size:96px;font-weight:800;letter-spacing:-3px;color:${c}">0%</div><div style="font-size:20px;color:#c6d3e6">pulled out alive</div>
        <div style="position:absolute;left:28px;right:28px;bottom:28px;height:150px;border-radius:12px;background:rgba(255,255,255,.06);overflow:hidden"><i data-k="kb" data-v="${v}" style="position:absolute;left:0;right:0;bottom:0;height:0;background:${c};opacity:.85"></i></div></div>`).join('')}</div>`);
    add(root, `<div class="abs" style="left:1120px;top:760px;font-size:17px;color:#7f93b3">Survival after the 1995 Kobe quake · Kobe Fire Bureau data (reported)</div>`);
    const words = [...n.querySelectorAll('.mask > span')], kcs = qa(k, 'kc');
    return (t) => {
      bg.style.transform = `scale(${lerp(1.16, 1.0, ep(t, 0, L(3), E.outCubic))}) translate(${-30 * ep(t, 0, L(3))}px,${-60 * ep(t, 0, L(3))}px)`;
      q(n, 'v').textContent = fmt(6444 * ep(t, 0.4, W('people') + 0.1, E.outCubic));
      words.forEach((w, i) => rise(w, t, W('people') - 0.2 + i * 0.07));
      kcs.forEach((c, i) => {
        const a = i ? W('four', W('by')) - 0.2 : W('day') - 0.1; appear(c, t, a, 80);
        const v = +q(c, 'kb').dataset.v, kk = ep(t, a + 0.2, a + 1.0, E.outCubic);
        q(c, 'kv').textContent = `${Math.round(v * kk)}%`; q(c, 'kb').style.height = `${v * kk}%`;
      });
      S(n, { transform: `translateX(${-40 * ep(t, L(2) - 0.3, L(2) + 0.3)}px) scale(${1 - 0.12 * ep(t, L(2) - 0.3, L(2) + 0.4)})`, transformOrigin: '0 50%' });
    };
  }, { cls: '', tin: 0.01 });

  // ===== 2. The network goes first: tower grids flip =====
  scene(L(3) - 0.25, L(5) + 0.1, 2, (root) => {
    add(root, title('When the flood comes,', 'the network goes first'));
    add(root, `<div class="sub">Climate-driven floods and storms knock out the towers rescue depends on.</div>`);
    const P = [['Chennai', 'Cyclone · Dec 2023', 30, 'of 42,747 cell towers down', 'TN Chief Secretary, Business Standard', 'chennai'], ['Chamba, Himachal', 'Monsoon · Aug 2025', 66, 'of 1,761 telecom sites down after two days of rain', 'HP govt data, The Statesman', 'himachal']];
    const panels = P.map(([city, ev, pct, what, src], j) => {
      const x = 110 + j * 870;
      let cells = ''; for (let i = 0; i < 100; i++) cells += `<div data-k="tw" style="position:absolute;left:${(i % 10) * 46}px;top:${Math.floor(i / 10) * 40}px;width:36px;height:36px">${ICON.tower('#1f6fd1')}</div>`;
      return add(root, `<div class="card" style="left:${x}px;top:230px;width:830px;height:620px;padding:34px 40px">
        <div style="font-size:32px;font-weight:800">${city}</div><div class="mut" style="font-size:20px">${ev}</div>
        <div style="display:flex;gap:34px;margin-top:22px"><div style="position:relative;width:456px;height:396px">${cells}</div>
        <div style="flex:1"><div data-k="pv" style="font-size:110px;font-weight:800;letter-spacing:-4px;color:var(--red);line-height:1">0%</div><div style="font-size:22px;margin-top:10px;line-height:1.35">${what}</div></div></div>
        <div style="position:absolute;left:40px;bottom:26px;font-size:15px;color:var(--ink3);font-style:italic">${src}</div></div>`);
    });
    // deterministic shuffle so the same towers fail on every render
    const order = [...Array(100).keys()].map((i) => [Math.sin(i * 91.7) * 1e4 % 1, i]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
    return (t) => {
      panels.forEach((p, j) => {
        const a = j ? W('himachal') - 0.1 : W('chennai') - 0.1, pct = P[j][2];
        appear(p, t, j ? L(4) + 0.1 : L(3) + 0.1, 60);
        const k = ep(t, a, a + 1.2, E.outCubic), nOff = Math.round(pct * k);
        q(p, 'pv').textContent = `${nOff}%`;
        const tws = qa(p, 'tw');
        order.forEach((i, r) => { const off = r < nOff; tws[i].innerHTML = ICON.tower(off ? '#c92a2a' : '#1f6fd1'); tws[i].style.opacity = off ? 0.55 : 1; tws[i].style.transform = off ? `scale(${1 - 0.15 * clamp((t - a - r * 0.012) * 4)})` : ''; });
      });
      root.style.transform = `scale(${lerp(1.0, 1.04, ep(t, L(3), L(5)))})`;
    };
  });

  // ===== 3. Communication collapse: layers go DOWN, the control room goes blind =====
  scene(L(5) - 0.2, L(6) + 0.25, 3, (root) => {
    add(root, title('Communication collapse:', 'the control room goes blind'));
    const LY = [['WAN', 'Internet backbone', 'Fibre cut, towers down'], ['MAN', 'City network', 'Power out, backhaul lost'], ['LAN', 'Local Wi-Fi & CCTV', 'Cameras record, nobody sees'], ['LAST MILE', 'Phones', 'No signal, GPS jammed']];
    const st = add(root, `<div class="abs" style="left:110px;top:220px;width:700px">${LY.map(([a, b, c]) => `<div data-k="ly" class="card" style="position:relative;height:120px;margin-bottom:22px;display:flex;align-items:center;overflow:hidden"><div style="width:170px;height:100%;background:var(--navy);color:#fff;font-size:24px;font-weight:800;display:flex;align-items:center;justify-content:center">${a}</div><div style="padding:0 26px;flex:1"><div style="font-size:26px;font-weight:700">${b}</div><div class="mut" style="font-size:19px">${c}</div></div><span data-k="dn" class="pill p-green" style="margin-right:24px;font-size:18px">UP</span></div>`).join('')}</div>`);
    const FEEDS = ['cr_live.png', 'drone_rooftop_overview.jpg', 'mm_pccoe_satellite.png', 'cr_wall.png', 'drone_pccoe_overview.jpg', 'news_collage.png'];
    const wall = add(root, `<div class="abs" style="left:880px;top:220px;width:930px;height:600px;border-radius:22px;background:#0b1220;padding:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;box-shadow:0 30px 70px rgba(19,41,75,.3)">
      ${FEEDS.map((f) => `<div data-k="mon" style="position:relative;border-radius:10px;overflow:hidden;background:#000"><img src="${IMG(f)}" style="width:100%;height:100%;object-fit:cover"><div data-k="nz" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 2px,rgba(0,0,0,.4) 2px 4px)"></div><div data-k="bk" style="position:absolute;inset:0;background:#05080f;opacity:0;display:flex;align-items:center;justify-content:center;color:#ff6b6b;font:700 18px Inter">NO SIGNAL</div></div>`).join('')}</div>`);
    const blind = add(root, `<div class="abs" style="left:880px;top:850px;width:930px;text-align:center;font-size:40px;font-weight:800;color:var(--red)">Control room goes blind</div>`);
    const needs = add(root, `<div class="abs" style="left:110px;top:900px;display:flex;gap:16px;align-items:center"><span style="font-size:24px;font-weight:700">Rescue needs</span>${['eyes', 'location', 'contact'].map((n) => `<span data-k="nd" class="pill p-blue" style="font-size:24px;padding:10px 22px">${n}</span>`).join('')}</div>`);
    const lys = qa(st, 'ly'), mons = qa(wall, 'mon'), nds = qa(needs, 'nd');
    return (t) => {
      const tb = W('blind', L(5));
      lys.forEach((l, i) => { appear(l, t, L(5) - 0.1 + i * 0.08, 30); const d = t > tb - 0.9 + i * 0.22; const p = q(l, 'dn'); p.textContent = d ? 'DOWN' : 'UP'; p.className = 'pill ' + (d ? 'p-red' : 'p-green'); S(p, { transform: `scale(${1 + 0.3 * bump(t, tb - 0.9 + i * 0.22, tb - 0.6 + i * 0.22)})` }); });
      appear(wall, t, L(5) + 0.1, 40);
      mons.forEach((m, i) => { const a = tb - 0.5 + i * 0.09; q(m, 'nz').style.opacity = clamp((t - a) * 6) * (t < a + 0.35 ? 1 : 0); q(m, 'bk').style.opacity = clamp((t - a - 0.25) * 5); });
      S(blind, { opacity: clamp((t - tb) * 5), transform: `scale(${1 + 0.15 * bump(t, tb, tb + 0.4)})` });
      nds.forEach((n, i) => S(n, { transform: `scale(${pop(t, [W('eyes', L(5)), W('location', L(5)), W('contact', L(5))][i] - 0.05)})` }));
      appear(needs, t, W('needs', L(5)) - 0.2, 20);
    };
  });

  // ===== 4. Meet Indradhanu: the rainbow draws =====
  scene(L(6) - 0.35, L(7) + 0.2, 4, (root) => {
    root.style.background = '#ffffff';
    const arc = add(root, `<div class="abs" style="left:560px;top:50px">${arcSVG(800, 400, 380, 26, 18)}</div>`);
    const wm = add(root, `<div class="abs" style="left:0;width:1920px;top:470px;text-align:center;font-size:150px;font-weight:800;letter-spacing:-3px;color:var(--blue)">${[...'INDRADHANU'].map((c) => `<span class="mask" style="padding:0"><span>${c}</span></span>`).join('')}</div>`);
    const sub = add(root, `<div class="abs" style="left:0;width:1920px;top:665px;text-align:center;font-size:36px;font-weight:600">${maskWords('Offline-first agentic search, rescue and communication')}</div>`);
    const F = [['OFFLINE FIRST', 'Works with zero network', 'offline'], ['MESH + LoRa', 'Phones & sensors relay', 'rescue'], ['AGENTIC AI', 'Decides, acts, replans', 'communication'], ['AUDIT TRAIL', 'Every decision signed & logged', 'agents']];
    const fs = add(root, `<div class="abs" style="left:0;width:1920px;top:790px;display:flex;justify-content:center;gap:22px">${F.map(([a, b]) => `<div data-k="f" class="card" style="position:relative;padding:20px 28px;width:330px"><div style="font-size:22px;font-weight:800;color:var(--blue2)">${a}</div><div class="mut" style="font-size:17px;margin-top:4px">${b}</div></div>`).join('')}</div>`);
    const arcs = qa(arc, 'arc'), ls = [...wm.querySelectorAll('.mask > span')], sw = [...sub.querySelectorAll('.mask > span')], fe = qa(fs, 'f');
    return (t) => {
      const t0 = L(6);
      arcs.forEach((a, i) => a.setAttribute('stroke-dashoffset', 1 - ep(t, t0 - 0.2 + i * 0.07, t0 + 0.9 + i * 0.07, E.outCubic)));
      ls.forEach((e, i) => rise(e, t, W('indradhanu', t0 - 0.5) + i * 0.04, 0.35));
      sw.forEach((e, i) => rise(e, t, W('offline', t0) - 0.1 + i * 0.12, 0.35));
      fe.forEach((e, i) => appear(e, t, W(F[i][2], t0) - 0.1, 50));
      const out = ep(t, L(7) - 0.3, L(7) + 0.2, E.inCubic);
      root.style.transform = `scale(${1 + 1.6 * out})`; root.style.transformOrigin = '960px 500px';
    };
  }, { cls: '', cx: 960, cy: 540 });

  // ===== 5. Scenario 1 (animated short): someone has a phone =====
  scene(L(7) - 0.1, W('up', L(9)) + 0.2, 5, (root) => {
    const sq = seq('scenario_phone'); const box = add(root, `<div class="abs" style="inset:0;transform-origin:50% 45%"></div>`); box.appendChild(sq.el);
    add(root, `<div class="chip" style="left:70px;top:60px;font-size:26px">SCENARIO 1 <span style="color:var(--blue)">· someone has a phone</span><small>the towers are dead</small></div>`);
    add(root, `<div class="tag off" style="top:72px;right:70px">OFFLINE</div>`);
    const caps = [['Tap SOS · message + GPS', 'sos'], ['Bluetooth hop · phone to phone', 'hops'], ['Encrypted · no SIM · no internet', 'encrypted']].map(([s]) => add(root, `<div class="cap">${s}</div>`));
    const tS = 37.3;   // clip second 1.1 (SOS) lands on "tap SOS"
    return (t) => {
      const ct = t < tS ? (t - L(7)) / (tS - L(7)) * 1.1 : 1.1 + (t - tS);
      sq.at(clamp(ct, 0, 11.45));
      box.style.transform = `scale(${lerp(1.0, 1.05, ep(t, L(7), L(9)))})`;
      const ta = [W('sos', L(8)), W('hops', L(8)), W('encrypted', L(8))];
      caps.forEach((c, i) => { const a = ta[i] - 0.15, b = (ta[i + 1] ?? L(9)) - 0.1; S(c, { opacity: clamp((t - a) * 6) * (1 - clamp((t - b) * 6)), transform: `translateX(-50%) translateY(${(1 - settle(t, a)) * 30}px)` }); });
    };
  }, { cls: '', tin: 0.5 });

  // ===== 6. BitChat mesh: hops + receipt, on the real app =====
  scene(W('up', L(9)) - 0.2, L(10) - 0.05, 6, (root) => {
    add(root, title('BitChat Mesh:', 'every phone is a relay'));
    add(root, `<div class="sub">When towers fall, messages hop phone to phone and confirm who received them.</div>`);
    add(root, `<div class="tag off">OFFLINE</div>`);
    const PH = [['bitchat_carfire.jpg', 'Civilian', 'p-red'], ['bitchat_quake.jpg', 'Relay', 'p-gray'], ['bitchat_firefighters.jpg', 'Relay', 'p-gray'], ['bitchat_carfire.jpg', 'Ambulance', 'p-green']];
    const xs = [150, 600, 1050, 1500];
    const phones = PH.map(([f, r, c], i) => add(root, `<div class="abs" style="left:${xs[i]}px;top:270px;width:280px"><div class="phone" style="position:relative;width:280px;height:590px"><img src="${IMG(f)}"></div><div style="text-align:center;margin-top:18px"><span class="pill ${c}" style="font-size:20px">${r}</span></div></div>`));
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080">${[0, 1, 2].map((i) => `<path data-k="hop" d="M ${xs[i] + 280} 470 Q ${(xs[i] + xs[i + 1] + 280) / 2} 380 ${xs[i + 1]} 470" fill="none" stroke="#1f6fd1" stroke-width="4" stroke-dasharray="10 10" pathLength="100" opacity=".9"/><circle data-k="pk" r="11" fill="#e03131"/>`).join('')}
      <path data-k="ret" d="M ${xs[3]} 640 Q ${(xs[0] + xs[3]) / 2 + 140} 980 ${xs[0] + 280} 640" fill="none" stroke="#16a34a" stroke-width="4" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/><circle data-k="rk" r="11" fill="#16a34a"/></svg>`);
    const ttl = add(root, `<div class="chip" style="left:760px;top:200px;font-size:24px">TTL <span data-k="h" style="color:var(--blue)">7</span> · hop <span data-k="n">0</span> / 7</div>`);
    const rc = add(root, `<div class="chip" style="left:640px;top:920px;font-size:30px;color:var(--green);display:flex;align-items:center;gap:12px">${ICON.check('#16a34a', 30)} “Reached responder, 2 hops”</div>`);
    const pills = add(root, `<div class="abs" style="left:0;width:1920px;top:980px;display:flex;justify-content:center;gap:16px">${['Noise end-to-end encryption', 'No accounts · no SIM · no internet', 'Camera alerts arrive as photo + AI description'].map((s) => `<span data-k="pl" class="pill p-teal" style="font-size:18px">${s}</span>`).join('')}</div>`);
    const hops = qa(svg, 'hop'), pks = qa(svg, 'pk');
    return (t) => {
      const t0 = W('up', L(9)) - 0.2, tr = W('receipt', L(9)), td = W('delivered', L(9));
      phones.forEach((p, i) => appear(p, t, t0 + 0.1 + i * 0.08, 70));
      let n = 0;
      hops.forEach((hp, i) => { const a = t0 + 0.5 + i * 0.55, k = ep(t, a, a + 0.5, E.inOutCubic); const L0 = hp.getTotalLength(); const pt = hp.getPointAtLength(L0 * k); pks[i].setAttribute('cx', pt.x); pks[i].setAttribute('cy', pt.y); pks[i].setAttribute('opacity', k > 0 && k < 1 ? 1 : 0); hp.setAttribute('stroke-dashoffset', -t * 30); if (k >= 1) n = i + 1; S(phones[i + 1].firstElementChild, { boxShadow: k >= 1 ? `0 0 0 6px ${i === 2 ? 'rgba(22,163,74,.6)' : 'rgba(31,111,209,.45)'}, 0 30px 70px rgba(19,41,75,.28)` : '' }); });
      q(ttl, 'n').textContent = n; q(ttl, 'h').textContent = 7 - n; appear(ttl, t, t0 + 0.3, 20);
      const ret = q(svg, 'ret'), kr = ep(t, tr - 0.1, tr + 0.9, E.inOutCubic); ret.setAttribute('stroke-dashoffset', 1 - kr);
      const pt = ret.getPointAtLength(ret.getTotalLength() * kr); q(svg, 'rk').setAttribute('cx', pt.x); q(svg, 'rk').setAttribute('cy', pt.y); q(svg, 'rk').setAttribute('opacity', kr > 0 && kr < 1 ? 1 : 0);
      S(rc, { opacity: clamp((t - td + 0.2) * 5), transform: `scale(${pop(t, td - 0.2)})` });
      qa(pills, 'pl').forEach((p, i) => appear(p, t, td + 0.2 + i * 0.12, 20));
      root.style.transform = `scale(${lerp(1.0, 1.03, ep(t, t0, L(10)))})`;
    };
  });

  // ===== 7. LoRa + IoT: metres to kilometres, sensors under rubble =====
  scene(L(10) - 0.2, L(11) - 0.05, 7, (root) => {
    add(root, title('IoT + LoRa:', 'hearing survivors under rubble'));
    add(root, `<div class="tag off">OFFLINE + IoT</div>`);
    const rng = add(root, `<div class="card" style="left:110px;top:200px;width:820px;height:780px;background:#f0f6ff">
      <svg data-k="sv" width="820" height="780" style="position:absolute;left:0;top:0"><defs><radialGradient id="lg"><stop offset="0" stop-color="#0ea5b7" stop-opacity=".22"/><stop offset="1" stop-color="#0ea5b7" stop-opacity="0"/></radialGradient></defs>
        <circle data-k="big" cx="410" cy="420" r="0" fill="url(#lg)" stroke="#0ea5b7" stroke-width="3" stroke-dasharray="12 10"/>
        ${[0, 1, 2, 3].map((i) => `<circle data-k="ph" cx="${330 + i * 55}" cy="${420 + (i % 2 ? -26 : 18)}" r="9" fill="#1f6fd1"/><circle data-k="pr" cx="${330 + i * 55}" cy="${420 + (i % 2 ? -26 : 18)}" r="0" fill="none" stroke="#1f6fd1" stroke-width="2" opacity=".5"/>`).join('')}
        <circle data-k="node" cx="410" cy="420" r="16" fill="#e03131"/></svg>
      <div data-k="l1" class="chip" style="left:30px;top:30px">≈10–100 m <small>per Bluetooth hop</small></div>
      <div data-k="l2" class="chip" style="left:470px;top:30px;color:#0b7285">2–5 km in cities <small>15 km+ in the open · LoRa 433 MHz</small></div>
      <div data-k="sb" class="abs" style="left:40px;bottom:40px;font-size:18px;font-weight:700"><div data-k="bar" style="height:6px;border-radius:3px;background:var(--navy);width:60px"></div><span data-k="bl">100 m</span></div></div>`);
    const SN = [['Tapping', 'piezo disc', 'tapping'], ['Sound', 'microphone', 'tapping'], ['Gas', 'MQ-2', 'gas'], ['Air', 'MQ-135', 'gas'], ['Heat', 'DS18B20', 'heat'], ['Shock', 'MPU-6050', 'heat']];
    const node = add(root, `<div class="card" style="left:970px;top:200px;width:840px;height:520px;padding:30px 34px">
      <div style="font-size:30px;font-weight:800">Field node</div><div class="mut" style="font-size:20px">Arduino Uno + SX1278 Ra-02 · LoRa 433 MHz, SF9 / BW125, every 2–5 s</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:26px">${SN.map(([a, b]) => `<div data-k="sn" style="border-radius:16px;border:2px solid var(--line);padding:20px 22px;background:#fff"><div style="font-size:26px;font-weight:800">${a}</div><div class="mut" style="font-size:18px">${b}</div></div>`).join('')}</div>
      <div class="mut" style="font-size:18px;margin-top:22px">Gateway → BitChat mesh (offline) or DisruptionOps API (online)</div></div>`);
    const st = add(root, `<div class="abs" style="left:970px;top:750px;width:840px;display:flex;gap:18px">${[['≈₹2k', 'per node (approx.)'], ['12–15 h', 'on a 10,000 mAh power bank'], ['6', 'sensor types per node']].map(([a, b]) => `<div data-k="s" class="card stat" style="position:relative;flex:1;padding:24px 26px"><b style="font-size:50px;color:var(--teal)">${a}</b><span>${b}</span></div>`).join('')}</div>`);
    const sns = qa(node, 'sn');
    return (t) => {
      const t0 = L(10), tL = W('lora', t0), tk = W('kilometers', t0);
      appear(rng, t, t0, 40); appear(node, t, t0 + 0.6, 40);
      const sv = q(rng, 'sv');
      qa(sv, 'pr').forEach((c, i) => { const ph = (t * 0.9 + i * 0.25) % 1; c.setAttribute('r', 8 + 46 * ph); c.setAttribute('opacity', (1 - ph) * 0.6 * (1 - ep(t, tL, tL + 0.6))); });
      const kb = ep(t, tL - 0.1, tk + 0.6, E.outCubic); q(sv, 'big').setAttribute('r', 20 + 320 * kb);
      S(q(rng, 'l1'), { opacity: clamp((t - t0 - 0.2) * 5) }); S(q(rng, 'l2'), { opacity: clamp((t - tk) * 5), transform: `scale(${pop(t, tk)})` });
      q(rng, 'bar').style.width = `${lerp(60, 340, kb)}px`; q(rng, 'bl').textContent = kb > 0.6 ? '5 km' : kb > 0.25 ? '1 km' : '100 m';
      const lit = [W('tapping', t0), W('tapping', t0) + 0.2, W('gas', t0), W('gas', t0) + 0.2, W('heat', t0), W('heat', t0) + 0.2];
      sns.forEach((s, i) => { const on = t > lit[i] - 0.05; S(s, { borderColor: on ? '#e03131' : '', background: on ? '#fff5f5' : '#fff', transform: `scale(${1 + 0.08 * bump(t, lit[i] - 0.05, lit[i] + 0.3)})` }); });
      qa(st, 's').forEach((s, i) => appear(s, t, W('rubble', t0) - 0.6 + i * 0.12, 30));
    };
  });

  // ===== 8. AI surveillance on the real VLM footage, alert to a phone over the mesh =====
  scene(L(11) - 0.2, L(13) - 0.05, 8, (root) => {
    add(root, title('AI Surveillance:', 'any camera, first responder'));
    add(root, `<div class="tag off">OFFLINE</div>`);
    const sq = seq('vlm_flood');
    const mon = add(root, `<div class="abs" style="left:110px;top:190px;width:1040px;height:827px;border-radius:22px;background:#0b1220;padding:16px;box-shadow:0 30px 70px rgba(19,41,75,.3)"><div data-k="v" style="width:100%;height:100%;border-radius:12px;overflow:hidden"></div><div style="position:absolute;left:24px;top:-34px;font-size:17px;font-weight:700;color:var(--ink2)">Real run · flood video · RTX 4050 laptop GPU</div></div>`);
    q(mon, 'v').appendChild(sq.el); sq.el.style.objectFit = 'contain';
    const CL = [['YOLOv8 + ByteTrack', 'tracks every person, every frame', 'yolo'], ['Qwen2.5-VL-3B · 4-bit', 'writes what it sees · ≈2.3 GB VRAM', 'vision'], ['18–25 FPS', 'on a 6 GB laptop GPU', 'sees']];
    const cls = CL.map(([a, b], i) => add(root, `<div class="chip" style="left:1190px;top:${230 + i * 120}px;width:620px;font-size:28px">${a}<small style="font-size:18px">${b}</small></div>`));
    const STEPS = ['SEE', 'DETECT', 'JUDGE', 'EXPLAIN', 'ALERT'];
    const strip = add(root, `<div class="abs" style="left:1190px;top:600px;width:620px;display:flex;gap:8px">${STEPS.map((s) => `<div data-k="st" style="flex:1;padding:12px 0;text-align:center;border-radius:12px;font-size:17px;font-weight:800;background:#edf1f7;color:var(--ink2)">${s}</div>`).join('')}</div>`);
    const ph = add(root, `<div class="abs" style="left:1420px;top:650px;width:190px"><div class="phone" style="position:relative;width:190px;height:400px;padding:9px;border-radius:30px"><img src="${IMG('bitchat_carfire.jpg')}" style="border-radius:22px"></div></div>`);
    const pk = add(root, `<div class="abs" style="left:0;top:0;padding:6px 12px;border-radius:10px;background:var(--red);color:#fff;font-size:15px;font-weight:800;white-space:nowrap">photo ≈80 KB → text</div>`);
    const ml = add(root, `<div class="chip" style="left:1190px;top:690px;width:210px;font-size:20px;white-space:normal">Over the mesh<small>no network needed</small></div>`);
    const sts = qa(strip, 'st');
    return (t) => {
      const t0 = L(11), tM = L(12);
      sq.at(t - (L(11) + 0.15));
      appear(mon, t, t0 - 0.1, 40);
      cls.forEach((c, i) => appear(c, t, W(CL[i][2], t0) - 0.2 - (i === 2 ? 0 : 0), 30));
      const at = [t0 + 0.3, W('yolo', t0), W('tracks', t0) + 0.3, W('describes', t0), W('mesh', tM) - 0.2];
      sts.forEach((s, i) => { const on = t > at[i]; S(s, { background: on ? (i === 4 ? 'var(--red)' : 'var(--blue)') : '#edf1f7', color: on ? '#fff' : '' }); });
      appear(strip, t, t0 + 0.2, 20);
      S(ph, { transform: `translateY(${(1 - settle(t, tM - 0.1)) * 500}px)` }); appear(ml, t, tM + 0.1, 20);
      const k = ep(t, W('go', tM) - 0.1, W('mesh', tM) + 0.3, E.inOutCubic);
      S(pk, { opacity: k > 0 && k < 1 ? 1 : 0, transform: `translate(${lerp(980, 1440, k)}px,${lerp(600, 760, k) - 120 * Math.sin(Math.PI * k)}px)` });
      S(q(ph, 'x') || ph.firstElementChild, { boxShadow: t > W('seconds', tM) - 0.1 ? '0 0 0 6px rgba(224,49,49,.5), 0 30px 70px rgba(19,41,75,.28)' : '' });
    };
  });

  // ===== 9. Low-compute VLM =====
  scene(L(13) - 0.2, L(14) - 0.05, 9, (root) => {
    add(root, title('Low-compute VLM:', 'same insight, less GPU'));
    add(root, `<div class="sub">Frame gating · temporal token pruning · INT8 KV cache · 4-bit NF4 weights</div>`);
    add(root, `<div class="tag off">OFFLINE</div>`);
    const big = add(root, `<div class="abs" style="left:110px;top:270px"><div data-k="v" style="font-size:250px;font-weight:800;letter-spacing:-10px;line-height:1;color:var(--teal)">0%</div><div style="font-size:32px;font-weight:700">GPU time per camera-hour</div><div class="mut" style="font-size:22px;margin-top:6px">0.50 → 0.28 GPU-hours (prefill)</div></div>`);
    const B = [['GPU-hours per camera-hour', 0.50, 0.28, (v) => v.toFixed(2), 'forty'], ['Model weights', 7, 2.3, (v) => `≈${v.toFixed(1)} GB`, 'two'], ['Prefill latency, 100 frames', 60.4, 33.1, (v) => `${v.toFixed(1)} s`, 'light']];
    const bars = add(root, `<div class="abs" style="left:880px;top:250px;width:930px">${B.map(([n]) => `<div data-k="b" class="card" style="position:relative;padding:26px 30px;margin-bottom:22px"><div style="font-size:24px;font-weight:700">${n}</div>
      <div style="display:flex;align-items:center;gap:16px;margin-top:16px"><span class="mut" style="width:120px;font-size:17px">Baseline</span><div style="flex:1;height:22px;border-radius:11px;background:#edf1f7;position:relative"><i data-k="b0" style="position:absolute;left:0;top:0;bottom:0;border-radius:11px;background:#adb5bd"></i></div><b data-k="v0" style="width:110px;text-align:right;font-size:20px"></b></div>
      <div style="display:flex;align-items:center;gap:16px;margin-top:10px"><span style="width:120px;font-size:17px;font-weight:700;color:var(--teal)">Optimized</span><div style="flex:1;height:22px;border-radius:11px;background:#edf1f7;position:relative"><i data-k="b1" style="position:absolute;left:0;top:0;bottom:0;border-radius:11px;background:linear-gradient(90deg,#0ea5b7,#1f6fd1)"></i></div><b data-k="v1" style="width:110px;text-align:right;font-size:20px;color:var(--teal)"></b></div></div>`).join('')}</div>`);
    add(root, `<div class="src">Measured: argus-vlm-optimization benchmark, Tesla T4, Qwen2.5-VL-3B, 100 frames. 4-bit fits a 6 GB edge GPU.</div>`);
    const bs = qa(bars, 'b');
    return (t) => {
      const t0 = L(13), tF = W('45', t0);
      appear(big, t, t0, 40); q(big, 'v').textContent = `−${Math.round(45 * ep(t, tF - 0.3, tF + 0.6, E.outCubic))}%`;
      bs.forEach((b, i) => { const [, a, z, f] = B[i], a0 = t0 + 0.3 + i * 0.15, k = ep(t, a0 + 0.3, a0 + 1.4, E.outCubic), k2 = ep(t, (i === 1 ? W('2', t0 + 3) : tF) - 0.2, (i === 1 ? W('2', t0 + 3) : tF) + 0.8, E.outCubic); appear(b, t, a0, 40); q(b, 'b0').style.width = `${100 * k}%`; q(b, 'v0').textContent = f(a); q(b, 'b1').style.width = `${100 * lerp(1, z / a, k2) * k}%`; q(b, 'v1').textContent = f(lerp(a, z, k2)); });
    };
  });

  // ===== 10. Scenario 2 (animated short): nobody has a phone =====
  scene(L(14) - 0.1, W('50', L(15)) - 0.05, 10, (root) => {
    const sq = seq('scenario_swarm'); const box = add(root, `<div class="abs" style="inset:0"></div>`); box.appendChild(sq.el);
    add(root, `<div class="chip" style="left:70px;top:60px;font-size:26px">SCENARIO 2 <span style="color:var(--blue)">· nobody has a phone</span><small>the swarm goes looking</small></div>`);
    add(root, `<div class="tag off" style="top:72px;right:70px">OFFLINE</div>`);
    return (t) => { sq.at(t - L(14) + 0.1); box.style.transform = `scale(${lerp(1.0, 1.06, ep(t, L(14), L(15) + 3))})`; };
  }, { cls: '', tin: 0.5 });

  // ===== 11. The real drone swarm simulator =====
  scene(W('50', L(15)) - 0.2, L(16) - 0.05, 11, (root) => {
    const sq = seq('drone_overview');
    const br = add(root, browser('Disaster-response drone swarm · Pune / PCMC operations simulator', '', 1700, 900, 110, 110));
    q(br, 'vp').appendChild(sq.el);
    const n = add(root, `<div class="chip" style="left:150px;top:200px;font-size:34px"><span data-k="v">0</span> drones<small>modeled fleet, each with its own battery and task</small></div>`);
    const d = add(root, `<div class="chip" style="left:150px;top:330px;font-size:26px">Each decides for itself<small>bids for tasks · returns to charge</small></div>`);
    const inc = add(root, `<div class="chip" style="left:1300px;top:740px;width:470px;border-left:6px solid var(--red)"><span style="color:var(--red)">● Incident</span> · Families stranded on a rooftop<small>7 people · responding · rescue boat + ambulance briefed</small></div>`);
    return (t) => {
      const t0 = W('50', L(15)) - 0.2; sq.at(t - t0 + 0.5);
      S(br, { transform: `scale(${lerp(0.94, 1.0, settle(t, t0))})` });
      appear(n, t, W('50', L(15)) - 0.1, 30); q(n, 'v').textContent = Math.round(50 * ep(t, W('50', L(15)) - 0.1, W('50', L(15)) + 0.7, E.outCubic));
      appear(d, t, W('deciding', L(15)) - 0.2, 30);
      S(inc, { opacity: clamp((t - W('calling', L(15)) + 0.3) * 5), transform: `scale(${pop(t, W('calling', L(15)) - 0.3)})` });
    };
  });

  // ===== 12. Offline map matching =====
  scene(L(16) - 0.2, L(17) - 0.05, 12, (root) => {
    add(root, title('Offline Map Matching:', 'where is this photo?'));
    add(root, `<div class="sub">Locates a drone or phone image on preloaded satellite tiles. No GPS, no internet.</div>`);
    add(root, `<div class="tag off">OFFLINE</div>`);
    const gps = add(root, `<div class="chip" style="left:1440px;top:150px;font-size:26px;color:var(--red)">✕ GPS jammed or denied<small>465 interference cases near Amritsar & Jammu</small></div>`);
    const P = [['mm_query_patch.png', '① Drone photo in · rotated, scaled', 'photo'], ['mm_sift_matches.png', '② 807 SIFT matches, RANSAC-verified', 'satellite'], ['mm_localized.png', '③ Footprint found on the tile', 'maps']];
    const W0 = [360, 760, 560];
    let x = 110; const pans = P.map(([f, c], i) => { const e = add(root, `<div class="card" style="left:${x}px;top:250px;width:${W0[i]}px;height:500px"><img src="${IMG(f)}" style="width:100%;height:440px;object-fit:${i === 0 ? 'contain' : 'cover'};background:#fff"><div style="position:absolute;left:18px;bottom:16px;font-size:19px;font-weight:700">${c}</div></div>`); x += W0[i] + 40; return e; });
    const arrows = [0, 1].map((i) => add(root, `<div class="abs" style="left:${110 + W0[0] + (i ? W0[1] + 40 : 0) + 4}px;top:480px;font-size:34px;color:var(--blue);font-weight:800">→</div>`));
    const ST = [['93%', 'exact tile (56 of 60 test photos)'], ['0.46 px', 'mean corner error'], ['~2 s', 'per query on a 4-core CPU'], ['≤2.5%', 'wrong under blur, low light: abstains instead']];
    const stats = add(root, `<div class="abs" style="left:110px;top:790px;width:1700px;display:flex;gap:20px">${ST.map(([a, b]) => `<div data-k="s" class="card stat" style="position:relative;flex:1;padding:24px 28px"><b style="color:var(--blue)">${a}</b><span>${b}</span></div>`).join('')}</div>`);
    return (t) => {
      const t0 = L(16);
      S(gps, { opacity: clamp((t - W('gps', t0) + 0.2) * 5), transform: `scale(${pop(t, W('gps', t0) - 0.2)})` });
      pans.forEach((p, i) => appear(p, t, W(P[i][2], t0) - 0.3, 60));
      arrows.forEach((a, i) => S(a, { opacity: clamp((t - W(P[i + 1][2], t0) + 0.3) * 5) }));
      S(pans[0].querySelector('img'), { transform: `rotate(${lerp(-25, 0, ep(t, W('photo', t0), W('maps', t0) + 0.4, E.outCubic))}deg) scale(${lerp(0.8, 1, ep(t, W('photo', t0), W('maps', t0) + 0.4))})` });
      qa(stats, 's').forEach((s, i) => appear(s, t, W('93', t0) - 0.3 + i * 0.18, 40));
    };
  });

  // ===== 13. The control room takes over (real DisruptionOps screens) =====
  scene(L(17) - 0.25, L(20) - 0.1, 13, (root) => {
    add(root, `<div class="tag on" style="top:60px">ONLINE</div>`);
    const hd = add(root, `<div class="title" style="top:46px;font-size:46px">When the internet returns: <span class="hl">the control room takes over</span></div>`);
    const shots = ['cr_live.png', 'cr_dispatch.png', 'cr_surge.png'];
    const br = add(root, browser('distro-ruddy.vercel.app/admin · Pune Municipal Corporation', shots.map((s, i) => `<img data-k="sh" src="${IMG(s)}" style="position:absolute;left:0;top:0;width:100%;transform-origin:${i ? '60% 30%' : '62% 45%'};opacity:${i ? 0 : 1}">`).join(''), 1700, 720, 110, 140));
    const STEP = [['Report', 'from any channel', 'agents'], ['Understand', 'trust + clustering', 'verify'], ['Score the zone', 'needs vs free units', 'score'], ['Check authority', 'delegation clause', 'zone'], ['Solve (CP-SAT)', 'real travel times', 'solve'], ['Dispatch', 'app + mesh', 'dispatch']];
    const strip = add(root, `<div class="abs" style="left:110px;top:885px;width:1700px;display:flex;gap:12px">${STEP.map(([a, b], i) => `<div data-k="st" class="card" style="position:relative;flex:1;padding:16px 18px"><div style="font-size:15px;font-weight:800;color:var(--ink3)">0${i + 1}</div><div style="font-size:23px;font-weight:800">${a}</div><div class="mut" style="font-size:16px">${b}</div></div>`).join('')}</div>`);
    const R1 = add(root, `<div class="card" style="left:160px;top:250px;width:780px;height:470px;padding:40px 44px;z-index:5;border-top:8px solid var(--blue)"><div style="font-size:40px;font-weight:800;line-height:1.15">No model ever produces a number</div>
      <div style="font-size:24px;margin-top:28px;line-height:1.9"><b>Trust</b> = six-component arithmetic<br><b>Allocation</b> = OR-Tools CP-SAT<br><b>LLM</b> = writes prose only</div></div>`);
    const R2 = add(root, `<div class="card" style="left:980px;top:250px;width:780px;height:470px;padding:40px 44px;z-index:5;border-top:8px solid var(--red)"><div style="font-size:40px;font-weight:800;line-height:1.15">Nothing issues because a model was confident</div>
      <div style="font-size:24px;margin-top:28px;line-height:1.9"><b>Exact-match</b> delegation clause → auto-issue<br><b>Otherwise</b> an officer approves</div>
      <div data-k="ap" style="position:absolute;left:44px;bottom:40px;display:flex;gap:14px;align-items:center"><span data-k="btn" style="padding:14px 26px;border-radius:14px;background:var(--blue);color:#fff;font-size:22px;font-weight:800">Approve</span><span data-k="ok" class="pill p-green" style="font-size:20px">${ICON.check('#2b8a3e', 18)} Officer approved · logged</span></div></div>`);
    const sh = qa(br, 'sh'), sts = qa(strip, 'st');
    return (t) => {
      const t0 = L(17), t18 = L(18), t19 = L(19), tD = W('dispatch', t18), tN = W('number', t19), tC = W('confident', t19), tA = W('approves', t19);
      S(br, { transform: `scale(${lerp(0.92, 1, settle(t, t0 - 0.1))})`, opacity: 1 - 0.75 * ep(t, tN - 0.6, tN - 0.2) });
      sh[0].style.transform = `scale(${lerp(1.0, 1.35, ep(t, t0, tD))})`;
      sh[1].style.opacity = ep(t, tD - 0.3, tD + 0.1); sh[1].style.transform = `scale(${lerp(1.25, 1.05, ep(t, tD - 0.3, t19))})`;
      sh[2].style.opacity = ep(t, tN - 1.2, tN - 0.8);
      const lit = [t18 - 0.1, W('verify', t18), W('report', t18) + 0.3, W('score', t18) + 0.5, W('solve', t18), tD];
      sts.forEach((s, i) => { appear(s, t, t18 - 0.3 + i * 0.06, 30); const on = t > lit[i] - 0.05; S(s, { background: on ? 'var(--blue)' : '#fff', color: on ? '#fff' : '', borderColor: on ? 'var(--blue)' : '' }); s.querySelectorAll('.mut,div:first-child').forEach((e) => { e.style.color = on ? 'rgba(255,255,255,.85)' : ''; }); });
      S(strip, { opacity: 1 - ep(t, tN - 0.6, tN - 0.2) });
      S(R1, { opacity: clamp((t - tN + 0.5) * 5), transform: `translateY(${(1 - settle(t, tN - 0.5)) * 300}px)` });
      S(R2, { opacity: clamp((t - tC + 0.7) * 5), transform: `translateY(${(1 - settle(t, tC - 0.7)) * 300}px)` });
      S(q(R2, 'btn'), { transform: `scale(${1 - 0.1 * bump(t, tA - 0.1, tA + 0.15)})` });
      S(q(R2, 'ok'), { opacity: clamp((t - tA - 0.05) * 6), transform: `scale(${pop(t, tA)})` });
      S(hd, { opacity: 1 - ep(t, tN - 0.6, tN - 0.2) });
      cursor(t, tC + 0.2, L(20) - 0.2, [[tC + 0.2, 1500, 1000], [tA - 0.15, 1100, 668], [tA + 0.6, 1130, 700], [L(20) - 0.2, 1200, 760]], [tA - 0.1]);
    };
  });

  // ===== 14. Offline DAG ledger: signed, chained, mergeable =====
  scene(L(20) - 0.2, L(21) - 0.05, 14, (root) => {
    add(root, title('Offline DAG Ledger:', 'who asked, who decided, who was sent'));
    add(root, `<div class="sub">SHA-256 chained blocks · ECDSA P-256 signatures · no central database</div>`);
    add(root, `<div class="tag off">OFFLINE + IoT</div>`);
    const BL = [['Genesis', '0xd0d7…07e', 'control-room-pune', '#adb5bd', 0], ['SOS / report', '0x74f9…8ed', 'mesh-gateway-hadapsar', '#e03131', 'sos'], ['Decision · allocation', '0x856d…c9a', 'control-room-pune', '#7048e8', 'decision'], ['Dispatch · field update', '0xed4a…4d9', 'ward-team-hadapsar', '#1f6fd1', 'dispatch']];
    const blocks = BL.map(([n, hsh, by, c], i) => add(root, `<div class="card" style="left:${110 + i * 440}px;top:330px;width:380px;height:300px;padding:26px 28px;border-top:8px solid ${c}">
      <div style="font-size:30px;font-weight:800">${n}</div><div class="mono" style="font-size:22px;color:var(--ink2);margin-top:8px">${hsh}</div><div class="mut" style="font-size:17px;margin-top:6px">issuer · ${by}</div>
      <div class="mut mono" style="font-size:15px;margin-top:18px">${i ? `parent → ${BL[i - 1][1]}` : 'root block'}</div>
      <div data-k="sig" style="position:absolute;left:28px;bottom:24px;display:flex;align-items:center;gap:8px;font-size:18px;font-weight:700;color:var(--green)">${ICON.lock('#16a34a')} ECDSA P-256 · verified</div></div>`));
    const links = [0, 1, 2].map((i) => add(root, `<div class="abs" style="left:${110 + i * 440 + 380}px;top:470px;width:60px;height:6px;border-radius:3px;background:var(--navy);transform-origin:0 50%"></div>`));
    const who = add(root, `<div class="abs" style="left:110px;top:690px;display:flex;gap:18px">${['Who asked', 'Who decided', 'Who was sent'].map((s) => `<span data-k="w" class="pill p-blue" style="font-size:28px;padding:14px 28px">${s}</span>`).join('')}</div>`);
    const real = add(root, browser('Local DAG Ledger · live app', `<div style="width:100%;height:100%;background:url(${IMG('cr_ledger.png')}) no-repeat;background-size:205%;background-position:58% 66%"></div>`, 860, 300, 950, 680));
    add(root, `<div class="src">Partition-tolerant: cut-off teams log on their own branches and merge on reconnect. Media by IPFS CID.</div>`);
    return (t) => {
      const t0 = L(20), ta = [t0 - 0.1, W('sos', t0), W('decision', t0), W('dispatch', t0)], tS = W('signed', t0), tW = W('who', t0);
      blocks.forEach((b, i) => { appear(b, t, ta[i] - 0.15, 60); S(q(b, 'sig'), { opacity: clamp((t - tS - i * 0.15) * 5), transform: `scale(${pop(t, tS + i * 0.15)})` }); });
      links.forEach((l, i) => S(l, { transform: `scaleX(${ep(t, ta[i + 1] - 0.2, ta[i + 1] + 0.1, E.outCubic)})` }));
      const ws = qa(who, 'w'), tw = [tW, W('who', tW + 0.2), W('who', tW + 0.8)];
      ws.forEach((w, i) => S(w, { opacity: clamp((t - tw[i] + 0.1) * 6), transform: `scale(${pop(t, tw[i] - 0.1)})` }));
      appear(real, t, W('ledger', t0) + 0.3, 80);
    };
  });

  // ===== 15. Runs on what responders already have =====
  scene(L(21) - 0.2, L(22) - 0.25, 15, (root) => {
    add(root, title('Feasible today:', 'commodity hardware'));
    const sq = seq('vlm_annot');
    const T = [['bitchat_phone_photo.jpg', 'Android phones', 'every phone relays · BitChat app', 'phones', 'img'], ['', 'CCTV & cameras', 'YOLO + VLM on the edge', 'cameras', 'seq'], ['cr_live.png', 'Laptops & edge GPUs', 'RTX 4050 · 6 GB runs it all', 'laptops', 'img'], ['slide13_lora_iot_path.png', 'Arduino + LoRa', '≈₹2k per sensor node', 'responders', 'img']];
    const tiles = T.map(([f, a, b, , k], i) => { const e = add(root, `<div class="card" style="left:${110 + i * 432}px;top:220px;width:400px;height:640px"><div data-k="m" style="height:470px;overflow:hidden;background:#0b1220">${k === 'img' ? `<img src="${IMG(f)}" style="width:100%;height:100%;object-fit:cover">` : ''}</div><div style="padding:22px 24px"><div style="font-size:28px;font-weight:800">${a}</div><div class="mut" style="font-size:19px;margin-top:4px">${b}</div></div></div>`); if (k === 'seq') { q(e, 'm').appendChild(sq.el); } return e; });
    const ft = add(root, `<div class="abs" style="left:110px;top:900px;display:flex;gap:16px">${['Zero-network operation', 'Fails safe: abstains, humans approve', 'Open-source core', 'Pune & Ghaziabad already seeded'].map((s) => `<span data-k="p" class="pill p-teal" style="font-size:19px">${s}</span>`).join('')}</div>`);
    return (t) => {
      const t0 = L(21); sq.at(t - t0 + 2);
      tiles.forEach((e, i) => { appear(e, t, W(T[i][3], t0) - 0.35, 80); const im = e.querySelector('img'); if (im) im.style.transform = `scale(${lerp(1.12, 1.0, ep(t, t0, L(22)))})`; });
      qa(ft, 'p').forEach((p, i) => appear(p, t, W('already', t0) - 0.2 + i * 0.1, 20));
    };
  });

  // ===== 16. End card =====
  scene(L(22) - 0.3, 999, 16, (root) => {
    root.style.background = '#ffffff';
    const arc = add(root, `<div class="abs" style="left:660px;top:80px">${arcSVG(600, 300, 290, 20, 14)}</div>`);
    const wm = add(root, `<div class="abs" style="left:0;width:1920px;top:400px;text-align:center;font-size:130px;font-weight:800;letter-spacing:-3px;color:var(--blue)">${[...'INDRADHANU'].map((c) => `<span class="mask" style="padding:0"><span>${c}</span></span>`).join('')}</div>`);
    const tag = add(root, `<div class="abs" style="left:0;width:1920px;top:580px;text-align:center;font-size:44px;font-weight:700">${maskWords('When the network falls, help still finds the people who need it.')}</div>`);
    const foot = add(root, `<div class="abs" style="left:0;width:1920px;top:740px;text-align:center"><div style="font-size:24px;font-weight:700">Team Kala Dhua</div><div class="mut" style="font-size:21px;margin-top:10px">Live demo · distro-ruddy.vercel.app &nbsp;·&nbsp; github.com/officialayush23/DisruptionOps</div>
      <div style="display:flex;justify-content:center;gap:12px;margin-top:22px">${['BitChat mesh', 'LoRa + IoT', 'VLM surveillance', 'Drone swarm', 'Map matching', 'DisruptionOps', 'DAG ledger'].map((s, i) => `<span class="pill" style="font-size:16px;color:#fff;background:${RAINBOW[i]}">${s}</span>`).join('')}</div></div>`);
    const arcs = qa(arc, 'arc'), ls = [...wm.querySelectorAll('.mask > span')], tw = [...tag.querySelectorAll('.mask > span')];
    return (t) => {
      const t0 = L(22);
      arcs.forEach((a, i) => a.setAttribute('stroke-dashoffset', 1 - ep(t, t0 - 0.3 + i * 0.06, t0 + 0.7 + i * 0.06, E.outCubic)));
      ls.forEach((e, i) => rise(e, t, t0 - 0.1 + i * 0.04, 0.35));
      tw.forEach((e, i) => rise(e, t, W('when', t0) - 0.1 + i * 0.13, 0.32));
      appear(foot, t, W('need', t0) - 0.2, 30);
    };
  }, { cls: '' });

  // ---------- cursor + seek ----------
  const cur = html(`<div class="cursor"><svg viewBox="0 0 30 40" width="40" height="52"><path d="M3 2 L3 31 L10 24.5 L15 35.5 L19.6 33.4 L14.8 22.6 L24.5 22.6 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`);
  stage.appendChild(cur);
  window.DURATION = +(VO.duration + 2.4).toFixed(2);   // hold the end card 2.4 s after the last word
  window.seek = function (t) {
    CUR.on = false;
    for (const s of scenes) { const on = t >= s.t0 && t < s.t1; show(s.root, on); if (on) { s.up(t); trans(s, t); } }
    show(cur, CUR.on); if (CUR.on) cur.style.transform = `translate(${CUR.x - 4}px,${CUR.y - 3}px) scale(${CUR.s})`;
    return Promise.all(PEND.splice(0));
  };
  for (const s of scenes) { show(s.root, true); try { s.up(s.t0 + 0.01); } catch (e) { console.error(e); } }
  window.seek(0).then(() => { window.__ready = true; });
})();
