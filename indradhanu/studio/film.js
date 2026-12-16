// INDRADHANU explainer v3 (~212 s). Every visual is a real asset: deck numbers, repo footage, live control-room screens.
// Scenes are anchored to the voice (L(n) = start of line n, W(word, after) = when a word is spoken).
// Layout rule: everything centred; sources only as a bottom "Note:" line.
(function () {
  const { S, show, E, ep, lerp, clamp, pop, settle } = M;
  const stage = document.getElementById('stage');
  const L = (i) => VO.lines[i - 1].start, LE = (i) => VO.lines[i - 1].end;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$.%]/g, '');
  const W = (word, after = 0) => { const k0 = word.toLowerCase(); for (const w of WORDS) { if (w.start >= after - 0.01 && norm(w.word).startsWith(k0)) return w.start; } console.error('word not found', word, after); return after; };
  const html = (s) => { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild; };
  const add = (root, s) => { const e = html(s); root.appendChild(e); return e; };
  const q = (r, k) => r.querySelector(`[data-k="${k}"]`), qa = (r, k) => [...r.querySelectorAll(`[data-k="${k}"]`)];
  const IMG = (n) => `assets/img/${n}`;
  const rise = (el, t, t0, d = 0.4) => { const k = ep(t, t0, t0 + d, E.outCubic); el.style.transform = `translateY(${(1 - k) * 110}%)`; return k; };
  const maskWords = (s) => s.split(' ').map((w) => `<span class="mask"><span>${w}</span></span>`).join(' ');
  const appear = (e, t, t0, dy = 40) => S(e, { opacity: clamp((t - t0) * 5), transform: `translateY(${(1 - settle(t, t0)) * dy}px)` });
  const popIn = (e, t, t0, base = '') => S(e, { opacity: clamp((t - t0) * 6), transform: `${base} scale(${t < t0 ? 0.6 : 0.6 + 0.4 * pop(t, t0)})` });
  const bump = (t, a, b) => (t < a || t > b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
  const shake = (t, t0, amp = 14, d = 0.35) => { if (t < t0 || t > t0 + d) return [0, 0]; const k = 1 - (t - t0) / d; return [Math.sin((t - t0) * 95) * amp * k, Math.cos((t - t0) * 83) * amp * 0.6 * k]; };
  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  const cx = (w) => (1920 - w) / 2;

  // ---------- image sequences (pre-extracted frames); seek waits for every frame it changed to decode ----------
  const PEND = [];
  const setSrc = (img, src) => { if (img._s !== src) { img._s = src; img.src = src; PEND.push(img.decode().catch(() => {})); } };
  const SEQ = { vlm_flood: 325, vlm_annot: 325, vlm_raw: 240, drone_overview: 360, drone_follow: 300, drone_pccoe: 300, mapmatch: 450, scenario_phone: 345, scenario_swarm: 240 };
  function seq(name, fit = 'cover') { const img = document.createElement('img'); img.style.cssText = `display:block;width:100%;height:100%;object-fit:${fit}`; return { el: img, at(ct) { const f = clamp(Math.floor(ct * 30), 0, SEQ[name] - 1) + 1; setSrc(img, `assets/seq/${name}/${String(f).padStart(4, '0')}.jpg`); } }; }

  // ---------- scenes ----------
  const scenes = [];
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
    root.style.filter = ko > 0 ? `blur(${6 * ko}px)` : '';
    root.style.opacity = (+root.style.opacity || 1) * (1 - ko);
  }

  // ---------- shared pieces ----------
  const CUR = { on: false, x: 0, y: 0, s: 1 };
  const cursor = (t, a, b, pts, clicks = []) => { if (t < a || t > b) return; let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++; const [ta, xa, ya] = pts[i], [tb, xb, yb] = pts[Math.min(i + 1, pts.length - 1)]; const k = E.inOutCubic(clamp((t - ta) / Math.max(1e-3, tb - ta))); Object.assign(CUR, { on: true, x: lerp(xa, xb, k), y: lerp(ya, yb, k), s: 1 - 0.15 * Math.max(0, ...clicks.map((c) => bump(t, c - 0.06, c + 0.12))) }); };
  const ICON = {
    tower: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M12 10v12M8 22l4-12 4 12M9.5 17h5"/><path d="M8.5 7.5a5 5 0 0 0 0 5M15.5 7.5a5 5 0 0 1 0 5M6 5a8.5 8.5 0 0 0 0 10M18 5a8.5 8.5 0 0 1 0 10"/><circle cx="12" cy="10" r="1.6" fill="${c}"/></svg>`,
    person: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${c}"><circle cx="12" cy="6" r="4"/><path d="M4 23c0-6 3.6-10 8-10s8 4 8 10z"/></svg>`,
    radio: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><rect x="6" y="8" width="12" height="14" rx="2"/><path d="M9 8 15 2M9 13h6M9 17h6"/></svg>`,
    check: (c, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>`,
    lock: (c, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="2.2"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    cam: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.6"/></svg>`,
    drone: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="5" r="2.6"/><circle cx="19" cy="5" r="2.6"/><circle cx="5" cy="19" r="2.6"/><circle cx="19" cy="19" r="2.6"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="${c}"/></svg>`,
    sensor: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M12 13v9M8 22h8"/><circle cx="12" cy="10" r="2.4" fill="${c}"/><path d="M7.5 5.5a6.5 6.5 0 0 0 0 9M16.5 5.5a6.5 6.5 0 0 1 0 9"/></svg>`,
    doc: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M6 2h9l4 4v16H6z"/><path d="M9 11h7M9 15h7M9 19h4"/></svg>`,
    amb: (c) => `<svg viewBox="0 0 32 24" width="100%" height="100%"><rect x="1" y="5" width="20" height="13" rx="2" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M21 9h6l4 5v4H21z" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M11 8v7M7.5 11.5h7" stroke="#e03131" stroke-width="2.6"/><circle cx="8" cy="19" r="2.6" fill="${c}"/><circle cx="25" cy="19" r="2.6" fill="${c}"/></svg>`,
    truck: (c) => `<svg viewBox="0 0 32 24" width="100%" height="100%"><rect x="1" y="6" width="21" height="12" rx="2" fill="#e03131" stroke="${c}" stroke-width="1.6"/><path d="M22 9h5l4 5v4h-9z" fill="#e03131" stroke="${c}" stroke-width="1.6"/><path d="M3 4h17" stroke="${c}" stroke-width="2"/><circle cx="8" cy="19" r="2.6" fill="${c}"/><circle cx="26" cy="19" r="2.6" fill="${c}"/></svg>`,
    pin: (c) => `<svg viewBox="0 0 24 32" width="100%" height="100%"><path d="M12 31s10-11 10-19A10 10 0 0 0 2 12c0 8 10 19 10 19z" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`,
    x: (c) => `<svg viewBox="0 0 24 24" width="100%" height="100%" stroke="${c}" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  };
  const browser = (url, inner, w, hh, x, y, extra = '') => `<div class="card" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;${extra}"><div class="chrome"><i style="background:#ff6b6b"></i><i style="background:#fcc419"></i><i style="background:#51cf66"></i><span class="url">${url}</span></div><div data-k="vp" style="position:absolute;left:0;top:46px;right:0;bottom:0;overflow:hidden">${inner}</div></div>`;
  const RAINBOW = ['#e03131', '#f76707', '#fab005', '#37b24d', '#1c7ed6', '#4263eb', '#7048e8'];
  const arcSVG = (w, hgt, r0, gap, sw) => `<svg viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" style="overflow:visible">${RAINBOW.map((c, i) => { const r = r0 - i * gap; const cx0 = w / 2, cy0 = hgt; return `<path data-k="arc" d="M ${cx0 - r} ${cy0} A ${r} ${r} 0 0 1 ${cx0 + r} ${cy0}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`; }).join('')}</svg>`;
  const note = (root, s, dk = false) => add(root, `<div class="note${dk ? ' dk' : ''}"><span>Note: ${s}</span></div>`);
  const mode = (root, on, extra = '') => add(root, `<div class="mode ${on ? 'on' : 'off'}">${on ? 'CONTROL ROOM' : 'OFFLINE'}${extra ? `<small>${extra}</small>` : ''}</div>`);

  // A highlighter box in "world" (image-native) coordinates; revealed left to right like a marker.
  const hbox = (world, x, y, w, h, o = {}) => add(world, `<div class="hbox ${o.cls || ''}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;transform:rotate(${o.rot || 0}deg);border-width:${o.bw || 4}px"></div>`);
  const drawBox = (b, t, t0, t1 = 99999) => { const k = ep(t, t0, t0 + 0.4, E.outCubic), out = ep(t, t1, t1 + 0.3); b.style.clipPath = `inset(-12px ${(1 - k) * 105}% -12px -12px)`; b.style.opacity = t < t0 ? 0 : 1 - out; };
  const stampAt = (el, t, t0, rot = -6) => { const k = t < t0 ? 0 : pop(t, t0, 2.6, 0.55); S(el, { opacity: clamp((t - t0) * 8), transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${t < t0 ? 2 : lerp(2.1, 1, Math.min(1, k)) + (k > 1 ? (k - 1) * 0.3 : 0)})` }); };

  // Camera over a native-size "world" div: keys = [[tStart, tEnd, cx, cy, viewWidth], ...] (first key: [0, 0, cx, cy, w]).
  function camAt(keys, t) { let c = keys[0].slice(2); for (const k of keys.slice(1)) { const e = ep(t, k[0], k[1], E.inOutCubic); if (e <= 0) break; c = [lerp(c[0], k[2], e), lerp(c[1], k[3], e), Math.exp(lerp(Math.log(c[2]), Math.log(k[4]), e))]; } return c; }
  const applyCam = (world, vw, vh, [x, y, w]) => { const s = vw / w; world.style.transform = `translate(${vw / 2 - x * s}px,${vh / 2 - y * s}px) scale(${s})`; };
  // A screenshot inside a browser frame, with its own world for camera + boxes.
  function shotCard(root, file, W0, H0, w, h, x, y, url = 'distro-ruddy.vercel.app/admin') {
    const card = add(root, browser(url, '', w, h, x, y));
    const world = add(q(card, 'vp'), `<div class="abs" style="left:0;top:0;width:${W0}px;height:${H0}px;transform-origin:0 0"><img src="${IMG(file)}" style="display:block;width:${W0}px;height:${H0}px"></div>`);
    return { card, world, vw: w, vh: h - 46 };
  }
  // A cropped region of a screenshot shown as a floating card (no browser chrome).
  const crop = (root, file, W0, H0, rx, ry, rw, rh, scale, x, y, extra = '') => add(root, `<div class="shot" style="left:${x}px;top:${y}px;width:${rw * scale}px;height:${rh * scale}px;${extra}"><div data-k="w" style="position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;transform-origin:0 0;transform:scale(${scale}) translate(${-rx}px,${-ry}px)"><img src="${IMG(file)}" style="display:block;width:${W0}px;height:${H0}px"></div></div>`);

  // =====================================================================================================
  // ACT 1. THE PROBLEM
  // =====================================================================================================

  // ===== 1. Opening counter over the blurred news collage, then the camera flies the collage =====
  // Collage world is 1920x1280 (deck image6 at 1.25x). Highlight boxes are in that space.
  scene(0, L(5) - 0.15, 1, (root) => {
    root.style.background = '#0d1726';
    const back = add(root, `<img class="abs" src="${IMG('news_collage.png')}" style="left:-200px;top:-200px;width:2320px;height:1480px;object-fit:cover;filter:blur(30px) brightness(.45)">`);
    const world = add(root, `<div class="abs" style="left:0;top:0;width:1920px;height:1280px;transform-origin:0 0;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 70px,#000 1850px,transparent 1920px),linear-gradient(180deg,transparent 0,#000 70px,#000 1210px,transparent 1280px);-webkit-mask-composite:source-in;mask-composite:intersect"><img src="${IMG('news_collage.png')}" style="display:block;width:1920px;height:1280px"></div>`);
    const BX = [
      hbox(world, 497, 108, 360, 58, { rot: 4 }),          // "delay power restoration" (Panshet, Pune)
      hbox(world, 150, 526, 210, 42, { rot: 3.5 }),        // "was disrupted"
      hbox(world, 1615, 576, 392, 38, { rot: -3.5 }),      // "severe disruption of communication networks"
      hbox(world, 1485, 846, 362, 66, { rot: 5 }),         // "of telecom services"
      hbox(world, 951, 367, 530, 60),                      // "Telecom Services Disrupted"
      hbox(world, 987, 419, 168, 52),                      // "Rasuwa"
    ];
    const down = add(world, `<div class="stamp fill" style="left:1600px;top:950px;font-size:64px">DOWN</div>`);
    const dim = add(root, `<div class="abs" style="inset:0;background:rgba(9,17,32,.8)"></div>`);
    const tint = add(root, `<div class="abs" style="inset:0;background:radial-gradient(circle at 50% 50%,rgba(224,49,49,0) 30%,rgba(224,49,49,.55));opacity:0"></div>`);
    // opening overlay
    const op = add(root, `<div class="abs" style="inset:0;color:#fff">
      <div data-k="num" class="abs" style="left:0;width:1920px;top:230px;text-align:center;transform-origin:50% 0">
        <div data-k="v" style="font-size:240px;font-weight:800;letter-spacing:-9px;line-height:1;color:#ff6b6b">0</div>
        <div style="font-size:36px;font-weight:600;margin-top:10px;color:#e6edf7">deaths from the forces of nature · India, 2023</div></div>
      <div data-k="nd" class="abs" style="left:0;width:1920px;top:560px;text-align:center;font-size:108px;font-weight:800;letter-spacing:-2px">
        <span style="position:relative;display:inline-block">${maskWords('NOT THE DISASTER.')}<i data-k="strike" style="position:absolute;left:-2%;top:52%;height:12px;width:104%;background:#ff4d4d;border-radius:6px;transform-origin:0 50%;transform:scaleX(0)"></i></span></div>
      <div data-k="un" class="abs" style="left:50%;top:790px;padding:10px 46px 18px;background:#e03131;border-radius:16px;font-size:104px;font-weight:900;letter-spacing:-2px;white-space:nowrap;box-shadow:0 30px 80px rgba(224,49,49,.45)">HOW UNPREPARED WE ARE.</div></div>`);
    const ntxt = add(root, `<div class="note dk"><span data-k="nt"></span></div>`);
    const towers = add(root, `<div class="card" style="left:${cx(1100)}px;top:690px;width:1100px;height:250px;padding:26px 40px;text-align:center;background:rgba(255,255,255,.96)">
      <div style="font-size:24px;font-weight:800;letter-spacing:3px;color:var(--red)">RASUWA, NEPAL · AUG 2026</div>
      <div style="display:flex;justify-content:center;gap:34px;margin-top:22px">${[...Array(7)].map(() => `<div data-k="tw" style="width:96px;height:120px">${ICON.tower('#1f6fd1')}</div>`).join('')}</div></div>`);
    const words = [...op.querySelectorAll('[data-k="nd"] .mask > span')], tws = qa(towers, 'tw');
    const tL2 = L(2), tL3 = L(3), tL4 = L(4), tTel = W('telecom', tL3), tSev = W('seven', tL4), tVan = W('vanished', tL4);
    const K = [[0, 0, 960, 640, 1920], [tL2 - 0.45, tL2 + 0.6, 355, 330, 1280], [tL3 - 0.15, tL3 + 0.75, 1600, 390, 1340],
      [tTel - 0.6, tTel + 0.1, 1585, 840, 1280], [tL4 - 0.3, tL4 + 0.7, 935, 420, 1440], [tSev - 0.25, tSev + 0.7, 1120, 760, 1100], [tVan - 0.1, tVan + 1.0, 1110, 760, 860]];
    const NOTES = [[0, 'NCRB ADSI 2023, via Down To Earth'], [tL2 - 0.2, 'TNN, 10 Jul 2026 · Panshet and Tamhini, near Pune'], [tL3, 'PIB, Ministry of Communications, 23 Jul 2026 · Times of India, 2 Aug 2026'], [tL4, 'Ratopati, 26 Aug 2026 · Rasuwa and Nuwakot, Nepal']];
    return (t) => {
      applyCam(world, 1920, 1080, camAt(K, t));
      world.style.filter = `blur(${14 * (1 - ep(t, tL2 - 0.5, tL2 + 0.2))}px)`;
      dim.style.opacity = 1 - ep(t, tL2 - 0.5, tL2 + 0.2);
      // counter: 0 -> 6,444 in ~1 s
      const tn = W('not', 0);
      q(op, 'v').textContent = fmt(6444 * ep(t, 0.25, 1.35, E.outCubic));
      S(q(op, 'num'), { transform: `translateY(${-130 * ep(t, tn - 0.15, tn + 0.35)}px) scale(${1 - 0.36 * ep(t, tn - 0.15, tn + 0.35)})` });
      words.forEach((w, i) => rise(w, t, tn - 0.05 + i * 0.1, 0.35));
      q(op, 'strike').style.transform = `scaleX(${ep(t, W('disaster', tn) + 0.15, W('disaster', tn) + 0.45, E.outCubic)})`;
      const tu = W('unprepared', tn) - 0.05, un = q(op, 'un');
      S(un, { opacity: clamp((t - tu) * 8), transform: `translateX(-50%) scale(${t < tu ? 1.8 : lerp(1.8, 1, Math.min(1, pop(t, tu, 2.6, 0.6)))})` });
      const [sx, sy] = shake(t, tu + 0.08, 16);
      S(op, { transform: `translate(${sx}px,${sy}px)`, opacity: 1 - ep(t, tL2 - 0.55, tL2 - 0.15) });
      // notes change per article
      let ni = 0; NOTES.forEach((n, i) => { if (t >= n[0]) ni = i; });
      q(ntxt, 'nt').textContent = 'Note: ' + NOTES[ni][1];
      S(ntxt, { opacity: Math.min(clamp((t - NOTES[ni][0]) * 4), 1 - ep(t, L(5) - 0.6, L(5) - 0.3)) });
      // highlights
      const ta = [W('dam', tL2), W('coming', tL2), W('headline', tL3), tTel - 0.05, W('nepal', tL4 - 0.1) + 0.35, W('flood', tL4)];
      BX.forEach((b, i) => drawBox(b, t, ta[i], i < 2 ? tL3 - 0.1 : i < 4 ? tL4 - 0.2 : tSev - 0.2));
      stampAt(down, t, W('down', tTel)); down.style.opacity = Math.min(+down.style.opacity, 1 - ep(t, tL4 - 0.2, tL4 + 0.1));
      // seven towers go red one by one, then the photo turns red on "vanished"
      appear(towers, t, tSev - 0.1, 60); towers.style.opacity = Math.min(+towers.style.opacity, 1 - ep(t, tVan + 0.1, tVan + 0.4));
      tws.forEach((e, i) => { const a = tSev + 0.12 + i * 0.12, off = t > a; e.innerHTML = ICON.tower(off ? '#e03131' : '#1f6fd1'); e.style.transform = `scale(${off ? 1 - 0.12 * clamp((t - a) * 5) : 1}) translateY(${off ? 10 * clamp((t - a) * 5) : 0}px)`; e.style.opacity = off ? 0.8 : 1; });
      tint.style.opacity = ep(t, tVan - 0.05, tVan + 0.35) * 0.9;
      world.style.filter += ` saturate(${1 - 0.7 * ep(t, tVan, tVan + 0.6)})`;
      back.style.opacity = 1;
    };
  }, { cls: '', tin: 0.01, kind: 'fade', tout: 0.3 });

  // ===== 2. It happens everywhere: Chennai 30 %, Himachal 66 %, red and boxed =====
  scene(L(5) - 0.25, L(6) - 0.1, 2, (root) => {
    add(root, `<div class="kick" style="top:70px;color:var(--red)">WHEN CLIMATE EXTREMES HIT, THE NETWORK GOES FIRST</div>`);
    const P = [['Chennai', 'Cyclone · Dec 2023', 30, 'of 42,747 cell towers down', 'chennai'], ['Chamba, Himachal', 'Monsoon · Aug 2025', 66, 'of 1,761 telecom sites down', 'himachal']];
    const panels = P.map(([city, ev, pct, what], j) => {
      let cells = ''; for (let i = 0; i < 50; i++) cells += `<div data-k="tw" style="position:absolute;left:${(i % 10) * 62}px;top:${Math.floor(i / 10) * 52}px;width:44px;height:44px">${ICON.tower('#1f6fd1')}</div>`;
      return add(root, `<div class="card" style="left:${150 + j * 840}px;top:150px;width:780px;height:790px;padding:40px 46px;border:7px solid var(--red);box-shadow:0 30px 90px rgba(224,49,49,.28);text-align:center">
        <div style="font-size:46px;font-weight:800">${city}</div><div class="mut" style="font-size:24px;margin-top:4px">${ev}</div>
        <div data-k="pv" style="font-size:180px;font-weight:900;letter-spacing:-7px;color:var(--red);line-height:1;margin-top:18px">0%</div>
        <div style="font-size:28px;font-weight:600;margin-top:6px">${what}</div>
        <div style="position:relative;width:602px;height:252px;margin:34px auto 0">${cells}</div></div>`);
    });
    note(root, 'TN Chief Secretary, via Business Standard (Dec 2023) · HP govt data, via The Statesman (Aug 2025)');
    const order = [...Array(50).keys()].map((i) => [Math.sin(i * 91.7) * 1e4 % 1, i]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
    return (t) => {
      let sx = 0, sy = 0;
      panels.forEach((p, j) => {
        const a = W(P[j][4], L(5)) - 0.12, pct = P[j][2], end = j ? LE(5) - 0.1 : W('towers', L(5)) + 0.2;
        const k = t < a ? 0 : pop(t, a, 2.4, 0.6);
        S(p, { opacity: clamp((t - a) * 7), transform: `scale(${t < a ? 1.3 : lerp(1.3, 1, Math.min(1, k)) + Math.max(0, k - 1) * 0.2})` });
        const [x, y] = shake(t, a + 0.1, 12); sx += x; sy += y;
        const kk = ep(t, a + 0.15, end, E.outCubic), nOff = Math.round(pct * kk);
        q(p, 'pv').textContent = `${nOff}%`;
        const tws = qa(p, 'tw'), nCells = Math.round(50 * pct / 100 * kk);
        order.forEach((i, r) => { const off = r < nCells; tws[i].innerHTML = ICON.tower(off ? '#e03131' : '#1f6fd1'); tws[i].style.opacity = off ? 0.95 : 0.45; });
      });
      root.style.transform = `translate(${sx}px,${sy}px)`;
    };
  }, { kind: 'wipe', tin: 0.4 });

  // ===== 3. WAN, MAN, LAN go down; and radio, not everybody has one =====
  scene(L(6) - 0.2, L(7) - 0.1, 3, (root) => {
    const LY = [['WAN', 'Internet backbone'], ['MAN', 'City network'], ['LAN', 'Local Wi-Fi & CCTV']];
    const row = add(root, `<div class="abs" style="left:0;width:1920px;top:250px;display:flex;justify-content:center;gap:44px;transform-origin:50% 0;top:200px">${LY.map(([a, b]) => `<div data-k="ly" class="card" style="position:relative;width:500px;height:420px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:50px">
      <div style="font-size:150px;font-weight:900;letter-spacing:-3px;line-height:1;color:var(--navy)">${a}</div><div class="mut" style="font-size:26px;margin-top:10px">${b}</div>
      <div data-k="st" class="stamp fill" style="left:50%;top:78%;font-size:56px">DOWN</div></div>`).join('')}</div>`);
    let ppl = ''; for (let i = 0; i < 24; i++) ppl += `<div data-k="pp" style="position:relative;width:64px;height:80px"><div data-k="pi" style="width:64px;height:64px">${ICON.person('#1f6fd1')}</div><div data-k="rd" style="position:absolute;right:-12px;top:22px;width:34px;height:40px;opacity:0">${ICON.radio('#0b7285')}</div></div>`;
    const crowd = add(root, `<div class="abs" style="left:${cx(1100)}px;top:520px;width:1100px;display:flex;flex-wrap:wrap;justify-content:center;gap:24px 30px">${ppl}</div>`);
    const lys = qa(row, 'ly'), pps = qa(crowd, 'pp');
    const HAS = new Set([4, 15, 21]);
    return (t) => {
      const tl = W('land', L(6)), ts = [L(6) + 0.08, (L(6) + tl) / 2 + 0.1, tl], tr = W('radio', L(6)), tn = W('not', tr);
      lys.forEach((l, i) => { appear(l, t, L(6) - 0.15 + i * 0.07, 40); const st = q(l, 'st'); stampAt(st, t, ts[i], -8); S(l, { background: t > ts[i] ? '#fff5f5' : '#fff', borderColor: t > ts[i] ? '#ffa8a8' : '' }); });
      S(row, { transform: `translateY(${-150 * ep(t, tr - 0.35, tr + 0.2)}px) scale(${1 - 0.25 * ep(t, tr - 0.35, tr + 0.2)})` });
      pps.forEach((p, i) => { appear(p, t, tr - 0.15 + (i % 12) * 0.02 + Math.floor(i / 12) * 0.05, 30); const has = HAS.has(i), k = ep(t, tn - 0.05, tn + 0.3);
        q(p, 'pi').innerHTML = ICON.person(has ? '#1f6fd1' : `rgba(138,152,176,${1 - 0.55 * k})`); q(p, 'rd').style.opacity = has ? k : 0; S(p, { transform: has ? `scale(${1 + 0.18 * k})` : '' }); });
    };
  }, { kind: 'fade', tin: 0.3 });

  // ===== 4. The control room goes blind; rescues in progress lose contact =====
  scene(L(7) - 0.2, L(8) - 0.1, 4, (root) => {
    const FEEDS = ['cr_live.png', 'drone_rooftop_overview.jpg', 'mm_pccoe_satellite.png', 'cr_wall.png', 'drone_pccoe_overview.jpg', 'ui_feed.png'];
    const wall = add(root, `<div class="abs" style="left:${cx(1360)}px;top:110px;width:1360px;height:600px;border-radius:24px;background:#0b1220;padding:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;box-shadow:0 30px 80px rgba(19,41,75,.32);transform-origin:50% 0">
      ${FEEDS.map((f) => `<div data-k="mon" style="position:relative;border-radius:10px;overflow:hidden;background:#000"><img src="${IMG(f)}" style="width:100%;height:100%;object-fit:cover"><div data-k="nz" style="position:absolute;inset:0;opacity:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.2) 0 2px,rgba(0,0,0,.45) 2px 4px)"></div><div data-k="bk" style="position:absolute;inset:0;background:#05080f;opacity:0;display:flex;align-items:center;justify-content:center;color:#ff6b6b;font:800 22px Inter;letter-spacing:2px">NO SIGNAL</div></div>`).join('')}</div>`);
    const blind = add(root, `<div class="stamp fill" style="left:960px;top:410px;font-size:120px;padding:10px 50px">BLIND</div>`);
    const U = [['Rescue Boat R-3', 'Person stranded · Akurdi'], ['Ambulance A-3', 'Fire · Yerwada'], ['Ambulance 04 (Alandi)', 'Fire · Chikhli-MIDC']];
    const cards = add(root, `<div class="abs" style="left:0;width:1920px;top:690px;display:flex;justify-content:center;gap:34px">${U.map(([a, b]) => `<div data-k="u" class="card" style="position:relative;width:500px;padding:28px 32px;border-left:8px solid var(--green)"><div style="font-size:30px;font-weight:800">${a}</div><div class="mut" style="font-size:21px;margin-top:4px">${b}</div><div style="margin-top:18px"><span data-k="s" class="pill p-green" style="font-size:22px">● RESCUE IN PROGRESS</span></div></div>`).join('')}</div>`);
    note(root, 'unit names from the live control room (simulated run)');
    const mons = qa(wall, 'mon'), us = qa(cards, 'u');
    return (t) => {
      const tb = W('blind', L(7)), tp = W('people', tb), tn = W('no', tp);
      appear(wall, t, L(7) - 0.15, 40);
      mons.forEach((m, i) => { const a = tb - 0.45 + i * 0.08; q(m, 'nz').style.opacity = clamp((t - a) * 6) * (t < a + 0.3 ? 1 : 0); q(m, 'bk').style.opacity = clamp((t - a - 0.22) * 5); });
      stampAt(blind, t, tb, -5); blind.style.opacity = Math.min(+blind.style.opacity, 1 - ep(t, tp - 0.4, tp - 0.1));
      S(wall, { transform: `translateY(${(1 - settle(t, L(7) - 0.15)) * 40 - 50 * ep(t, tp - 0.5, tp)}px) scale(${1 - 0.18 * ep(t, tp - 0.5, tp)})` });
      let sx = 0, sy = 0;
      us.forEach((u, i) => { appear(u, t, tp - 0.25 + i * 0.1, 60); const a = tn + i * 0.18, lost = t > a, s = q(u, 's');
        s.textContent = lost ? '✕ CONTACT LOST' : '● RESCUE IN PROGRESS'; s.className = 'pill ' + (lost ? 'p-red' : 'p-green'); u.style.borderLeftColor = lost ? 'var(--red)' : 'var(--green)'; u.style.background = lost ? '#fff5f5' : '#fff';
        const [x, y] = shake(t, a, 7, 0.3); sx += x; sy += y; S(s, { transform: `scale(${1 + 0.25 * bump(t, a, a + 0.3)})` }); });
      root.style.transform = `translate(${sx}px,${sy}px)`;
    };
  }, { kind: 'wipe' });

  // ===== 5. Rescue needs eyes, location, contact (real photos of each) =====
  scene(L(8) - 0.2, L(9) - 0.35, 5, (root) => {
    const hd = add(root, `<div class="head" style="top:84px">In the first hours, rescue needs</div>`);
    const sq = seq('vlm_annot');
    const C = [['EYES', 'drones and cameras', 'eyes'], ['LOCATION', 'map match, no GPS', 'location'], ['CONTACT', 'mesh messages', 'contact']];
    const cards = C.map(([a, b], i) => add(root, `<div class="card" style="left:${130 + i * 570}px;top:220px;width:520px;height:720px">
      <div data-k="m" style="position:relative;height:540px;overflow:hidden;background:#0b1220"></div>
      <div style="padding:24px 30px;text-align:center"><div style="font-size:48px;font-weight:900;letter-spacing:2px;color:var(--blue)">${a}</div><div class="mut" style="font-size:22px;margin-top:2px">${b}</div></div></div>`));
    q(cards[0], 'm').appendChild(sq.el);
    q(cards[1], 'm').innerHTML = `<img src="${IMG('mm_localized.png')}" style="width:100%;height:100%;object-fit:cover"><div data-k="pin" style="position:absolute;left:236px;top:200px;width:52px;height:70px">${ICON.pin('#e03131')}</div>`;
    q(cards[2], 'm').innerHTML = `<img src="${IMG('bitchat_phone_photo.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:50% 40%">`;
    return (t) => {
      sq.at(t - L(8) + 1);
      appear(hd, t, L(8) + 0.1, 30);
      // whisper dropped "Location." from the transcript; onset measured from the VO waveform (44.94s)
      const ta = [W('eyes', L(8) + 2), L(8) + 4.28, W('contact', L(8) + 2)];
      cards.forEach((c, i) => { popIn(c, t, ta[i] - 0.2); });
      const pin = q(cards[1], 'pin'), kp = ep(t, ta[1] - 0.05, ta[1] + 0.35, E.outCubic);
      S(pin, { transform: `translateY(${(1 - kp) * -260}px) scale(${1 + 0.25 * bump(t, ta[1] + 0.3, ta[1] + 0.55)})`, opacity: kp > 0 ? 1 : 0 });
    };
  }, { kind: 'wipe' });

  // =====================================================================================================
  // ACT 2. OFFLINE
  // =====================================================================================================

  // ===== 6. Meet Indradhanu: the rainbow draws =====
  scene(L(9) - 0.35, L(10) - 0.1, 6, (root) => {
    root.style.background = '#ffffff';
    const arc = add(root, `<div class="abs" style="left:560px;top:40px">${arcSVG(800, 400, 380, 26, 18)}</div>`);
    const wm = add(root, `<div class="abs" style="left:0;width:1920px;top:460px;text-align:center;font-size:150px;font-weight:800;letter-spacing:-3px;color:var(--blue)">${[...'INDRADHANU'].map((c) => `<span class="mask" style="padding:0"><span>${c}</span></span>`).join('')}</div>`);
    const sub = add(root, `<div class="abs" style="left:0;width:1920px;top:655px;text-align:center;font-size:38px;font-weight:600">${maskWords('Offline-first search, rescue and coordination')}</div>`);
    const F = [['OFFLINE FIRST', 'offline'], ['MESH + LoRa', 'rescue'], ['AGENTIC AI', 'agents'], ['ZERO NETWORK', 'zero']];
    const fs = add(root, `<div class="abs" style="left:0;width:1920px;top:790px;display:flex;justify-content:center;gap:22px">${F.map(([a], i) => `<div data-k="f" class="card" style="position:relative;padding:22px 34px;${i === 3 ? 'background:var(--navy);color:#fff;border-color:var(--navy)' : ''}"><div style="font-size:26px;font-weight:800;letter-spacing:1px;${i === 3 ? '' : 'color:var(--blue2)'}">${a}</div></div>`).join('')}</div>`);
    const arcs = qa(arc, 'arc'), ls = [...wm.querySelectorAll('.mask > span')], sw = [...sub.querySelectorAll('.mask > span')], fe = qa(fs, 'f');
    return (t) => {
      const t0 = W('meet', L(9) - 0.3);
      arcs.forEach((a, i) => a.setAttribute('stroke-dashoffset', 1 - ep(t, t0 - 0.2 + i * 0.07, t0 + 0.9 + i * 0.07, E.outCubic)));
      ls.forEach((e, i) => rise(e, t, t0 + 0.1 + i * 0.04, 0.35));
      sw.forEach((e, i) => rise(e, t, W('offline', t0) - 0.1 + i * 0.12, 0.35));
      fe.forEach((e, i) => popIn(e, t, W(F[i][1], t0) - 0.1));
      const out = ep(t, L(10) - 0.35, L(10) + 0.05, E.inCubic);
      root.style.transform = `scale(${1 + 1.6 * out})`; root.style.transformOrigin = '960px 500px';
    };
  }, { cls: '', cx: 960, cy: 540 });

  // ===== 7. Scenario 1 (animated short): someone taps SOS =====
  scene(L(10) - 0.1, L(11) - 0.1, 7, (root) => {
    const sq = seq('scenario_phone'); const box = add(root, `<div class="abs" style="inset:0;transform-origin:50% 45%"></div>`); box.appendChild(sq.el);
    add(root, `<div class="mode off" style="top:40px;font-size:22px;padding:10px 26px">SCENARIO 1<small>someone has a phone</small></div>`);
    const caps = [['Tap SOS · message + location', 'sos'], ['Bluetooth · phone to phone', 'hops'], ['Encrypted · no SIM · no internet', 'encrypted']].map(([s]) => add(root, `<div class="cap">${s}</div>`));
    return (t) => {
      const tS = W('sos', L(10));      // clip second 1.1 (the SOS tap) lands on "SOS"
      const ct = t < tS ? (t - L(10)) / (tS - L(10)) * 1.1 : 1.1 + (t - tS);
      sq.at(clamp(ct, 0, 11.45));
      box.style.transform = `scale(${lerp(1.0, 1.05, ep(t, L(10), L(11)))})`;
      const ta = [tS, W('hops', tS), W('encrypted', tS)];
      caps.forEach((c, i) => { const a = ta[i] - 0.15, b = (ta[i + 1] ?? L(11)) - 0.1; S(c, { opacity: clamp((t - a) * 6) * (1 - clamp((t - b) * 6)), transform: `translateX(-50%) translateY(${(1 - settle(t, a)) * 30}px)` }); });
    };
  }, { cls: '', tin: 0.5 });

  // ===== 8. The real app: messages, locations, photos, voice notes =====
  scene(L(11) - 0.2, W('lora', L(11)) - 0.3, 8, (root) => {
    mode(root, false, 'BITCHAT MESH · REAL APP');
    const PH = ['bitchat_mesh_chat.png', 'bitchat_carfire.jpg', 'bitchat_globe.png'];
    const phones = PH.map((f, i) => add(root, `<div class="phone" style="left:${cx(3 * 300 + 2 * 90) + i * 390}px;top:120px;width:300px;height:640px"><img src="${IMG(f)}" style="object-position:50% 0"></div>`));
    const CH = [['Messages', 'messages'], ['Locations', 'locations'], ['Photos', 'photos'], ['Voice notes', 'voice']];
    const chips = add(root, `<div class="abs" style="left:0;width:1920px;top:830px;display:flex;justify-content:center;gap:20px">${CH.map(([a]) => `<span data-k="c" class="pill p-teal" style="font-size:30px;padding:14px 30px">${ICON.check('#0b7285', 26)} ${a}</span>`).join('')}</div>`);
    const cs = qa(chips, 'c');
    return (t) => {
      phones.forEach((p, i) => appear(p, t, L(11) - 0.1 + i * 0.1, 90));
      cs.forEach((c, i) => popIn(c, t, W(CH[i][1], L(11) - 0.5) - 0.1));
      root.style.transform = `scale(${lerp(1.0, 1.04, ep(t, L(11), L(11) + 4))})`;
    };
  }, { kind: 'wipe' });

  // ===== 9. LoRa: ten metres to ten kilometres (small ring, then a huge one) =====
  scene(W('lora', L(11)) - 0.5, L(12) - 0.1, 9, (root) => {
    mode(root, false, 'LoRa HARDWARE');
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080"><defs><radialGradient id="lg2"><stop offset="0" stop-color="#0ea5b7" stop-opacity=".28"/><stop offset="1" stop-color="#0ea5b7" stop-opacity="0"/></radialGradient></defs>
      <circle data-k="big" cx="960" cy="470" r="0" fill="url(#lg2)" stroke="#0ea5b7" stroke-width="4" stroke-dasharray="14 12"/>
      <circle data-k="sm" cx="960" cy="470" r="0" fill="rgba(31,111,209,.12)" stroke="#1f6fd1" stroke-width="3"/>
      ${[...Array(10)].map((_, i) => `<circle data-k="ph" cx="${960 + 520 * Math.cos(i * 0.63)}" cy="${470 + 330 * Math.sin(i * 0.63)}" r="10" fill="#1f6fd1" opacity="0"/>`).join('')}
      <circle cx="960" cy="470" r="20" fill="#e03131"/></svg>`);
    const lbl = add(root, `<div class="abs" style="left:0;width:1920px;top:770px;text-align:center"><div data-k="v" style="font-size:150px;font-weight:900;letter-spacing:-5px;color:var(--navy);line-height:1">10 m</div><div data-k="s" class="mut" style="font-size:30px;margin-top:8px">Bluetooth hop</div></div>`);
    note(root, 'LoRa 433 MHz, SX1278 Ra-02 field node. Deck figures: 2–5 km in cities, 15 km+ in open terrain');
    return (t) => {
      const t10 = W('10', L(11)), tk = W('kilometers', t10);
      q(svg, 'sm').setAttribute('r', 70 * ep(t, t10 - 0.2, t10 + 0.3, E.outCubic));
      const kb = ep(t, tk - 0.35, tk + 0.6, E.outExpo);
      q(svg, 'big').setAttribute('r', 70 + 1000 * kb);
      qa(svg, 'ph').forEach((c) => c.setAttribute('opacity', clamp((kb - 0.35) * 3)));
      const steps = ['10 m', '100 m', '1 km', '10 km'], si = kb < 0.15 ? 0 : kb < 0.35 ? 1 : kb < 0.6 ? 2 : 3;
      q(lbl, 'v').textContent = steps[si]; q(lbl, 'v').style.color = si === 3 ? 'var(--teal)' : 'var(--navy)';
      q(lbl, 's').textContent = si === 3 ? 'LoRa radio · no towers' : 'Bluetooth hop';
      appear(lbl, t, t10 - 0.2, 30);
      S(q(lbl, 'v'), { transform: `scale(${1 + 0.12 * bump(t, tk + 0.4, tk + 0.8)})` });
    };
  }, { kind: 'fade', tin: 0.3 });

  // ===== 10. One person or twenty? The nearest free unit goes first (real simulator map) =====
  scene(L(12) - 0.2, L(13) - 0.1, 10, (root) => {
    const s = 1000 / 683, ox = cx(930 * s), oy = 50, P = (x, y) => [ox + x * s, oy + y * s];
    add(root, `<div class="shot" style="left:${ox}px;top:${oy}px;width:${930 * s}px;height:1000px"><img src="${IMG('slide14_supply_drop_sim.png')}" style="width:100%;height:100%"></div>`);
    add(root, `<div class="mode on" style="background:#4b5d7a">SIMULATED RUN<small>PUNE / PCMC DRONE + RESPONSE SIMULATOR</small></div>`);
    const pin = P(430, 300), dB = P(78, 446), aB = P(80, 140);
    const UNITS = [[P(78, 446), 'free'], [P(80, 140), 'free'], [P(548, 422), 'busy'], [P(566, 155), 'busy'], [P(250, 98), 'busy'], [P(65, 398), 'free']];
    const svg = add(root, `<svg class="abs" style="left:0;top:0;overflow:visible" width="1920" height="1080">
      <circle data-k="ring" cx="${pin[0]}" cy="${pin[1]}" r="0" fill="rgba(224,49,49,.08)" stroke="#e03131" stroke-width="3" stroke-dasharray="10 8"/>
      ${UNITS.map(([p, st]) => `<circle data-k="u" data-st="${st}" cx="${p[0]}" cy="${p[1]}" r="34" fill="none" stroke-width="5" opacity="0"/>`).join('')}
      <path data-k="dl" d="M ${dB[0]} ${dB[1]} Q ${(dB[0] + pin[0]) / 2} ${dB[1] - 260} ${pin[0]} ${pin[1]}" fill="none" stroke="#0ea5b7" stroke-width="5" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>
      <path data-k="al" d="M ${aB[0]} ${aB[1]} L ${aB[0] + 170} ${aB[1] + 60} L ${pin[0] - 120} ${pin[1] - 40} L ${pin[0]} ${pin[1]}" fill="none" stroke="#1f6fd1" stroke-width="7" stroke-linejoin="round" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/></svg>`);
    const sos = add(root, `<div class="abs" style="left:${pin[0] - 30}px;top:${pin[1] - 80}px;width:60px;height:80px">${ICON.pin('#e03131')}</div>`);
    const bub = add(root, `<div class="card" style="left:${pin[0] - 230}px;top:${pin[1] - 310}px;width:460px;padding:18px 22px;text-align:center"><div data-k="n" style="font-size:44px;font-weight:900;color:var(--red)">1 person?</div><div data-k="pp" style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:8px;height:64px;overflow:hidden">${[...Array(20)].map((_, i) => `<div data-k="p" style="width:26px;height:28px;${i ? 'opacity:0' : ''}">${ICON.person('#13294b')}</div>`).join('')}</div></div>`);
    const dr = add(root, `<div class="abs" style="left:0;top:0;width:70px;height:70px">${ICON.drone('#0b7285')}</div>`);
    const am = add(root, `<div class="abs" style="left:0;top:0;width:90px;height:68px">${ICON.amb('#1a56b0')}</div>`);
    const ch = add(root, `<div class="abs" style="left:0;width:1920px;top:960px;display:flex;justify-content:center;gap:18px"><span data-k="c" class="pill p-teal" style="font-size:26px;padding:12px 26px">Drone · eyes first</span><span data-k="c" class="pill p-blue" style="font-size:26px;padding:12px 26px">Ambulance · on the way</span></div>`);
    return (t) => {
      const t0 = L(12), t1 = W('one', t0), t20 = W('20', t1), tN = W('nearest', t0), tD = W('drone', tN), tA = W('ambulance', tD), tB = W('both', tA);
      S(sos, { transform: `translateY(${(1 - ep(t, t0, t0 + 0.35, E.outCubic)) * -300}px)`, opacity: t > t0 ? 1 : 0 });
      appear(bub, t, t1 - 0.25, 30); bub.style.opacity = Math.min(+bub.style.opacity, 1 - ep(t, tN + 0.2, tN + 0.5));
      q(bub, 'n').textContent = t > t20 - 0.1 ? '20 people?' : '1 person?';
      qa(bub, 'p').forEach((p, i) => { if (i) p.style.opacity = clamp((t - t20 + 0.1 - i * 0.025) * 8); });
      q(svg, 'ring').setAttribute('r', 700 * ep(t, tN - 0.1, tN + 1.1, E.outCubic)); q(svg, 'ring').setAttribute('opacity', 1 - 0.7 * ep(t, tN + 0.9, tN + 1.5));
      qa(svg, 'u').forEach((c, i) => { const a = tN + 0.15 + i * 0.1, fr = c.dataset.st === 'free'; c.setAttribute('opacity', clamp((t - a) * 5)); c.setAttribute('stroke', fr ? '#16a34a' : '#adb5bd'); c.setAttribute('r', 34 + 6 * bump(t, a, a + 0.3)); });
      const kd = ep(t, tD - 0.1, tD + 0.7, E.inOutCubic), dl = q(svg, 'dl'); dl.setAttribute('stroke-dashoffset', 1 - kd);
      const pd = dl.getPointAtLength(dl.getTotalLength() * kd); S(dr, { transform: `translate(${pd.x - 35}px,${pd.y - 35}px)`, opacity: t > tD - 0.1 ? 1 : 0 });
      const ka = ep(t, tA - 0.1, tB + 0.9, E.inOutCubic), al = q(svg, 'al'); al.setAttribute('stroke-dashoffset', 1 - ka);
      const pa = al.getPointAtLength(al.getTotalLength() * ka); S(am, { transform: `translate(${pa.x - 45}px,${pa.y - 34}px)`, opacity: t > tA - 0.1 ? 1 : 0 });
      qa(ch, 'c').forEach((c, i) => popIn(c, t, (i ? tA : tD) + 0.1));
    };
  }, { kind: 'wipe' });

  // ===== 11. Drone first: the vision model briefs the ambulance. Ambulance first: the drone brings medical =====
  scene(L(13) - 0.2, L(14) - 0.1, 11, (root) => {
    const tAm = W('if', L(13) + 3);
    const sq = seq('vlm_flood');
    const mon = add(root, `<div class="abs" style="left:${cx(1500)}px;top:90px;width:1500px;height:844px;border-radius:22px;background:#0b1220;padding:12px;box-shadow:0 30px 80px rgba(19,41,75,.32)"><div data-k="vw" style="position:relative;width:1476px;height:820px;overflow:hidden;border-radius:12px"><div data-k="w" class="abs" style="left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div></div></div>`);
    const vw = q(mon, 'w'); vw.appendChild(sq.el);
    const scn = hbox(vw, 772, 902, 1550, 170);
    const brief = add(root, `<div class="card" style="left:${cx(760)}px;top:925px;width:760px;padding:18px 26px;display:flex;align-items:center;gap:18px;border-left:8px solid var(--blue)"><div style="width:76px;height:56px">${ICON.amb('#1a56b0')}</div><div><div style="font-size:26px;font-weight:800">Brief sent to the ambulance</div><div class="mut" style="font-size:19px">scene description from the drone's vision model, over the mesh</div></div></div>`);
    const sim = shotCard(root, 'drone_rooftop_incident.jpg', 1920, 1080, 1600, 946, cx(1600), 70, 'Drone swarm simulator · Rooftop flood rescue (simulation)');
    const B1 = hbox(sim.world, 488, 570, 200, 22, { cls: 'grn' }), B2 = hbox(sim.world, 470, 256, 180, 22, { cls: 'grn' });
    note(root, 'real VLM run on flood footage (laptop GPU) · drone simulator screenshot');
    const K = [[0, 0, 960, 540, 1920], [tAm + 0.2, tAm + 1.0, 540, 420, 900]];
    return (t) => {
      sq.at(t - L(13) + 2.5);
      appear(mon, t, L(13) - 0.1, 40);
      applyCam(vw, 1476, 820, camAt([[0, 0, 960, 540, 1920], [W('vision', L(13)) - 0.1, W('vision', L(13)) + 0.7, 860, 760, 1500]], t));
      drawBox(scn, t, W('vision', L(13)) + 0.2);
      appear(brief, t, W('briefs', L(13)) - 0.1, 50);
      const out = ep(t, tAm - 0.35, tAm);
      mon.style.opacity = Math.min(+mon.style.opacity || 1, 1 - out); brief.style.opacity = Math.min(+brief.style.opacity, 1 - out);
      S(sim.card, { opacity: ep(t, tAm - 0.3, tAm), transform: `scale(${lerp(0.92, 1, settle(t, tAm - 0.3))})` });
      applyCam(sim.world, sim.vw, sim.vh, camAt(K, t));
      drawBox(B1, t, W('ambulance', tAm) + 0.2); drawBox(B2, t, W('medical', tAm) - 0.1);
    };
  }, { kind: 'wipe' });

  // ===== 12. The model is light: 2.3 GB, -45 % GPU time =====
  scene(L(14) - 0.2, L(15) - 0.1, 12, (root) => {
    mode(root, false, 'EDGE AI');
    const A = add(root, `<div class="card" style="left:${cx(1500)}px;top:190px;width:720px;height:600px;padding:44px;text-align:center"><div class="mut" style="font-size:28px;font-weight:700">Model weights</div><div data-k="v" style="font-size:190px;font-weight:900;letter-spacing:-7px;color:var(--teal);line-height:1.1;margin-top:30px">7.0</div><div style="font-size:44px;font-weight:800">gigabytes</div><div class="mut" style="font-size:24px;margin-top:22px">4-bit NF4 · fits a 6 GB edge GPU</div></div>`);
    const B = add(root, `<div class="card" style="left:${cx(1500) + 780}px;top:190px;width:720px;height:600px;padding:44px;text-align:center"><div class="mut" style="font-size:28px;font-weight:700">GPU time per camera-hour</div><div data-k="v" style="font-size:190px;font-weight:900;letter-spacing:-7px;color:var(--blue);line-height:1.1;margin-top:30px">0%</div><div style="font-size:44px;font-weight:800">less</div><div class="mut" style="font-size:24px;margin-top:22px">0.50 → 0.28 GPU-hours · frame gating, token pruning, INT8 KV cache</div></div>`);
    note(root, 'argus-vlm-optimization benchmark · Tesla T4 · Qwen2.5-VL-3B · 100 frames');
    return (t) => {
      const t2 = W('2', L(14)), t45 = W('45', t2);
      appear(A, t, L(14) - 0.1, 50); appear(B, t, L(14) + 0.1, 50);
      q(A, 'v').textContent = lerp(7, 2.3, ep(t, t2 - 0.3, t2 + 0.6, E.outCubic)).toFixed(1);
      q(B, 'v').textContent = `−${Math.round(45 * ep(t, t45 - 0.3, t45 + 0.6, E.outCubic))}%`;
    };
  }, { kind: 'wipe' });

  // ===== 13. Scenario 2 (animated short): nobody has a phone =====
  scene(L(15) - 0.1, L(16) - 0.1, 13, (root) => {
    const sq = seq('scenario_swarm'); const box = add(root, `<div class="abs" style="inset:0"></div>`); box.appendChild(sq.el);
    add(root, `<div class="mode off" style="top:40px;font-size:22px;padding:10px 26px">SCENARIO 2<small>nobody has a phone</small></div>`);
    const caps = [['The swarm searches on its own', 'searches'], ['Finds the people', 'finds'], ['Calls for help', 'calls']].map(([s]) => add(root, `<div class="cap">${s}</div>`));
    return (t) => {
      sq.at(t - L(15) + 0.1); box.style.transform = `scale(${lerp(1.0, 1.06, ep(t, L(15), L(16)))})`;
      const ta = [W('searches', L(15)), W('finds', L(15)), W('calls', L(15))];
      caps.forEach((c, i) => { const a = ta[i] - 0.15, b = (ta[i + 1] ?? L(16)) - 0.1; S(c, { opacity: clamp((t - a) * 6) * (1 - clamp((t - b) * 6)), transform: `translateX(-50%) translateY(${(1 - settle(t, a)) * 30}px)` }); });
    };
  }, { cls: '', tin: 0.5 });

  // ===== 14. Offline map matching: photo -> satellite tile, 93 % exact =====
  scene(L(16) - 0.2, L(17) - 0.1, 14, (root) => {
    mode(root, false, 'MAP MATCHING');
    const gps = add(root, `<div class="abs" style="left:0;width:1920px;top:100px;text-align:center"><span class="pill p-red" style="font-size:30px;padding:12px 28px">✕ GPS jammed or denied</span></div>`);
    const qy = add(root, `<div class="card" style="left:330px;top:250px;width:420px;height:460px;padding:20px;text-align:center"><div style="height:360px;display:flex;align-items:center;justify-content:center;overflow:hidden"><img data-k="i" src="${IMG('mm_query_patch.png')}" style="width:340px;height:340px"></div><div style="font-size:24px;font-weight:800;margin-top:14px">Drone photo</div></div>`);
    const arr = add(root, `<div class="abs" style="left:790px;top:440px;font-size:70px;font-weight:900;color:var(--blue)">→</div>`);
    const loc = add(root, `<div class="card" style="left:930px;top:200px;width:660px;height:700px;padding:20px;text-align:center"><img src="${IMG('mm_localized.png')}" style="width:620px;height:576px;object-fit:cover;border-radius:10px"><div style="font-size:24px;font-weight:800;margin-top:16px">Found on the offline satellite tile</div></div>`);
    const big = add(root, `<div class="abs" style="left:0;width:1920px;top:930px;text-align:center;font-size:30px;font-weight:700"><b data-k="v" style="font-size:80px;font-weight:900;color:var(--blue);margin-right:16px">0%</b>on the exact tile</div>`);
    note(root, '56 of 60 test photos on the exact tile · SIFT + RANSAC on preloaded tiles · map_matching repo');
    return (t) => {
      const t0 = L(16), tp = W('photos', t0), tm = W('satellite', t0), t93 = W('93', t0);
      popIn(gps, t, W('gps', t0) - 0.2);
      appear(qy, t, tp - 0.3, 60); S(q(qy, 'i'), { transform: `rotate(${lerp(-30, 0, ep(t, tp, tm + 0.4, E.outCubic))}deg) scale(${lerp(0.8, 1, ep(t, tp, tm + 0.4))})` });
      S(arr, { opacity: clamp((t - tm + 0.3) * 5), transform: `translateX(${(1 - ep(t, tm - 0.3, tm + 0.1)) * -30}px)` });
      appear(loc, t, tm - 0.1, 60);
      appear(big, t, t93 - 0.3, 30); q(big, 'v').textContent = `${Math.round(93 * ep(t, t93 - 0.3, t93 + 0.5, E.outCubic))}%`;
    };
  }, { kind: 'wipe' });

  // ===== 15. It all runs on a laptop: military field computer, tethered balloon =====
  scene(L(17) - 0.2, L(18) - 0.3, 15, (root) => {
    mode(root, false, 'EDGE STACK');
    const sq = seq('vlm_annot');
    const C = [['Laptop', 'RTX 4050 · 6 GB, runs it today', 'laptop'], ['Military field computer', 'rugged edge hardware', 'military'], ['Tethered balloon', 'lifts the LoRa modules only · extends range', 'balloon']];
    const cards = C.map(([a, b], i) => add(root, `<div class="card" style="left:${120 + i * 575}px;top:150px;width:530px;height:740px"><div data-k="m" style="position:relative;height:560px;overflow:hidden;background:#e9eef5"></div><div style="padding:24px 28px;text-align:center"><div style="font-size:34px;font-weight:800">${a}</div><div class="mut" style="font-size:21px;margin-top:4px">${b}</div></div></div>`));
    q(cards[0], 'm').innerHTML = `<div class="abs" style="left:45px;top:120px;width:440px;height:280px;border-radius:14px 14px 4px 4px;background:#1b2330;padding:12px"><div data-k="scr" style="width:100%;height:100%;overflow:hidden;border-radius:6px;background:#000"></div></div><div class="abs" style="left:15px;top:400px;width:500px;height:26px;border-radius:0 0 18px 18px;background:#c3ccd8"></div>`;
    q(cards[0], 'scr').appendChild(sq.el);
    q(cards[1], 'm').innerHTML = `<img src="${IMG('ext_military.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:60% 50%">`;
    q(cards[2], 'm').innerHTML = `<img src="${IMG('ext_balloon.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:50% 20%"><svg class="abs" style="left:0;top:0" width="530" height="560">${[0, 1, 2].map((i) => `<circle data-k="rg" cx="250" cy="110" r="40" fill="none" stroke="#0ea5b7" stroke-width="4"/>`).join('')}</svg>`;
    note(root, 'photos: U.S. Army (public domain) · Desert Star Helikite by Worldview999, CC BY-SA 3.0 · both via Wikimedia Commons');
    return (t) => {
      sq.at(t - L(17) + 1);
      const ta = C.map((c) => W(c[2], L(17)));
      cards.forEach((c, i) => popIn(c, t, ta[i] - 0.25));
      qa(cards[2], 'rg').forEach((r, i) => { const ph = ((t - ta[2]) * 0.8 + i / 3) % 1; r.setAttribute('r', 40 + 200 * Math.max(0, ph)); r.setAttribute('opacity', t > ta[2] ? (1 - ph) * 0.9 : 0); });
    };
  }, { kind: 'wipe' });

  // =====================================================================================================
  // ACT 3. The control room (runs offline too)
  // =====================================================================================================

  // ===== 16. The control room works offline too: a fly-over of the real screens, dive into the live map =====
  scene(L(18) - 0.3, L(19) - 0.15, 16, (root) => {
    root.style.background = '#eef2f8';
    const tg = add(root, `<div class="card" style="left:${cx(1000)}px;top:330px;width:1000px;padding:56px 60px;text-align:center">
      <div style="font-size:72px;font-weight:900;letter-spacing:-1px">Control room</div>
      <div style="display:flex;justify-content:center;gap:28px;margin-top:36px">
        <span data-k="off" class="pill" style="font-size:40px;padding:16px 38px;background:#0ea5b7;color:#fff;font-weight:900;letter-spacing:3px">${ICON.check('#fff', 34)} OFFLINE</span>
        <span data-k="on" class="pill" style="font-size:40px;padding:16px 38px;background:var(--blue);color:#fff;font-weight:900;letter-spacing:3px">${ICON.check('#fff', 34)} ONLINE</span></div>
      <div data-k="sub" class="mut" style="font-size:26px;margin-top:26px">same agents, same map, with or without internet</div></div>`);    const FILES = ['ui_wall.png', 'ui_feed.png', 'ui_incident.png', 'ui_analytics.png', 'ui_livemap.png', 'ui_surge.png', 'ui_forecast.png', 'ui_how.png', 'ui_agentlog.png'];
    const TW = 800, TH = 405, G = 40;
    const plane = add(root, `<div class="abs" style="left:${960 - TW - G - TW / 2}px;top:${540 - TH - G - TH / 2}px;width:${3 * TW + 2 * G}px;height:${3 * TH + 2 * G}px;transform-origin:${TW + G + TW / 2}px ${TH + G + TH / 2}px">
      ${FILES.map((f, i) => `<div data-k="tile" style="position:absolute;left:${(i % 3) * (TW + G)}px;top:${Math.floor(i / 3) * (TH + G)}px;width:${TW}px;height:${TH}px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 20px 50px rgba(19,41,75,.25)"><div data-k="in" style="position:absolute;left:0;top:0;width:1917px;height:970px;transform-origin:0 0;transform:scale(${TW / 1917})"><img src="${IMG(f)}" style="display:block;width:1917px;height:970px;object-fit:cover;object-position:0 0"></div></div>`).join('')}</div>`);
    const live = qa(plane, 'in')[4];
    const BX = [hbox(live, 937, 177, 180, 34), hbox(live, 776, 177, 140, 34)];
    const md = add(root, `<div class="mode on">CONTROL ROOM<small>OFFLINE OR ONLINE · SIMULATED RUN</small></div>`);
    note(root, 'the live control room, distro-ruddy.vercel.app, Pune (simulated run)');
    const tiles = qa(plane, 'tile');
    return (t) => {
      const tC = W('control', L(18) - 0.3), tOff = W('offline', tC), tToo = W('too', tOff), tP = W('with', tToo) - 0.35, tF = W('one', tP) - 0.25;
      appear(tg, t, tC - 0.2, 40);
      popIn(q(tg, 'off'), t, tOff - 0.1); popIn(q(tg, 'on'), t, tToo - 0.05); q(tg, 'sub').style.opacity = clamp((t - tToo - 0.1) * 5);
      tg.style.opacity = Math.min(+tg.style.opacity, 1 - ep(t, tP - 0.15, tP + 0.15));
      // fly-over: tilted plane drifting, then flattens and the live map tile fills the frame
      const a = lerp(54, 0, ep(t, tF, tF + 0.9, E.inOutCubic)), b = lerp(-14, 0, ep(t, tF, tF + 0.9, E.inOutCubic));
      const s0 = lerp(0.5, 0.62, ep(t, tP, tF)), s = lerp(s0, 2.1, ep(t, tF, tF + 0.9, E.inOutCubic)) * lerp(1, 1.06, ep(t, tF + 0.9, L(19)));
      const dy = lerp(260, -60, ep(t, tP, tF, E.linear)) * (1 - ep(t, tF, tF + 0.9));
      S(plane, { opacity: ep(t, tP - 0.1, tP + 0.3), transform: `translateY(${dy}px) perspective(1800px) rotateX(${a}deg) rotateZ(${b}deg) scale(${s})` });
      tiles.forEach((tl, i) => { if (i !== 4) tl.style.opacity = 1 - ep(t, tF + 0.3, tF + 0.8); });
      drawBox(BX[0], t, W('unit', tF) - 0.05); drawBox(BX[1], t, W('report', tF) - 0.05);
      md.style.opacity = ep(t, tF, tF + 0.3);
    };
  }, { cls: '', kind: 'fade', tin: 0.3 });

  // ===== 17. A report comes in; the orchestrator plans; agents run in parallel (the real LangGraph graph) =====
  scene(L(19) - 0.2, L(20) - 0.1, 17, (root) => {
    mode(root, true, 'AGENT GRAPH');
    const hd = add(root, `<div class="abs" style="left:0;width:1920px;top:92px;text-align:center"><span class="pill p-red" style="font-size:24px;margin-right:14px">S5</span><span style="font-size:44px;font-weight:800;vertical-align:middle">Fire — Kasarwadi</span></div>`);
    const rep = crop(root, 'ui_incident.png', 1917, 971, 906, 581, 909, 114, 1.3, cx(909 * 1.3), 170);
    const C = [128, 418, 708, 998, 1288, 1578], Y1 = 440, Y2 = 780;
    const N = [
      ['guard', 'Guardrails', 'guard_in', C[0], Y1], ['triage', 'Triage', 'triage', C[1], Y1], ['cmd', 'Command', 'command', C[2], Y1], ['fan', 'Fan-out', 'fanout', C[3], Y1],
      ['s1', 'Sense · cameras', 'sense', C[4], Y1 - 105], ['s2', 'Sense · sensors', 'sense', C[4], Y1], ['s3', 'Sense · reports', 'sense', C[4], Y1 + 105],
      ['air', 'Aerial · drones', 'aerial', C[3], Y1 + 175], ['assess', 'Assess', 'assess', C[5], Y1],
      ['dom', 'Plan per domain', 'domain', C[5], Y2], ['opt', 'Solve · CP-SAT', 'optimise', C[4], Y2], ['val', 'Validate', 'validate', C[3], Y2],
      ['gate', 'Policy gate', 'policy_gate', C[2], Y2], ['hum', 'Officer approval', 'human_approval', C[1], Y2], ['disp', 'Dispatch · observe', 'dispatch', C[0], Y2],
    ];
    const pos = Object.fromEntries(N.map(([k, , , x, y]) => [k, [x + 107, y + 42]]));
    const EDG = [['guard', 'triage'], ['triage', 'cmd'], ['cmd', 'fan'], ['fan', 's1'], ['fan', 's2'], ['fan', 's3'], ['fan', 'air'], ['s1', 'assess'], ['s2', 'assess'], ['s3', 'assess'], ['assess', 'dom'], ['dom', 'opt'], ['opt', 'val'], ['val', 'gate'], ['gate', 'hum'], ['hum', 'disp']];
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080">${EDG.map(([a, b]) => { const [x1, y1] = pos[a], [x2, y2] = pos[b]; const d = y1 === y2 ? `M ${x1} ${y1} L ${x2} ${y2}` : x1 === x2 ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`; return `<path data-k="e" data-b="${b}" d="${d}" fill="none" stroke="#c9d4e3" stroke-width="4"/><circle data-k="pk" data-b="${b}" r="8" fill="#1f6fd1" opacity="0"/>`; }).join('')}</svg>`);
    const nodes = N.map(([k, a, b, x, y]) => add(root, `<div class="node" data-n="${k}" style="left:${x}px;top:${y}px"><b>${a}</b><i>${b}</i></div>`));
    note(root, 'the agent graph of the control room (DisruptionOps module), on LangGraph: backend/app/agents/graph.py');
    return (t) => {
      const tR = L(19), tF = W('fire', tR), tO = W('orchestrator', tF) - 0.1, tPar = W('parallel', tO) - 0.35;
      appear(rep, t, tR - 0.05, 50); popIn(hd, t, tF - 0.15);
      const T = { guard: tO, triage: tO + 0.16, cmd: tO + 0.32, fan: tO + 0.5, s1: tPar, s2: tPar, s3: tPar, air: tPar, assess: tPar + 0.35 };
      ['dom', 'opt', 'val', 'gate', 'hum', 'disp'].forEach((k, i) => { T[k] = tPar + 0.5 + i * 0.12; });
      nodes.forEach((n) => { const k = n.dataset.n; appear(n, t, tO - 0.4, 20); n.classList.toggle('on', t >= T[k]); S(n, { transform: `scale(${1 + 0.1 * bump(t, T[k], T[k] + 0.25)})` }); });
      qa(svg, 'e').forEach((e, i) => { const b = e.dataset.b, on = t >= T[b]; e.setAttribute('stroke', on ? '#1f6fd1' : '#c9d4e3'); const pk = qa(svg, 'pk')[i], k = ep(t, T[b] - 0.18, T[b], E.inOutCubic), L0 = e.getTotalLength(), p = e.getPointAtLength(L0 * k); pk.setAttribute('cx', p.x); pk.setAttribute('cy', p.y); pk.setAttribute('opacity', k > 0 && k < 1 ? 1 : 0); });
      S(svg, { opacity: clamp((t - tO + 0.4) * 4) });
    };
  }, { kind: 'wipe' });

  // ===== 18. Is it real? Evidence sweep within 600 m on the real zone map =====
  scene(L(20) - 0.2, L(21) - 0.1, 18, (root) => {
    mode(root, true, 'EVIDENCE SWEEP');
    const SC = 1.25, ox = cx(1030 * SC), oy = 110;
    const map = crop(root, 'ui_zone.png', 1912, 968, 365, 212, 1030, 600, SC, ox, oy);
    const P0 = [ox + (884 - 365) * SC, oy + (565 - 212) * SC];
    const IT = [['camera', 'Edge camera · VLM brief', -38, 215, 'cam', '#1f6fd1'], ['drone', 'Drone swarm', 205, 235, 'drone', '#0b7285'], ['sensor', 'LoRa sensor', 128, 205, 'sensor', '#7048e8'], ['report', 'Citizen report + photo', 20, 235, 'doc', '#f76707']];
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080"><circle data-k="ring" cx="${P0[0]}" cy="${P0[1]}" r="0" fill="rgba(31,111,209,.10)" stroke="#1f6fd1" stroke-width="4" stroke-dasharray="12 10"/>${IT.map(([, , a, r]) => { const x = P0[0] + r * Math.cos(a * Math.PI / 180), y = P0[1] + r * Math.sin(a * Math.PI / 180); return `<line data-k="ln" x1="${P0[0]}" y1="${P0[1]}" x2="${x}" y2="${y}" stroke="#13294b" stroke-width="3" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>`; }).join('')}</svg>`);
    const icons = IT.map(([, lab, a, r, ic, c]) => { const x = P0[0] + r * Math.cos(a * Math.PI / 180), y = P0[1] + r * Math.sin(a * Math.PI / 180); return add(root, `<div class="abs" style="left:${x - 40}px;top:${y - 40}px;width:80px;text-align:center"><div style="width:80px;height:80px;border-radius:50%;background:#fff;border:4px solid ${c};padding:16px;box-shadow:0 10px 26px rgba(19,41,75,.25)">${ICON[ic](c)}</div><div style="position:absolute;left:50%;top:88px;transform:translateX(-50%);white-space:nowrap" class="pill p-gray"><b style="color:${c}">${lab}</b></div></div>`); });
    const rl = add(root, `<div class="abs" style="left:${P0[0] - 140}px;top:${P0[1] - 318}px;width:280px;text-align:center"><span class="pill p-blue" style="font-size:24px">600 m · last 3 h</span></div>`);
    const proof = crop(root, 'ui_incident.png', 1917, 971, 877, 748, 968, 130, 0.92, cx(968 * 0.92), 880);
    note(root, 'evidence sweep: backend/app/incidents/evidence.py · zone map and incident panel from the live control room');
    return (t) => {
      const t0 = L(20), tw = ['camera', 'drone', 'sensor', 'report'].map((w) => W(w, t0 + 0.5)), tm = W('600', t0);
      appear(map, t, t0 - 0.1, 30);
      const r = 290 * ep(t, W('sweeps', t0) - 0.1, W('sweeps', t0) + 0.9, E.outCubic) + 6 * Math.sin(t * 6);
      q(svg, 'ring').setAttribute('r', Math.max(0, r));
      qa(svg, 'ln').forEach((l, i) => l.setAttribute('stroke-dashoffset', 1 - ep(t, tw[i] - 0.1, tw[i] + 0.25)));
      icons.forEach((e, i) => popIn(e, t, tw[i] - 0.1));
      popIn(rl, t, tm - 0.1);
      appear(proof, t, tm + 0.2, 40);
    };
  }, { kind: 'wipe' });

  // ===== 19. Repeat callers count once, duplicates merge; still unsure -> verify first, belief moves =====
  scene(L(21) - 0.2, L(22) - 0.1, 19, (root) => {
    mode(root, true, 'TRUST + VERIFICATION');
    const kpi = crop(root, 'ui_reports.png', 1908, 966, 362, 171, 1481, 222, 1.0, cx(1481), 110);
    const kb = hbox(q(kpi, 'w'), 1291, 282, 356, 226);
    const CH = [['Same caller · call 1', 'p-gray'], ['Same caller · call 2', 'p-gray'], ['Same caller · call 3', 'p-gray'], ['Camera V-PUN-STR3', 'p-blue'], ['Sensor V-PUN-STR3', 'p-violet']];
    const xs = [340, 650, 960, 1270, 1580];   // chip centres
    const chips = CH.map(([s, c], i) => add(root, `<div class="abs" style="left:${xs[i] - 150}px;top:440px;width:300px;text-align:center"><span class="pill ${c}" style="font-size:22px;padding:12px 20px">${s}</span></div>`));
    const wit = add(root, `<div class="abs" style="left:${xs[1] - 150}px;top:520px;width:300px;text-align:center"><span class="pill p-amber" style="font-size:22px;padding:12px 20px">1 witness · 3 calls</span></div>`);
    const inc = add(root, `<div class="card" style="left:${cx(760)}px;top:580px;width:760px;padding:22px 30px;text-align:center;border-top:8px solid var(--amber)"><div style="font-size:32px;font-weight:800">Structural damage — Kasarwadi</div><div class="mut" style="font-size:21px;margin-top:4px">one incident · every report merged into it</div></div>`);
    // phase 2: belief vs the dispatch floor
    const aud = crop(root, 'ui_audit.png', 1917, 967, 450, 333, 1300, 56, 1.15, cx(1300 * 1.15), 150);
    const mt = add(root, `<div class="card" style="left:${cx(1300)}px;top:330px;width:1300px;height:470px;padding:44px 60px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-size:34px;font-weight:800">Belief this incident is real</div><div data-k="v" style="font-size:64px;font-weight:900">100%</div></div>
      <div style="position:relative;height:56px;margin-top:40px;border-radius:28px;background:#edf1f7"><i data-k="f" style="position:absolute;left:0;top:0;bottom:0;border-radius:28px;background:var(--green)"></i>
        <div style="position:absolute;left:55%;top:-22px;bottom:-14px;width:5px;background:var(--navy);border-radius:3px"></div>
        <div style="position:absolute;left:55%;top:84px;transform:translateX(-50%);white-space:nowrap;font-size:20px;font-weight:800">dispatch floor 55%</div></div>
      <div style="display:flex;justify-content:center;gap:22px;margin-top:110px"><span data-k="vf" class="pill p-red" style="font-size:26px;padding:12px 26px">Verify first</span><span data-k="d" class="pill p-teal" style="font-size:26px;padding:12px 26px">${'<span style="display:inline-block;width:28px;height:28px">' + ICON.drone('#0b7285') + '</span>'} Drone looks</span><span data-k="c" class="pill p-blue" style="font-size:26px;padding:12px 26px">Nearest crew</span><span data-k="ok" class="pill p-green" style="font-size:26px;padding:12px 26px">${ICON.check('#2b8a3e', 22)} Dispatch</span></div></div>`);
    note(root, 'belief fusion: backend/app/incidents/fusion.py (floor 55%, 30% for life-safety) · counts from the live Reports screen');
    return (t) => {
      const t0 = L(21), tOnce = W('once', t0), tMerge = W('merge', tOnce), tU = W('still', tMerge), tD = W('drone', tU), tC = W('crew', tD), tL = W('look', tC);
      const out1 = ep(t, tU - 0.35, tU - 0.05);
      appear(kpi, t, t0 - 0.1, 30); kpi.style.opacity = Math.min(+kpi.style.opacity, 1 - out1);
      drawBox(kb, t, tMerge - 0.05);
      chips.forEach((c, i) => { appear(c, t, W('repeat', t0 - 1.2) - 0.1 + i * 0.08, 30); let x = 0, y = 0;
        if (i < 3) { const k = ep(t, tOnce - 0.2, tOnce + 0.2); x = (xs[1] - xs[i]) * k; } const k2 = ep(t, tMerge - 0.15, tMerge + 0.35, E.inOutCubic); x = lerp(x, 960 - xs[i], k2); y = 190 * k2;
        S(c, { transform: `translate(${x}px,${y}px) scale(${1 - 0.5 * k2})`, opacity: Math.min(+c.style.opacity, 1 - k2, i > 0 && i < 3 ? 1 - ep(t, tOnce, tOnce + 0.15) : 1) }); });
      S(wit, { opacity: clamp((t - tOnce - 0.1) * 6) * (1 - ep(t, tMerge - 0.1, tMerge + 0.2)), transform: `translateY(-80px) scale(${pop(t, tOnce + 0.1)})` });
      appear(inc, t, tMerge + 0.2, 40); inc.style.opacity = Math.min(+inc.style.opacity, 1 - out1);
      // belief
      S(aud, { opacity: ep(t, tU - 0.1, tU + 0.2), transform: `translateY(${(1 - settle(t, tU - 0.1)) * -30}px)` });
      S(mt, { opacity: ep(t, tU - 0.15, tU + 0.15), transform: `translateY(${(1 - settle(t, tU - 0.15)) * 50}px)` });
      const v = t < tU ? 100 : t < tL ? lerp(100, 35, ep(t, tU, tU + 0.6, E.outCubic)) : lerp(35, 82, ep(t, tL - 0.1, tL + 0.5, E.outCubic));
      q(mt, 'v').textContent = `${Math.round(v)}%`; q(mt, 'v').style.color = v < 55 ? 'var(--red)' : 'var(--green)';
      q(mt, 'f').style.width = `${v}%`; q(mt, 'f').style.background = v < 55 ? 'var(--red)' : 'var(--green)';
      popIn(q(mt, 'vf'), t, tU + 0.45); popIn(q(mt, 'd'), t, tD - 0.05); popIn(q(mt, 'c'), t, tC - 0.05); popIn(q(mt, 'ok'), t, tL + 0.35);
    };
  }, { kind: 'wipe' });

  // ===== 20. The solver assigns who is near and free (real Allocate band + Who is on what) =====
  scene(L(22) - 0.2, L(23) - 0.1, 20, (root) => {
    mode(root, true, 'ALLOCATION');
    const al = crop(root, 'ui_how2.png', 1408, 828, 70, 694, 1222, 134, 1.2, cx(1222 * 1.2), 100);
    const b1 = hbox(q(al, 'w'), 531, 781, 292, 86);
    const tb = crop(root, 'ui_whoison.png', 1912, 908, 371, 170, 1479, 738, 0.84, cx(1479 * 0.84), 300);
    const b2 = hbox(q(tb, 'w'), 922, 222, 352, 108), b3 = hbox(q(tb, 'w'), 1100, 560, 1462, 64);
    const F = [['Travel time', 'travel'], ['Capability', 'capability'], ['Priority', 'priority']];
    const pl = add(root, `<div class="abs" style="left:0;width:1920px;top:950px;display:flex;justify-content:center;gap:22px">${F.map(([a]) => `<span data-k="p" class="pill p-blue" style="font-size:28px;padding:12px 30px">${a}</span>`).join('')}</div>`);
    return (t) => {
      const t0 = L(22);
      appear(al, t, t0 - 0.1, 30); appear(tb, t, t0 + 0.1, 50);
      drawBox(b1, t, W('solver', t0)); drawBox(b3, t, W('assigns', t0) + 0.1); drawBox(b2, t, W('free', t0) - 0.05);
      qa(pl, 'p').forEach((p, i) => popIn(p, t, W(F[i][1], t0) - 0.1));
    };
  }, { kind: 'wipe' });

  // ===== 21-22. Safest feasible route, then a block mid-route and a redraw (illustrated street map) =====
  scene(L(23) - 0.2, L(25) - 0.1, 21, (root) => {
    mode(root, true, 'ROUTING');
    const ST = [300, 640], IN = [1660, 560];
    const R1 = [[300, 640], [300, 600], [1660, 600], [1660, 560]];
    const R2 = [[300, 640], [300, 860], [1420, 860], [1420, 600], [1660, 600], [1660, 560]];
    const R3 = [[300, 640], [300, 300], [1660, 300], [1660, 560]];
    const NEW = [[760, 300], [880, 300], [880, 600], [1660, 600], [1660, 560]];
    const AHEAD = [[760, 300], [1660, 300], [1660, 560]];
    const pd = (p) => 'M ' + p.map((a) => a.join(' ')).join(' L ');
    const street = (p) => `<path d="${pd(p)}" fill="none" stroke="#c8d3e2" stroke-width="40" stroke-linejoin="round" stroke-linecap="round"/><path d="${pd(p)}" fill="none" stroke="#fff" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/>`;
    let blocks = ''; for (let gx = 0; gx < 13; gx++) for (let gy = 0; gy < 7; gy++) { const x = 170 + gx * 125, y = 190 + gy * 120; blocks += `<rect x="${x}" y="${y}" width="96" height="88" rx="10" fill="#e3e9f2"/>`; }
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080">
      <rect x="150" y="170" width="1640" height="830" rx="30" fill="#f2f5fa" stroke="#dbe3ee" stroke-width="2"/>${blocks}
      <path d="M 1100 170 C 1150 380, 930 620, 1000 1000" fill="none" stroke="#a5d8ff" stroke-width="96" stroke-linecap="round"/>
      ${street([[300, 300], [1660, 300]])}${street([[300, 600], [1660, 600]])}${street([[300, 860], [1660, 860]])}
      ${street([[300, 300], [300, 860]])}${street([[620, 300], [620, 600]])}${street([[880, 300], [880, 860]])}${street([[1420, 300], [1420, 860]])}${street([[1660, 300], [1660, 860]])}
      <ellipse data-k="fl" cx="720" cy="600" rx="110" ry="52" fill="rgba(28,126,214,.45)" stroke="#1c7ed6" stroke-width="3" opacity="0"/>
      <path data-k="pr" d="M 660 860 L 860 860" stroke="#f76707" stroke-width="16" stroke-dasharray="18 12" stroke-linecap="round" opacity="0"/>
      <g data-k="bar" opacity="0" transform="translate(450 600) rotate(90) translate(-620 -450)"><rect x="590" y="436" width="60" height="28" rx="5" fill="#fff" stroke="#e03131" stroke-width="3"/><path d="M 598 462 L 612 438 M 614 462 L 628 438 M 630 462 L 644 438" stroke="#e03131" stroke-width="5"/></g>
      <path data-k="r1" d="${pd(R1)}" fill="none" stroke="#8a98b0" stroke-width="12" stroke-linejoin="round" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>
      <path data-k="r2" d="${pd(R2)}" fill="none" stroke="#8a98b0" stroke-width="12" stroke-linejoin="round" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>
      <path data-k="r3" d="${pd(R3)}" fill="none" stroke="#8a98b0" stroke-width="12" stroke-linejoin="round" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>
      <path data-k="ah" d="${pd(AHEAD)}" fill="none" stroke="#e03131" stroke-width="12" stroke-linejoin="round" stroke-dasharray="20 14" opacity="0"/>
      <path data-k="nw" d="${pd(NEW)}" fill="none" stroke="#16a34a" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 1" pathLength="1" stroke-dashoffset="1"/>
      <g data-k="bx" opacity="0"><circle cx="1080" cy="300" r="46" fill="#fff" stroke="#e03131" stroke-width="6"/><path d="M 1060 280 L 1100 320 M 1100 280 L 1060 320" stroke="#e03131" stroke-width="9" stroke-linecap="round"/></g>
      <circle cx="${ST[0]}" cy="${ST[1]}" r="26" fill="#13294b"/><circle cx="${IN[0]}" cy="${IN[1]}" r="26" fill="#e03131"/></svg>`);
    const lab = (x, y, s, c = 'p-gray', k = '') => add(root, `<div data-k="${k}" class="abs" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%)"><span class="pill ${c}" style="font-size:20px;box-shadow:0 8px 20px rgba(19,41,75,.15)">${s}</span></div>`);
    const lST = lab(300, 700, 'Fire station', 'p-blue'), lIN = lab(1660, 500, 'Incident', 'p-red');
    const lBar = lab(450, 535, 'Closed by crew', 'p-red'), lFl = lab(720, 670, 'Flooded · water depth read from a citizen photo', 'p-blue'), lPr = lab(760, 812, 'Likely blocked by arrival · p 0.72 at +30 min', 'p-amber');
    const lR3 = lab(980, 250, 'Safest feasible route', 'p-green');
    const IN_CH = [['Crew closures', 'closed'], ['Incident reports', 'flooded'], ['Citizen photos', 'flooded'], ['Rain + forecast', 'likely'], ['River stage', 'likely'], ['Vehicle limits', 'water']];
    const ins = add(root, `<div class="abs" style="left:0;width:1920px;top:100px;display:flex;justify-content:center;gap:14px">${IN_CH.map(([a]) => `<span data-k="i" class="pill p-blue" style="font-size:21px">${a}</span>`).join('')}</div>`);
    const veh = add(root, `<div class="abs" style="left:0;width:1920px;top:950px;display:flex;justify-content:center;gap:16px">${['Ambulance · 0.3 m water', 'Fire tender · 0.6 m', 'Rescue team on foot · 0.5 m'].map((a) => `<span data-k="v" class="pill p-teal" style="font-size:21px">${a}</span>`).join('')}</div>`);
    const toast = add(root, `<div class="card" style="left:${cx(640)}px;top:88px;width:640px;padding:16px 24px;display:flex;align-items:center;gap:16px;border-left:8px solid var(--red)"><div style="width:44px;height:44px">${ICON.person('#e03131')}</div><div><div style="font-size:26px;font-weight:800">Field crew: bridge down</div><div class="mut" style="font-size:18px">report, geolocated on the unit's road ahead</div></div></div>`);
    const same = add(root, `<div class="abs" style="left:0;width:1920px;top:950px;display:flex;justify-content:center;gap:16px">${['Same unit', 'Same incident', 'New road'].map((a, i) => `<span data-k="s" class="pill ${i === 2 ? 'p-green' : 'p-blue'}" style="font-size:22px">${a}</span>`).join('')}<span data-k="s" class="pill p-gray mono" style="font-size:19px">assignment.rerouted</span></div>`);
    const unit = add(root, `<div class="abs" style="left:0;top:0;width:84px;height:62px">${ICON.truck('#13294b')}</div>`);
    note(root, 'illustration of the routing rules in backend/app/solver/routing.py, agents/replan.py, nav/live.py and nav/profiles.py');
    const r3 = q(svg, 'r3'), nw = q(svg, 'nw');
    return (t) => {
      const t0 = L(23), tC = W('closed', t0), tF = W('flooded', tC), tLk = W('likely', tF), tWa = W('water', tLk);
      const t24 = L(24), tCr = W('crew', t24), tBr = W('bridge', tCr), tRd = W('redrawn', tBr), tSm = W('same', tRd);
      ['r1', 'r2', 'r3'].forEach((k, i) => q(svg, k).setAttribute('stroke-dashoffset', 1 - ep(t, t0 + i * 0.15, t0 + 0.7 + i * 0.15)));
      const r1 = q(svg, 'r1'), r2 = q(svg, 'r2');
      r1.setAttribute('stroke', t > tC + 0.2 ? '#e03131' : '#8a98b0'); r1.setAttribute('opacity', t > tC + 0.2 ? 1 - 0.75 * ep(t, tF + 0.5, tF + 0.9) : 1);
      r2.setAttribute('stroke', t > tLk + 0.3 ? '#f76707' : '#8a98b0'); r2.setAttribute('opacity', t > tLk + 0.3 ? 1 - 0.75 * ep(t, W('arrives', tLk), W('arrives', tLk) + 0.4) : 1);
      const ok = t > tWa; r3.setAttribute('stroke', ok ? '#16a34a' : '#8a98b0'); r3.setAttribute('stroke-width', ok ? 16 : 12);
      q(svg, 'bar').setAttribute('opacity', clamp((t - tC) * 5)); q(svg, 'fl').setAttribute('opacity', clamp((t - tF) * 5)); q(svg, 'pr').setAttribute('opacity', clamp((t - tLk) * 5));
      popIn(lST, t, t0, 'translate(-50%,-50%)'); popIn(lIN, t, t0 + 0.2, 'translate(-50%,-50%)');
      popIn(lBar, t, tC, 'translate(-50%,-50%)'); popIn(lFl, t, tF + 0.1, 'translate(-50%,-50%)'); popIn(lPr, t, tLk + 0.2, 'translate(-50%,-50%)'); popIn(lR3, t, tWa + 0.2, 'translate(-50%,-50%)');
      [lBar, lFl, lPr].forEach((e) => { e.style.opacity = Math.min(+e.style.opacity, 1 - ep(t, t24 - 0.3, t24)); });
      const insT = [tC, tF, tF + 0.15, tLk, tLk + 0.15, tWa];
      qa(ins, 'i').forEach((p, i) => popIn(p, t, insT[i] - 0.05));
      ins.style.opacity = 1 - ep(t, tCr - 0.4, tCr - 0.1);
      qa(veh, 'v').forEach((p, i) => popIn(p, t, tWa + i * 0.12));
      veh.style.opacity = 1 - ep(t, t24 - 0.3, t24);
      const dim = 1 - 0.7 * ep(t, t24 - 0.3, t24);
      ['fl', 'pr', 'bar', 'r1', 'r2'].forEach((k) => { const e = q(svg, k); e.setAttribute('opacity', +e.getAttribute('opacity') * dim); });
      // phase 2: the unit drives R3, a crew reports the bridge down, the road ahead is redrawn
      appear(toast, t, tCr - 0.1, -30); toast.style.opacity = Math.min(+toast.style.opacity, 1 - ep(t, tSm + 0.2, tSm + 0.5));
      q(svg, 'bx').setAttribute('opacity', clamp((t - tBr) * 5));
      const ahead = q(svg, 'ah'); ahead.setAttribute('opacity', clamp((t - W('down', tBr)) * 4) * (1 - 0.6 * ep(t, tRd + 0.4, tRd + 0.9)));
      r3.setAttribute('opacity', t > W('down', tBr) ? 0.25 : 1);
      lR3.style.opacity = Math.min(+lR3.style.opacity, 1 - ep(t, tBr, tBr + 0.3));
      nw.setAttribute('stroke-dashoffset', 1 - ep(t, tRd - 0.1, tRd + 0.6, E.outCubic));
      qa(same, 's').forEach((p, i) => popIn(p, t, tSm - 0.1 + i * 0.15));
      // unit position
      let P;
      if (t < tRd + 0.3) { const k = ep(t, t24 - 0.1, tBr - 0.1, E.inOutSine) * 0.41; P = r3.getPointAtLength(r3.getTotalLength() * k); }
      else { const k = ep(t, tRd + 0.3, L(25) - 0.3, E.inOutSine); P = nw.getPointAtLength(nw.getTotalLength() * k); }
      S(unit, { transform: `translate(${P.x - 42}px,${P.y - 31}px)`, opacity: clamp((t - t24 + 0.3) * 4) });
    };
  }, { kind: 'wipe' });

  // ===== 23. Two agencies on one job get flagged; no model produces a number; an officer approves =====
  scene(L(25) - 0.2, L(26) - 0.1, 23, (root) => {
    mode(root, true, 'COORDINATION');
    const sc = shotCard(root, 'ui_livemap.png', 1917, 970, 1600, 860, cx(1600), 110);
    const bW = hbox(sc.world, 1614, 346, 480, 218, { cls: 'red', bw: 5 }), b6 = hbox(sc.world, 1182, 177, 312, 38);
    const R1 = add(root, `<div class="card" style="left:${cx(1560)}px;top:290px;width:760px;height:500px;padding:44px 46px;border-top:8px solid var(--blue)"><div style="font-size:42px;font-weight:800;line-height:1.15">No model ever produces a number</div>
      <div style="font-size:26px;margin-top:30px;line-height:1.95"><b>Trust</b> = six-component arithmetic<br><b>Allocation</b> = OR-Tools CP-SAT<br><b>Language model</b> = writes prose only</div></div>`);
    const R2 = add(root, `<div class="card" style="left:${cx(1560) + 800}px;top:290px;width:760px;height:500px;padding:44px 46px;border-top:8px solid var(--red)"><div style="font-size:42px;font-weight:800;line-height:1.15">An officer approves</div>
      <div style="font-size:26px;margin-top:30px;line-height:1.95"><b>Policy clause delegates it</b> → auto-issue<br><b>Otherwise</b> → the officer's queue</div>
      <div style="position:absolute;left:46px;bottom:44px;display:flex;gap:16px;align-items:center"><span data-k="btn" style="padding:16px 30px;border-radius:14px;background:var(--blue);color:#fff;font-size:24px;font-weight:800">Approve</span><span data-k="ok" class="pill p-green" style="font-size:22px">${ICON.check('#2b8a3e', 20)} Approved · logged</span></div></div>`);
    note(root, 'live map screen (simulated run) · decision gate: backend/app/agents/gate.py and policy.py');
    return (t) => {
      const t0 = L(25), tFl = W('flagged', t0), tN = W('no', tFl) - 0.35, tA = W('approves', tN);
      S(sc.card, { opacity: clamp((t - t0 + 0.1) * 5) * (1 - ep(t, tN - 0.1, tN + 0.25)), transform: `scale(${lerp(0.94, 1, settle(t, t0 - 0.1))})` });
      applyCam(sc.world, sc.vw, sc.vh, camAt([[0, 0, 958, 485, 1917], [t0 + 0.1, t0 + 0.9, 1330, 330, 1150]], t));
      drawBox(bW, t, W('agencies', t0) + 0.2); drawBox(b6, t, tFl - 0.1);
      S(R1, { opacity: clamp((t - tN) * 5), transform: `translateY(${(1 - settle(t, tN)) * 260}px)` });
      S(R2, { opacity: clamp((t - tN - 0.5) * 5), transform: `translateY(${(1 - settle(t, tN + 0.5)) * 260}px)` });
      S(q(R2, 'btn'), { transform: `scale(${1 - 0.1 * bump(t, tA - 0.1, tA + 0.15)})` });
      S(q(R2, 'ok'), { opacity: clamp((t - tA - 0.05) * 6), transform: `scale(${pop(t, tA)})` });
      cursor(t, tN + 0.8, L(26) - 0.2, [[tN + 0.8, 1600, 1000], [tA - 0.15, 1100, 733], [tA + 0.6, 1130, 760], [L(26) - 0.2, 1190, 830]], [tA - 0.1]);
    };
  }, { kind: 'wipe' });

  // ===== 24. A task closes only with proof: dispatched -> arrived -> delivered =====
  scene(L(26) - 0.2, L(27) - 0.1, 24, (root) => {
    mode(root, true, 'CLOSED LOOP');
    const qt = add(root, `<div class="card" style="left:${cx(1400)}px;top:130px;width:1400px;padding:30px 46px;text-align:center"><div style="font-size:38px;font-weight:700;line-height:1.3">“A task is closed with proof of what was done, not just a status.”</div></div>`);
    note(root, 'quote from backend/app/api/v1/operations.py (control room)');
    const ST = [['Dispatched', 'dispatched'], ['Arrived', 'arrived'], ['Delivered', 'delivered']], X = [560, 960, 1360];
    const svg = add(root, `<svg class="abs" style="left:0;top:0" width="1920" height="1080"><line x1="560" y1="560" x2="1360" y2="560" stroke="#dbe3ee" stroke-width="14" stroke-linecap="round"/><line data-k="ln" x1="560" y1="560" x2="1360" y2="560" stroke="#16a34a" stroke-width="14" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>`);
    const nodes = ST.map(([a], i) => add(root, `<div class="abs" style="left:${X[i] - 150}px;top:470px;width:300px;text-align:center"><div data-k="c" style="width:180px;height:180px;margin:0 auto;border-radius:50%;background:#fff;border:8px solid #dbe3ee;display:flex;align-items:center;justify-content:center;font-size:64px;font-weight:900;color:#adb5bd">${i + 1}</div><div style="font-size:36px;font-weight:800;margin-top:20px">${a}</div></div>`));
    const proof = add(root, `<div class="abs" style="left:${1360 - 170}px;top:780px;width:340px;text-align:center"><span class="pill p-green" style="font-size:22px">proof note attached</span></div>`);
    const stp = add(root, `<div class="stamp" style="left:960px;top:920px;font-size:52px;border-color:var(--green);color:var(--green)">CLOSED WITH PROOF</div>`);
    return (t) => {
      const t0 = L(26), ta = ST.map((s) => W(s[1], t0));
      appear(qt, t, W('proof', t0) - 0.5, 40);
      nodes.forEach((n, i) => { appear(n, t, t0 + 0.1 + i * 0.08, 30); const on = t > ta[i] - 0.05, c = q(n, 'c');
        c.style.borderColor = on ? 'var(--green)' : '#dbe3ee'; c.style.background = on ? 'var(--green)' : '#fff'; c.style.color = on ? '#fff' : '#adb5bd'; c.innerHTML = on ? ICON.check('#fff', 90) : String(i + 1);
        S(c, { transform: `scale(${1 + 0.15 * bump(t, ta[i] - 0.05, ta[i] + 0.25)})` }); });
      q(svg, 'ln').setAttribute('stroke-dashoffset', 1 - (t < ta[0] ? 0 : t < ta[1] ? 0.5 * ep(t, ta[0], ta[1]) : 0.5 + 0.5 * ep(t, ta[1], ta[2])));
      popIn(proof, t, ta[2] - 0.05); stampAt(stp, t, ta[2] + 0.1, -3);
    };
  }, { kind: 'wipe' });

  // ===== 25. Role-based access =====
  scene(L(27) - 0.2, L(28) - 0.1, 25, (root) => {
    mode(root, true, 'ROLE-BASED ACCESS');
    const R = [['cr_citizen.png', 'Citizens', 'risk map, directions, reports', 'citizens', 'cover', '60% 75%'], ['bitchat_firefighters.jpg', 'Field crews', "only their own agency's tasks", 'field', 'cover', '50% 12%'],
      ['ui_wall.png', 'Ward officers', "act within the ward's delegation", 'ward', 'cover', '70% 30%'], ['ui_surge.png', 'Commissioner', 'can act outside delegation', 'commissioner', 'cover', '100% 38%']];
    const cards = R.map(([f, a, b, , fit, op], i) => add(root, `<div class="card" style="left:${115 + i * 430}px;top:200px;width:400px;height:760px"><div style="height:540px;overflow:hidden;background:#e9eef5"><img src="${IMG(f)}" style="width:100%;height:100%;object-fit:${fit};object-position:${op}"></div><div style="padding:24px 26px;text-align:center"><div style="font-size:36px;font-weight:800">${a}</div><div class="mut" style="font-size:21px;margin-top:6px">${b}</div><div style="margin-top:14px"><span class="pill p-blue" style="font-size:17px">${ICON.lock('#1a56b0', 16)} role checked on every request</span></div></div></div>`));
    const hd = add(root, `<div class="abs" style="left:0;width:1920px;top:100px;text-align:center;font-size:52px;font-weight:800">Every role sees what it should</div>`);
    note(root, 'roles from DisruptionOps backend/AUTH.md: citizen, field_operator, ward_officer, commissioner');
    return (t) => {
      const t0 = L(27); popIn(hd, t, t0 - 0.05);
      cards.forEach((c, i) => { const tw = W(R[i][3], t0 + 1) - 0.2, on = ep(t, tw, tw + 0.2);
        S(c, { opacity: clamp((t - t0 - 0.3 - i * 0.12) * 5) * (0.4 + 0.6 * on), transform: `translateY(${(1 - settle(t, t0 + 0.3 + i * 0.12)) * 60}px) scale(${0.95 + 0.05 * on + 0.04 * bump(t, tw, tw + 0.3)})`, filter: `grayscale(${1 - on})` }); });
    };
  }, { kind: 'wipe' });

  // ===== 26. Offline ledger (real screen), then a tamper attempt gets caught; evidence, even in a war =====
  scene(L(28) - 0.2, L(29) - 0.1, 26, (root) => {
    mode(root, true, 'LOCAL DAG LEDGER');
    const sc = shotCard(root, 'ui_ledger.png', 1917, 966, 1600, 860, cx(1600), 110);
    const B = [hbox(sc.world, 620, 600, 136, 50), hbox(sc.world, 783, 600, 136, 50), hbox(sc.world, 1112, 600, 136, 50), hbox(sc.world, 1604, 474, 420, 102, { cls: 'grn' })];
    const war = add(root, `<div class="abs" style="inset:0;opacity:0"><img src="${IMG('ext_war.jpg')}" style="width:100%;height:100%;object-fit:cover;filter:brightness(.45) saturate(.6)"></div>`);
    const blk = add(root, `<div class="card" style="left:${cx(1000)}px;top:220px;width:1000px;height:470px;padding:40px 48px;border-top:10px solid #12b886">
      <div style="display:flex;justify-content:space-between"><div style="font-size:38px;font-weight:800">Allocation</div><div class="mono mut" style="font-size:24px">block 0x0b41…9fd</div></div>
      <div class="mono" style="font-size:40px;margin-top:40px">relief_kits: <b data-k="v" style="color:var(--navy)">300</b><span data-k="cur" style="display:inline-block;width:4px;height:40px;background:var(--navy);margin-left:4px;vertical-align:-6px"></span></div>
      <div class="mono" style="font-size:22px;margin-top:34px"><span class="mut">stored hash</span> 0x0b41…9fd</div>
      <div class="mono" style="font-size:22px;margin-top:8px"><span class="mut">recomputed</span> <b data-k="rh" style="color:var(--green)">0x0b41…9fd ✓</b></div>
      <div style="margin-top:22px;display:flex;align-items:center;gap:10px;font-size:22px;font-weight:700;color:var(--green)" data-k="sig">${ICON.lock('#16a34a')} ECDSA P-256 signature · control-room-pune</div></div>`);
    const tam = add(root, `<div class="stamp fill" style="left:960px;top:640px;font-size:66px">TAMPER DETECTED</div>`);
    const ev = add(root, `<div class="abs" style="left:0;width:1920px;top:770px;text-align:center"><div class="stamp" style="position:relative;display:inline-block;font-size:72px;transform:none;border-color:#fff;color:#fff;background:rgba(224,49,49,.92)">EVIDENCE</div>
      <div style="display:flex;justify-content:center;gap:18px;margin-top:26px">${['Who asked', 'Who decided', 'Who was sent'].map((s) => `<span data-k="w" class="pill" style="font-size:28px;padding:14px 28px;background:#fff;color:var(--navy)">${s}</span>`).join('')}</div></div>`);
    const nt = note(root, 'Local DAG Ledger screen: SHA-256 chained blocks, ECDSA P-256 signatures · photo: State Emergency Service of Ukraine, CC BY 4.0');
    return (t) => {
      const t0 = L(28), tS = W('sos', t0), tDe = W('decision', tS), tDi = W('dispatch', tDe), tSg = W('signed', tDi), tCh = W('change', tSg), t3 = W('to', tCh) + 0.2, tCa = W('caught', t3), tEv = W('evidence', tCa), tWar = W('war', tEv);
      const outA = ep(t, tCh - 0.4, tCh - 0.1);
      S(sc.card, { opacity: clamp((t - t0 + 0.1) * 5) * (1 - outA), transform: `scale(${lerp(0.94, 1, settle(t, t0 - 0.1))})` });
      applyCam(sc.world, sc.vw, sc.vh, camAt([[0, 0, 958, 483, 1917], [tS - 0.3, tS + 0.4, 860, 610, 1050], [tSg - 0.25, tSg + 0.45, 1560, 520, 900]], t));
      drawBox(B[0], t, tS); drawBox(B[1], t, tDe); drawBox(B[2], t, tDi); drawBox(B[3], t, tSg + 0.25);
      appear(blk, t, tCh - 0.15, 50);
      const typ = t < t3 - 0.15 ? '300' : t < t3 ? '30' : t < t3 + 0.12 ? '3' : t < t3 + 0.3 ? '3,0' : '3,000';
      const changed = t > t3 + 0.3, bad = t > tCa - 0.35;
      q(blk, 'v').textContent = t < tCh + 0.3 ? '300' : typ; q(blk, 'v').style.color = changed ? 'var(--red)' : 'var(--navy)';
      q(blk, 'cur').style.opacity = t > tCh + 0.2 && t < tCa && Math.floor(t * 4) % 2 === 0 ? 1 : 0;
      q(blk, 'rh').textContent = bad ? '0x7f2c…e41 ✕ mismatch' : changed ? 'recomputing…' : '0x0b41…9fd ✓'; q(blk, 'rh').style.color = bad ? 'var(--red)' : changed ? 'var(--amber)' : 'var(--green)';
      blk.style.borderTopColor = bad ? 'var(--red)' : '#12b886';
      const sg = q(blk, 'sig'); sg.style.color = bad ? 'var(--red)' : 'var(--green)'; sg.lastChild.textContent = bad ? ' ECDSA P-256 signature · does not verify' : ' ECDSA P-256 signature · control-room-pune';
      stampAt(tam, t, tCa - 0.05, -4); tam.style.opacity = Math.min(+tam.style.opacity, 1 - ep(t, tEv - 0.3, tEv));
      war.style.opacity = ep(t, tEv - 0.3, tEv + 0.3) * 1;
      S(blk, { transform: `translateY(${(1 - settle(t, tCh - 0.15)) * 50 - 60 * ep(t, tEv - 0.3, tEv + 0.2)}px) scale(${1 - 0.12 * ep(t, tEv - 0.3, tEv + 0.2)})` });
      appear(ev, t, tEv - 0.1, 40);
      qa(ev, 'w').forEach((w, i) => popIn(w, t, tEv + 0.3 + i * 0.22));
      nt.classList.toggle('dk', t > tEv - 0.3);
      root.style.transform = `scale(${1 + 0.03 * ep(t, tWar - 0.2, tWar + 0.8)})`;
    };
  }, { kind: 'wipe' });

  // ===== 27. Many cities, many disasters: real region switch + incident types, then five use cases =====
  scene(L(29) - 0.2, L(30) - 0.3, 27, (root) => {
    mode(root, true, 'ONE SYSTEM');
    const rg = crop(root, 'ui_livemap.png', 1917, 970, 362, 236, 330, 42, 2.4, cx(330 * 2.4), 190);
    const CT = [['Pune', 'Pune Municipal Corporation'], ['Ghaziabad', 'IPEC campus · NCR']];
    const cities = add(root, `<div class="abs" style="left:0;width:1920px;top:370px;display:flex;justify-content:center;gap:40px">${CT.map(([a, b]) => `<div data-k="c" class="card" style="position:relative;width:620px;padding:30px 36px;display:flex;align-items:center;gap:22px"><div style="width:58px;height:76px">${ICON.pin('#1f6fd1')}</div><div><div style="font-size:42px;font-weight:800">${a}</div><div class="mut" style="font-size:22px">${b}</div></div></div>`).join('')}</div>`);
    const CAT = ['Flooded road', 'Waterlogging', 'Person stranded', 'Fallen tree', 'Power line', 'Structural damage', 'Earthquake damage', 'Fire', 'Air quality'];
    const cats = add(root, `<div class="abs" style="left:${cx(1500)}px;width:1500px;top:620px;display:flex;flex-wrap:wrap;justify-content:center;gap:16px">${CAT.map((s) => `<span data-k="k" class="pill p-blue" style="font-size:26px;padding:12px 26px">${s}</span>`).join('')}</div>`);
    const U = [['ext_flood.jpg', 'Floods', 'floods', '80% 50%'], ['ext_fire.jpg', 'Fires', 'fires', '50% 50%'], ['ext_quake.jpg', 'Collapses', 'collapses', '50% 50%'], ['ext_war.jpg', 'Wars', 'wars', '50% 60%'], ['phaltan_campus.png', 'Campuses and industry', 'campuses', '50% 50%']];
    const panels = U.map(([f, a], i) => add(root, `<div class="abs" style="left:${i * 384}px;top:0;width:384px;height:1080px;overflow:hidden;background:#0b1220;border-right:${i < 4 ? 4 : 0}px solid #fff"><div data-k="m" style="position:absolute;inset:0">${f ? `<img src="${IMG(f)}" style="width:100%;height:100%;object-fit:cover;object-position:${U[i][3]}">` : ''}</div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:420px;background:linear-gradient(0deg,rgba(9,17,32,.9),rgba(9,17,32,0))"></div><div style="position:absolute;left:0;right:0;bottom:90px;text-align:center;color:#fff;font-size:${i === 4 ? 40 : 54}px;font-weight:900;line-height:1.05;padding:0 20px">${a}</div></div>`));
    const nt = note(root, 'cities and incident types from the live control room · photos: NDRF, Kumarrakajee (CC BY-SA 3.0); U.S. Forest Service; VOA (public domain); State Emergency Service of Ukraine (CC BY 4.0) · campus: Phaltan map-matching test site', true);
    return (t) => {
      const t0 = L(29), tCi = W('cities', t0), tDi = W('disasters', tCi), ta = U.map((u) => W(u[2], tDi));
      appear(rg, t, t0 - 0.1, 30); qa(cities, 'c').forEach((c, i) => popIn(c, t, tCi - 0.1 + i * 0.25)); qa(cats, 'k').forEach((c, i) => popIn(c, t, tDi - 0.1 + i * 0.07));
      const md = root.querySelector('.mode'); if (md) md.style.opacity = 1 - ep(t, ta[0] - 0.25, ta[0]);
      panels.forEach((p, i) => { const k = ep(t, ta[i] - 0.25, ta[i] + 0.25, E.outCubic); S(p, { transform: `translateY(${(1 - k) * 1100}px)` }); S(q(p, 'm'), { transform: `scale(${lerp(1.25, 1.05, ep(t, ta[i] - 0.25, L(30)))})` }); });
      nt.style.opacity = ep(t, ta[0], ta[0] + 0.3);
      [rg, cities, cats].forEach((e) => { e.style.visibility = t > ta[4] + 0.3 ? 'hidden' : 'visible'; });
    };
  }, { kind: 'wipe' });

  // ===== 28. End card =====
  scene(L(30) - 0.3, 999, 28, (root) => {
    root.style.background = '#ffffff';
    const arc = add(root, `<div class="abs" style="left:660px;top:80px">${arcSVG(600, 300, 290, 20, 14)}</div>`);
    const wm = add(root, `<div class="abs" style="left:0;width:1920px;top:400px;text-align:center;font-size:130px;font-weight:800;letter-spacing:-3px;color:var(--blue)">${[...'INDRADHANU'].map((c) => `<span class="mask" style="padding:0"><span>${c}</span></span>`).join('')}</div>`);
    const tag = add(root, `<div class="abs" style="left:0;width:1920px;top:580px;text-align:center;font-size:44px;font-weight:700">${maskWords('When the network falls, help still finds the people who need it.')}</div>`);
    const foot = add(root, `<div class="abs" style="left:0;width:1920px;top:740px;text-align:center"><div style="font-size:24px;font-weight:700">Team Kala Dhua</div><div class="mut" style="font-size:21px;margin-top:10px">Live demo · distro-ruddy.vercel.app &nbsp;·&nbsp; github.com/officialayush23/DisruptionOps</div>
      <div style="display:flex;justify-content:center;gap:12px;margin-top:22px">${['BitChat mesh', 'LoRa + IoT', 'VLM surveillance', 'Drone swarm', 'Map matching', 'Agent graph', 'DAG ledger'].map((s, i) => `<span class="pill" style="font-size:16px;color:#fff;background:${RAINBOW[i]}">${s}</span>`).join('')}</div></div>`);
    const arcs = qa(arc, 'arc'), ls = [...wm.querySelectorAll('.mask > span')], tw = [...tag.querySelectorAll('.mask > span')];
    return (t) => {
      const t0 = L(30);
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
