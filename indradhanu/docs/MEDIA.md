# INDRADHANU: media inventory for the explainer video

**How this was checked.** Resolutions were read with Python PIL. Video duration, size and fps were read with ffprobe. Descriptions come from viewing the files or their contact sheets in `research\media\_review\` and `research\deck_big\review\`. A description says "not viewed" where I did not open the file.

**Ratings for video use:**
- ★★★ hero shot
- ★★ good supporting shot
- ★ filler or reference only

The deck look is light: white/very light-blue background, navy titles with a blue accent word, teal/purple/blue pill badges (OFFLINE, OFFLINE + IoT, ONLINE), Inter-like sans. DisruptionOps ROADMAP item 5 says: Apple-style calm, iOS colours, no purple/pink AI gradients, red only for emergencies.

---

## Top picks per module (2–3 each)

| Module | Best visuals |
|---|---|
| Problem | 1. `deck_big\image6.png` (news collage, 1536×1024) · 2. `deck_slides\slide_02.png` (stat cards) |
| Gap | 1. `deck_slides\slide_04.png` (WAN/MAN/LAN/LAST MILE all DOWN) · 2. `deck_big\image6.png` again, darkened |
| System overview | 1. `deck_slides\slide_05.png` = `deck_big\image29.png` (INDRADHANU SYSTEM FLOW) · 2. `deck_slides\slide_06.png` (every signal in / every action out) |
| BitChat mesh | 1. `media\kh_screenshots\95fe6ccb-….jpg` (car fire photo + AI description received over mesh) · 2. `media\kh_screenshots\70e7091f-….jpg` (earthquake rescue) · 3. `media\kh_video\image.png` (real phone: SOS / Report / Map, role chips) |
| LoRa / IoT | 1. `deck_slides\slide_13.png` (hardware path diagram). No real photo of the hardware exists anywhere; recreate it as motion graphics. |
| AI surveillance (VLM) | 1. `media\kh_video\flood_annotated_ours.mp4` (10.83 s, boxes + region call + SCENE text) · 2. `media\kh_video\annotated.mp4` (10.83 s, compact split view) · 3. `KH\flood_annotated_qlora.mp4` (QLoRA variant) |
| Low-compute VLM | 1. `deck_slides\slide_12.png` (bars and cost) · 2. a frame of `flood_annotated_ours.mp4` showing "REGION CALL: 19.7% px 42 tok … why: 4 new/moved actor(s)" to illustrate "captions only what changed" |
| Drone swarm | 1. `media\drone_cache\3d-deploy-matched.png` (full UI with live log and coverage rings) · 2. `media\drone_ops\operations-overview.png` (50 drones over flooded Pune) · 3. `media\drone_root\Screenshot 2026-10-11 013040.png` (close 3D: drones, rings, SHELTER) |
| Map matching | 1. `media\mapmatch\02_0_matches_image.png` (rotated query → tile with green RANSAC lines) · 2. `media\mapmatch\01_0_localized.png` (green footprint on tile) · 3. `media\mapmatch\ui.png` (PCCOE satellite) |
| Drone supply drops (sim) | 1. `deck_slides\slide_14.png` (sim screenshot + 5 steps) · 2. `media\drone_cache\3d-deploy-matched.png` (log line "D01 simulated first_aid delivery") · 3. `deck_big\image125.png` (Incident queue + 3D map) |
| DisruptionOps | 1. `deck_big\image143.png` / `deck_slides\slide_21.png` (agentic orchestration cycle) · 2. `repo_dops\docs\architecture\01-agentic-orchestration.png` (2642×1726) · 3. `deck_slides\slide_17.png` + `slide_18.png` (road model and scenario tables) |
| DAG ledger + IPFS | 1. `deck_slides\slide_20.png`. There is no app screenshot of the "Local DAG Ledger" page; recreate it as a graphic. |
| Feasibility / GTM / end | `deck_slides\slide_23.png`, `slide_24.png`, `slide_25.png` (tagline) |

**Gaps (no real footage exists):**
- No live screen recording of the BitChat app.
- No photo of the LoRa hardware.
- No DisruptionOps web UI screenshots, other than `deck_big\image125.png`, which is the drone viewer.
- No ledger UI.
- No drone video. The only video in DS is a vendor drawio demo.

These need motion-graphic recreations, or a capture from the live site distro-ruddy.vercel.app/admin.

---

## A. VLM videos: `D:\video-1\indradhanu\research\media\kh_video\`

| File | Res | Duration | Size | What it shows | Video use |
|---|---|---|---|---|---|
| `flood_annotated_ours.mp4` | 792×630 | 10.83 s @30 | 11.0 MB | People on a bridge over a brown flash flood. Left panel: YOLO boxes ("#4 person 0.59", "#12 person 0.48"), "det fps=35.1 VLM s/call=4.0". Right panel: "REGION CALL: 19.7% px 42 tok … kv_reuse=True cuda_graph 42.6 tok/s", "why: 4 new/moved actor(s)", orange boxes for new or moved actors, blue crop box. Bottom: SCENE caption and per-person risk ("P3 in_water walking up risk:medium"), plus "sensor: FLOOD water 82% of view, 33% moving". | ★★★ Hero clip for AI surveillance and the VLM. Low resolution, so show it in a device/monitor frame at about 60% of screen width; do not go full screen. Slow it to 0.5× or loop it. |
| `annotated.mp4` | 592×360 | 10.83 s @30 | 1.2 MB | Same flood scene in a compact split view. "#4 person 0.42", "#2 water 0.25", "classifier: river 78%", "REGION CALL: 71.4% px". No caption panel. | ★★ Good for a "DETECT" beat. Small, so use it in a frame. |
| `WhatsApp Video 2026-10-10 at 11.34.09 AM.mp4` | 396×480 | 10.87 s @30 | 1.2 MB | The raw input clip with no overlays (KH\docs\results summaries name it as the input). | ★★ Use as the "before" shot (raw CCTV/phone feed), then cut to the annotated version. |
| `image.png` | 1200×1600 | — | 1.4 MB | Photo of a real Android phone on a desk running the Indradhanu BitChat build. Visible: "Nearby · 1 person in range", "You're online" banner, SOS / Report / Map / "Places · 15", role chips, test messages with [Image]. | ★★ Shows the app is real. Photo quality is so-so; crop to the screen. |

The same and extra videos in the source repo (`D:\kurukshetra_hackathon`):

| File | Res | Duration | Note |
|---|---|---|---|
| `KH\flood_annotated_ours.mp4` | 792×630 | 10.83 s | Identical to the kh_video copy |
| `KH\flood_annotated_qlora.mp4` | 792×630 | 10.83 s | QLoRA-adapter run. Caption: "Fast, turbulent brown floodwater…". ★★ Alternative to "ours" |
| `KH\annotated.mp4` | 592×360 | 10.83 s | Identical to the kh_video copy |
| `KH\src\ai-surveillance\data\annotated\WhatsApp Video 2026-10-10 at 11.34.09 AM_20261101_193817\annotated.mp4` | 792×480 | 10.83 s | Earlier run, no caption panel (not viewed) |
| `…_20261101_194053\annotated.mp4` | 792×480 | 10.83 s | Earlier run (not viewed) |
| `…_20261101_194315\annotated.mp4` | 792×630 | 10.83 s | Run with caption panel (not viewed) |
| `…_20261101_194510\annotated.mp4` | 792×630 | 10.83 s | Run with caption panel (not viewed) |
| `…_20261101_200130\annotated.mp4` | 792×630 | 10.83 s | Same as flood_annotated_ours |
| `…_20261101_213954\annotated.mp4` | 792×630 | 10.83 s | Same as flood_annotated_qlora |

Review frames, ready to use as stills:
- `D:\video-1\indradhanu\research\media\_review\flood_ours_3s.jpg` (792×630). ★★★ Still for the VLM slide.
- `D:\video-1\indradhanu\research\media\_review\annotated_2s.jpg` (592×360).

Other AI-surveillance stills in KH:
- `KH\src\ai-surveillance\data\flood_reports\WhatsApp Video 2026-10-10 at 11.34.09 AM_20261101_190651\keyframe_00_t0.5.jpg` … `keyframe_07_t8.9.jpg`. Eight files, 396×480, raw flood keyframes picked by the offline flood report. ★ Good for a keyframe strip.
- `KH\src\ai-surveillance\data\disaster_images\` holds the Wikimedia photos sent over the mesh in the demo. ★★ Use as "incoming photo" content:
  - `02_earthquake.jpg` (1280×853)
  - `03_fire.jpg` (1280×1920)
  - `04_flooded_street.jpg` (960×720)
  - `04_flood_rescue.jpg` (1280×797)
  - `05_landslide2.jpg` (960×575)
  - `06_hurricane.jpg` (960×639)
  - `07_wildfire2.jpg` (960×960)
  - `08_collapsed.jpg` (960×726)
- `KH\src\ai-surveillance\benchmarks\out\`:
  - `ours_a.jpg` (792×960) and `ours_b.jpg` (792×1260): our HUD output. ★★
  - `ref_a.jpg` (1184×720), `ref_b.jpg` (1184×360), `ref_hud.jpg` (1480×175): reference HUD. ★
  - `frame_000081/162/243_{marked,graph_reuse,graph_noreuse,graph_blur,hf_reuse}.jpg` (396×480): Set-of-Mark numbered frames. ★★ `_marked` illustrates Set-of-Mark.
- `KH\src\ai-surveillance\benchmarks\out\ppt\`, not viewed:
  - `cams.jpg` (1278×240): camera strip
  - `disaster_grid.jpg` (960×340): grid of disaster photos
  - `evalframes.jpg` (792×480)
  - `neg.jpg` (960×720): hard negatives
  - `image62.jpeg` / `image63.jpeg` (312×692): mesh phone screenshots, same as deck_big
- `KH\src\ai-surveillance\data\keyframes\`: 781 event snapshots (PHONE 337, SMOKE 191, FLOOD 167, FIRE 81, FALL 5), not viewed. Examples are `FALL_2026-10-30T12-32-45_f2082_id208.jpg` and `FALL_2026-11-01T21-58-27_f3639_id7.jpg`. ★ Possible quick-cut montage; check each for privacy before use.
- `KH\docs\Screenshot 2026-09-11 230414.png` (1258×707). "ARGUS – SYSTEM FLOW" diagram: camera input → real-time perception → VLM classification (FIRE / SMOKE / COLLAPSE / FLOOD / ASSAULT / MEDICAL / NONE) → decision gate → alert via BitChat → mesh → people, plus forensic logging. ★★ Clean diagram for surveillance architecture. It uses the older "ARGUS" name.

## B. BitChat

| File | Res | What it shows | Use |
|---|---|---|---|
| `D:\video-1\indradhanu\research\media\kh_screenshots\95fe6ccb-5ac1-4bd5-b45f-ae4b6c9a043a.jpg` | 722×1600 | Real phone, dark UI. "@anon2144 · mesh · 1", "Shelters (3) · Map", chips All/Civilian/Ambulance/Fire/Gov, a car-fire photo from @anon7415 with the long AI description below it, and a composer with SOS / pin / camera / mic. | ★★★ Best "camera alert arrives over mesh" shot. Tall phone screen; fits a phone mockup. |
| `…\kh_screenshots\70e7091f-11eb-4847-8fae-1026d95ba80b.jpg` | 722×1600 | Same UI, earthquake rescue photo ("Published 2015") with description | ★★★ |
| `…\kh_screenshots\5cecc161-e35b-4875-ae11-707395fdc28e.jpg` | 722×1600 | Firefighters at a vehicle fire, with description | ★★ |
| `D:\video-1\indradhanu\research\deck_big\image62.jpeg` / `image63.jpeg` | 312×692 | Smaller crops of the car-fire and earthquake screenshots used in deck slide_07 | ★ Use the 722×1600 originals instead |
| `D:\video-1\indradhanu\research\media\bitchat\readme-mesh-chat.png` | 1344×2780 | Upstream BitChat README image of the mesh chat | ★ Upstream, not our build; avoid or use only as background |
| `D:\video-1\indradhanu\research\media\bitchat\readme-geohash-globe.png` | 1344×2780 | Upstream BitChat geohash globe | ★ Same as above |
| `D:\video-1\indradhanu\research\media\kh_video\image.png` | 1200×1600 | Real phone photo of the home screen (see §A) | ★★ |

Same screenshots in the source: `D:\kurukshetra_hackathon\screenshots\*.jpg` (722×1600). Wear OS and upstream screenshots are under `KH\src\bitchat-android\docs\`; skip them.

## C. Drone swarm (simulated)

| File | Res | What it shows | Use |
|---|---|---|---|
| `D:\video-1\indradhanu\research\media\drone_cache\3d-deploy-matched.png` | 1440×900 | Full current UI. "Operations / Public demo", Rooftop flood rescue, 20 drones, teal coverage rings over the flood, RESCUE / DRONE BASE / HOSPITAL / SHELTER labels. Live log: "D01 simulated first_aid delivery; incident remains open", "Brief to R01…". | ★★★ Hero for swarm and supply drops |
| `…\drone_cache\3d-local-before.png` | 1440×900 | 5 drones. Log: "D04 battery low (23%); returning to base", "landed at base; charging". "10 People assisted". | ★★ Battery logic beat |
| `…\drone_cache\3d-pcmc-before.png` | 1440×900 | "PCMC: Pawana night round PCCOE", 2D map with H/S/W markers, PC-FIRE-02 / PC-POL units, "12 docked · 8 airborne (cap 8)", 11 issues | ★★ Real PCMC units |
| `…\drone_cache\3d-render-before.png` | 1440×900 | Same PCMC map. Log is full of "no feasible bid for I010… energy 95 Wh < 209 Wh needed" | ★ Energy-rule beat |
| `…\drone_cache\viewer.png` | 1382×754 | Viewer screenshot (not viewed) | ★ |
| `D:\video-1\indradhanu\research\media\drone_ops\operations-overview.png` | 1600×1000 | Older light UI, "Response overview". 50 drones as blue markers over flooded 3D Pune, D02 / D37 labels, Incident queue ("Families stranded on a rooftop · 7 people"), Drone fleet list, Ground response (R01 ambulance, R03 rescue boat) | ★★★ |
| `…\drone_ops\operations-top.png` | 1600×1000 | Top camera view (not opened singly) | ★★ |
| `…\drone_ops\operations-random.png` | 1600×1000 | "random scenario accepted", 50 aircraft, D37 / D02 | ★★ |
| `…\drone_ops\operations-mobile.png` | 390×844 | Mobile layout | ★ |
| `…\drone_ops\operations-architecture.png` | 2411×692 | "Disaster swarm · local operations architecture · 50 modeled drones / 3 scenarios" diagram | ★ Text is small |
| `D:\video-1\indradhanu\research\media\drone_root\Screenshot 2026-10-11 013040.png` | 946×450 | Close 3D: several drones, teal search rings, flight lines, "SHELTER", "R01 · EMS", "R03" | ★★★ Cinematic. Low resolution; use with a slow push-in |
| `…\drone_root\Screenshot 2026-10-11 013000.png` | 687×572 | Single drone close-up over a road, coverage ellipse, path | ★★ |
| `…\drone_root\Screenshot 2026-10-11 013011.png` | 447×290 | Drone ring over a flooded road with red barrier markers | ★ Small |
| `…\drone_root\Screenshot 2026-10-11 013025.png` | 301×195 | Tiny drone and ring | ★ Too small |
| `D:\video-1\indradhanu\research\deck_big\image125.png` | 1917×901 | Drone viewer: Operations, Incidents tab ("Residents stranded on a flooded rooftop", "Road blocked; access route assessment"), 3D map with PC-BOAT-03 SDRF, PC-FIRE-01 and SHELTER labels. Used on deck slide_14. | ★★★ Highest-resolution UI shot |

Source originals and diagrams:
- Repo-root screenshots: `D:\drone-f\drone_swarm\Screenshot 2026-10-11 0130{00,11,25,40}.png`.
- UI screenshots: `DS\docs\implementation\screenshots\operations-{overview,top,random,mobile}.png`.
- `DS\docs\research\100-drone-disaster-response\`. ★ Diagram-style, good for an "architecture" flash:
  - `01-architecture.png` (2078×1475)
  - `02-assam-deployment.png` (1104×1098)
  - `03-mission-lifecycle.png` (1058×1356)
  - `04-realtime-mechanism.png` (2425×1083)
  - `05-complete-swarm-system.png` (2472×2109)
  - `06-decentralized-allocation.png` (1951×1689)
- `DS\docs\research\100-drone-disaster-response\drawio\` (1465–1565 px wide, not viewed). ★:
  - `01-overview.drawio.png`
  - `02-onboard-control.drawio.png`
  - `03-communication.drawio.png`
  - `04-failure-recovery.drawio.png`
  - `05-energy-budget.drawio.png`
  - `06-surveillance-allocation.drawio.png`
- `DS\docs\reference\video-frames\`: frames from a third-party reference video. Do not use them in the film.
  - `interface-at-70s.jpg` (1280×720)
  - `interface-70-to-81-seconds.jpg` (1920×1440)
  - `swarm-interface-70s-onward.jpg` (1920×720)
- `DS\legacy\pybullet\results\`: JSON only, no images.

## D. Offline map matching

| File | Res | What it shows | Use |
|---|---|---|---|
| `D:\video-1\indradhanu\research\media\mapmatch\02_0_matches_image.png` | 1002×578 | Rotated query patch (left) joined to the source satellite tile (right) by dense green RANSAC inlier lines | ★★★ Hero for "Match / Verify" |
| `…\mapmatch\01_0_matches_image.png` | 917×566 | Same type of image, second tile | ★★ |
| `…\mapmatch\00_0_matches_image.png` | 824×427 | Same type of image | ★★ |
| `…\mapmatch\01_0_localized.png` | 639×566 | Source tile with a green footprint polygon showing where the query lies | ★★★ "Locate" beat |
| `…\mapmatch\02_0_localized.png` / `00_0_localized.png` | 742×578 / 475×427 | Same type of image | ★★ |
| `…\mapmatch\0{0,1,2}_0_aligned.png` | 260–349 px | Region warped back to match the query | ★ |
| `…\mapmatch\NN_k_query.png` (60 files, 00–19 × 0–2) | 136–467 px | Rotated and scaled query crops on white | ★ Good as small flying "photo in" tiles |
| `…\mapmatch\ui.png` | 701×601 | Google satellite and map view of PCCOE, Akurdi | ★★ Context |
| `D:\video-1\indradhanu\research\deck_big\image95.jpeg` | 549×235 | Rotated query to tile with green match lines, used on deck slide_11 | ★★ |
| `D:\video-1\indradhanu\research\deck_big\image96.jpeg` | 262×236 | Small map-match graphic from deck slide_11 (not viewed singly) | ★ |
| `D:\video-1\indradhanu\research\media\phaltan\Screenshot 2026-11-03 135523.png` | 1726×707 | Satellite view of Phaltan Education Society's College of Engineering campus, with "COE CAFETERIA SJ" | ★★ Local test site, wide establishing shot |
| `…\phaltan\Screenshot 2026-11-03 140935.png` | 1116×727 | Closer satellite of the same campus | ★★ |
| `…\phaltan\Screenshot 2026-11-03 141045.png` / `141042.png` | 1062×692 / 1026×248 | Larger Phaltan captures (not viewed singly) | ★ |
| `…\phaltan\Screenshot 2026-11-03 1409xx–1410xx.png` (13 files) and `135459.png` | 176–347 px | Small cropped satellite query patches | ★ Query tiles |

Source copies: `D:\map_matching-\results\` (same 60 query PNGs plus the localized / aligned / matches images for tiles 00–02) and `D:\map_matching-\Screenshot 2026-10-10 092937.png` (701×601, = `ui.png`). There are 20 geotagged tiles each in `MM\VIT_IMAGES\VIT_IMAGES\*.jpg` and `MM\PCCOE_IMAGES\*.jpg` (not inventoried individually).

## E. DisruptionOps architecture (`D:\video-1\indradhanu\research\repo_dops\docs\architecture\`)

| File | Res | What it shows | Use |
|---|---|---|---|
| `01-agentic-orchestration.png` | 2642×1726 | The whole agentic system in seven bands: signals → intake agents → Postgres world state → spine (router, emergency stop, policy gate, CP-SAT) → LangGraph cycle → memory and ledger → LLM agents | ★★ Large; good for slow pans |
| `02-langgraph-agent-graph.png` | 2384×4401 | Tall compiled LangGraph: every node, the retry loop, interrupt approval | ★★ Vertical scroll shot |
| `03-system-architecture.png` | 3023×1295 | Deployed system: edge (VLM node, bitchat phones, gateway), FastAPI on Render, Supabase, Vercel console | ★★ |
| `_superseded\01-agent-architecture.png` | 2930×1872 | Older version | ★ Do not use |
| `_superseded\02-connected-system.png` | 3212×1520 | Older version | ★ Do not use |
| `_superseded\03-production-architecture.png` | 3313×2410 | Older version | ★ Do not use |
| `_superseded\04-dynamic-replanning.png` | 1436×1643 | Older version | ★ Do not use |
| `_superseded\2026-09-26\01-06*.png` | 1274–3950 px | Older versions | ★ Do not use |

Descriptions of 01–03 come from `docs\architecture\README.md`; the images were not opened individually.

Deck diagram versions, which are cleaner and match the deck style:
- `D:\video-1\indradhanu\research\deck_big\image143.png` (1672×941): "INDRADHANU — AGENTIC ORCHESTRATION". The full cycle with REAL-WORLD SIGNALS → INTAKE → RELIABLE WORLD STATE → LANGGRAPH ORCHESTRATION (TRIAGE … OBSERVE, WORLD CHANGED loop). ★★★
- `D:\video-1\indradhanu\research\deck_big\image144.png` (1672×941): "LANGGRAPH TREE & MEMORY". Agent tree SITUATION / OPERATIONS / PLANNING / COMMAND, shared incident state, private memory namespaces, checkpointer. ★★

## F. Deck slides (`D:\video-1\indradhanu\research\deck_slides\`, all 1920×1080)

| File | Printed page | Content | Use |
|---|---|---|---|
| slide_01.png | 01 | Title: INDRADHANU, subtitle, team | ★ Mostly text |
| slide_02.png | 02 | The Problem: 6,444 / 270 of 273 / 75%→5% plus 5 location cards | ★★ Rebuild the stats as kinetic type |
| slide_03.png | — | News-headline collage over a dark flood valley (image-only) | ★★★ Same as deck_big\image6.png |
| slide_04.png | 04 | The Gap: network layers DOWN, tools in use today, the missing link | ★★ |
| slide_05.png | — | INDRADHANU SYSTEM FLOW diagram (= deck_big\image29.png) | ★★★ |
| slide_06.png | 03 | Every Signal In, Every Action Out hub | ★★ |
| slide_07.png | 10 | BitChat Mesh: 5 steps plus 2 phone screenshots | ★★★ |
| slide_08.png | 11 | Mesh architecture & range (BLE chain → LoRa) | ★★ |
| slide_09.png | 06 | AI Surveillance: SEE → ALERT, proof numbers | ★★ |
| slide_10.png | 07 | Surveillance architecture (cadence, gate, VRAM) | ★★ |
| slide_11.png | 09 | Offline map matching plus robustness bars | ★★ |
| slide_12.png | 08 | Low-compute VLM bars and cost | ★★★ |
| slide_13.png | 12 | IoT + LoRa hardware path, 12–15 h, km-class, 6 sensors | ★★★ |
| slide_14.png | 13 | Drone supply drops: sim screenshot plus 5 steps | ★★★ |
| slide_15.png | 15 | DisruptionOps 6 steps, LangGraph graph, policy gate | ★★ |
| slide_16.png | 15A | Planning under scarcity plus surge ladder | ★★ |
| slide_17.png | 15B | Road passability: 12.1%→3.7% etc. | ★★ |
| slide_18.png | 15C | Five scenarios table | ★★ |
| slide_19.png | 15D | Closing the loop: live, explained, learning | ★ |
| slide_20.png | 20 | Offline DAG ledger & IPFS | ★★★ |
| slide_21.png | 16 | Agentic Core: a cyclical graph (= image143) | ★★★ |
| slide_22.png | 17 | LangGraph tree & memory (= image144) | ★★ |
| slide_23.png | 18 | Feasible today, built to scale | ★★ |
| slide_24.png | 19 | Go-to-market | ★★ |
| slide_25.png | 21 | Thank you, tagline, team, links | ★★ End card |

Contact sheets: `D:\video-1\indradhanu\research\deck_review\tiles_01.jpg` … `tiles_07.jpg` (1920×1080).

## G. Deck media (`D:\video-1\indradhanu\research\deck_big\` and `deck_media\`)

| File | Res | What it shows |
|---|---|---|
| `deck_big\image6.png` | 1536×1024 | Problem news collage (Ratopati Nepal telecom, DoT roaming, TOI telecom restoration, TNN Panshet, Indus Towers) on a dark storm valley with a cell tower. ★★★ |
| `deck_big\image29.png` | 1672×941 | INDRADHANU – SYSTEM FLOW. ★★★ |
| `deck_big\image143.png` | 1672×941 | Agentic orchestration. ★★★ |
| `deck_big\image144.png` | 1672×941 | LangGraph tree & memory. ★★ |
| `deck_big\image125.png` | 1917×901 | Drone viewer screenshot. ★★★ |
| `deck_big\image62.jpeg`, `image63.jpeg` | 312×692 | Mesh phone crops. ★ |
| `deck_big\image95.jpeg`, `image96.jpeg` | 549×235, 262×236 | Map-match graphics. ★ |
| `deck_media\image1–161.png` (the rest) | 32–256 px | Slide icons (step icons, badges) and 256×256 icons in image126–135. ★ Can be reused as UI icons; there are 161 media files in total. The large ones duplicate deck_big. |

## H. Ready-made contact sheets (for quick review only, not for the film)
- `D:\video-1\indradhanu\research\media\_review\{bitchat,drone_cache,drone_ops,drone_root,kh_screenshots,phaltan}\tiles_*.jpg`
- `D:\video-1\indradhanu\research\deck_big\review\tiles_01–03.jpg`

## Notes for the edit
- **VLM videos:** all are 10.8 s and at most 792×630. Place them inside a monitor or edge-node frame on the light background. Slow them to about 0.5× to reach 15–20 s, and zoom in on the SCENE caption text as a typed-on overlay.
- **Phone screenshots** (722×1600) fit a 9:19.5 phone mockup at about 70% of frame height.
- **Simulated labels:** the drone UI is a simulation. Keep the "Simulation" label visible, or add "(simulated)" in the lower third, as the deck does.
- **Third-party material:** do not use the `DS\docs\reference\video-frames` images (third-party reference video) or the upstream BitChat README images as our product.

---

## I. Layout and camera plan (image-heavy)

**Direction.** Build most shots around the real images listed above. Text should be short kinetic labels taken from FACTS.md, laid over or beside the images. Every still gets camera motion; a still should never sit static for more than about 1.5 s.

### Camera moves to reuse
| Move | Use on |
|---|---|
| Slow push-in (scale 1.0 → 1.12 over 3–4 s) with a parallax split (background image blurred, foreground cut-out sharp) | news collage `image6.png`, drone close-up `Screenshot 2026-10-11 013040.png` |
| Whip-pan or zoom-through transition between modules (motion blur, 6–8 frames) | system flow `image29.png` → each module box |
| "Dive into the diagram": start full-frame on `image29.png` / `image143.png`, then fly the camera into one box (scale ×3–4) and cross-fade into the real asset behind it | module intros |
| Tall-image vertical scroll (track top → bottom) | `02-langgraph-agent-graph.png` (2384×4401), phone screenshots (722×1600) |
| Device-frame float (phone or monitor mockup at a 3–6° tilt, slow orbit, soft shadow) | BitChat screenshots, `flood_annotated_ours.mp4`, `annotated.mp4` |
| Picture-in-picture stack (2–4 cards fanning out with stagger, then the camera settles on one) | map matching: `NN_k_query.png` tiles → `02_0_matches_image.png` → `01_0_localized.png` |
| Split-screen before/after with a wiping divider | raw `WhatsApp Video…mp4` vs `flood_annotated_ours.mp4`; slide_17 "Current status vs With the model" |
| Map-style drone orbit (slow rotate and tilt on a 3D screenshot, zoom to labels) | `3d-deploy-matched.png`, `operations-overview.png`, `image125.png` |
| Counter/number pop over a dimmed image | problem stats on `image6.png`; 93% over the map-match image; 1.82× over a VLM frame |
| Hop animation: dots jump phone to phone (7 hops), each hop a short camera jolt | BitChat range; then the "small range → big range" LoRa zoom-out the owner asked for in 1.md |

### Suggested shot layouts per module
- **Problem (0:00–0:15):** full-bleed `image6.png`, slow push-in. Stat cards (6,444 · 75% → 5% · 30% of 42,747 towers) slam in one by one. End with a glitch to black: "the network goes first".
- **Gap:** a WAN / MAN / LAN / LAST MILE stack from slide_04, each layer flipping to a red "DOWN", ending on "Control room goes blind".
- **Product reveal:** INDRADHANU logo, then zoom out to `image29.png` system flow with the camera tracing arrows 1 → 7.
- **BitChat:** phone mockup with the `95fe6ccb` screenshot. The camera follows a message dot through 7 phones, then the "Reached responder, 2 hops ✓" chip pops.
- **LoRa:** rebuilt slide_13 hardware path as animated cards. A range circle grows from ~100 m to the km-class.
- **AI surveillance:** monitor frame playing `flood_annotated_ours.mp4` at 0.5×. Zoom onto the SCENE caption and "why: 4 new/moved actor(s)".
- **Low-compute VLM:** bars from slide_12 animating 60.4 s → 33.1 s, with the VLM frame blurred behind them.
- **Drone swarm (simulated):** orbit on `3d-deploy-matched.png`, cut to `operations-overview.png`, then zoom into the live log line "D01 simulated first_aid delivery".
- **Map matching:** query tiles fly in rotated, snap onto `02_0_matches_image.png`, then the green footprint draws on `01_0_localized.png`. Pop "93% · 0.46 px · ~2 s CPU".
- **DisruptionOps:** dive into `image143.png`, with the camera following the WORLD CHANGED → REPLAN loop. Cut to the slide_17 and slide_18 tables with numbers counting up.
- **Ledger:** blocks chain together (SHA-256 → ECDSA → merge), built from the slide_20 text.
- **GTM / feasibility / end:** a fast montage of slides 23–24 cards, ending on the slide_25 tagline.

## J. Scenario explainers with `mromidev/claude-animated-shorts`

Source: https://github.com/mromidev/claude-animated-shorts. It is an MIT-licensed Claude skill that makes 55–70 s vertical animated story shorts: 2D characters in a 3D world, ink outlines, lens blur, gliding cameras, synthesized SFX and a score. It renders with three.js inside Remotion (needs Remotion + `@remotion/three`, Node, Python 3, ffmpeg). Contents:
- `SKILL.md`: the pipeline
- `templates/bridge/`: world, characters, camera
- `templates/audio/`
- `templates/scripts/`: stills and QA helpers
- `references/STYLE_BIBLE.md`

The README says the reference frames are for style study only.

**How it fits this film:**
- Use it only for the two scenario vignettes the owner describes in 1.md, about 10–15 s each, so the main explainer stays product-led.
  1. **"Someone has a phone":** a person stranded by a rising flood taps SOS. The message hops between phones (BLE) and reaches an ambulance crew; a drone is sent ahead to brief them.
  2. **"Nobody has a phone":** the drone swarm sweeps the flooded ward, a survivor is spotted, a supply drop happens, and help is dispatched. Label this one simulated.
- The repo renders **vertical 540×960 / 9:16**, while our explainer is 16:9. Either change the Remotion composition to 1920×1080, or render vertical and place it in a 16:9 frame with a blurred background.
- This workspace already renders with HTML `seek(t)` + Playwright + ffmpeg (`D:\video-1\README.md`). The Remotion clips would be rendered separately and cut in as MP4s.
- Match the deck palette (light background, navy/blue/teal/purple, red only for emergencies) rather than the repo's painted-town colours, so the vignettes don't clash with the UI shots.
- The repo's own note applies: write our own story, characters and voice, and use its references only for the look.
- I did not clone or install the repo. That would mean writing outside `docs\` and installing Remotion, which was not part of this task.
