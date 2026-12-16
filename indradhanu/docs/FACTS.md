# INDRADHANU: fact sheet for the explainer video

**Rules.** The deck `INDRADHANU_2026_updated.pptx` is the primary source for numbers. Deck citations use the rendered PNG, e.g. `deck slide_07` = `D:\video-1\indradhanu\research\deck_slides\slide_07.png`. Page numbers printed on the slides differ from the file order and are given as "p.10". Text was cross-checked with `D:\video-1\indradhanu\_deck_text.txt`. One mismatch: the text block `slide5.xml` repeats the DisruptionOps text of slide 15, but the rendered `slide_05.png` is the "INDRADHANU - SYSTEM FLOW" diagram.

**Path short forms:**
- `KH` = `D:\kurukshetra_hackathon`
- `DS` = `D:\drone-f\drone_swarm`
- `MM` = `D:\map_matching-`
- `DOPS` = `D:\video-1\indradhanu\research\repo_dops`
- `ARGUS` = `D:\video-1\indradhanu\research\repo_argus`

**Conflict markers:**
- **⚠ conflict**: sources disagree; the value marked **(deck)** is the one the deck uses.
- **⚠ deck-only**: no repo file states the number.

---

## 0. Name, tagline, framing
- Product name: **INDRADHANU**. Subtitle: "Offline First Agentic Search, Rescue and Communication System" (deck slide_01).
- Closing line: "When the network falls, help still finds the people who need it." (deck slide_25)
- System-flow diagram (deck slide_05): 1. ANY SIGNAL IN → 2. EDGE AI · OFFLINE → (BitChat mesh + LoRa) → 3. AGENTIC DASHBOARD → 4. POLICY GATE (LANGGRAPH) → 5. EXECUTION → 6. OFFLINE MESH DELIVERY → 7. HELP REACHES PEOPLE.
  - Branches: 8. OFFICER APPROVAL, and "REPLAN & RETRY: water rising · road blocked · unit full".
  - Footer pillars: OFFLINE FIRST, MESH + LoRa, AGENTIC AI, AUDIT TRAIL.
  - Dashboard tiles: VERIFY, PRIORITISE, FORECAST, SIMULATE, ALLOCATE, ROUTE, with "One brain for every signal".
- Theme and modes. Every module slide has a badge: OFFLINE (BitChat, surveillance, VLM, map matching), OFFLINE + IoT (LoRa, drone drops, ledger), ONLINE (DisruptionOps), REPLAY (scenarios).
- "Every Signal In, Every Action Out" hub slide (deck slide_06, p.03).
  - Intake groups: PEOPLE & PHONES, AI SURVEILLANCE, AERIAL & SPACE, IoT & FIELD SENSORS, FORECASTS & FEEDS, AGENCIES & NETWORKS.
  - Hub: "DASHBOARD · Agentic orchestration · DisruptionOps".
  - Outputs: RESOURCE ALLOCATION, ROUTING, ALERTS & GUIDANCE ("Guidance in 3 languages"), SHELTER & RELIEF, AGENT SIMULATION, GOVERN & COORDINATE.
  - Legend: "Built & demoed" / "Ready to plug in".
- Owner's pitch notes (D:\video-1\indradhanu\1.md). These are framing only and contain no numbers to use. Points made:
  - Pune dam releases happen every year, with about 5–10 deaths and 100–200 people displaced (owner's oral estimate, unsourced).
  - The Nepal flash flood.
  - "control room has gone blind".
  - Two scenarios: (a) a person with a phone presses SOS; (b) nobody has a phone, so the drone swarm finds people.
  - The hardware takes range "from 10 m to 10 km". He suggests animating small range growing to big range. The deck says km-class, 2–5 km in cities.
  - Messages can carry text, location, photos and audio.
  - Use cases: disaster authority, NDRF, floods, war, campuses, industry, forests.

## 1. Problem (deck slide_02, p.02; sources as printed on the slide)
Slide title: "The Problem: Disasters Outrun Rescue". Banner: "WHEN CLIMATE EXTREMES HIT, THE NETWORK GOES FIRST".

| Number | Claim | Source on slide |
|---|---|---|
| **6,444** | deaths from forces of nature in India in 2023 (8,060 in 2022) | NCRB ADSI, via Down To Earth |
| **270 of 273** | days hit by extreme weather Jan–Sep 2025 (242 in 2022), 4,064 deaths | CSE, State of Extreme Weather 2025 |
| **75% → 5%** | survival of people pulled out on day 1 vs day 4, 1995 Kobe quake | Kobe Fire Bureau data (reported) |
| **30%** of 42,747 cell towers down | Chennai, Cyclone, Dec 2023 | TN Chief Secretary, Business Standard |
| **66%** of 1,761 telecom sites down after two days of rain | Chamba, Himachal, Monsoon, Aug 2025 | HP govt data, The Statesman |
| **~400** people stranded; supplies carried in on foot | Gangotri, Uttarakhand, flash flood, Aug 2025 | Times of India |
| **7 towers** damaged; fibre link to the border cut | Rasuwa, Nepal, Bhotekoshi flood, Aug 2026 | Ratopati |
| **465** GPS jamming and spoofing incidents | Amritsar & Jammu, Nov 2023 – Feb 2025 | Lok Sabha reply, MoCA (Mar 2025) |

- Slide closer: "Rescue needs eyes, location and contact in the first hours, exactly when the network is gone."
- News-collage slide (deck slide_03, image-only). It shows real headlines:
  - Ratopati, "Nepal Telecom Services Disrupted by Flood Damage in Rasuwa and Nuwakot"
  - DoT, "Intra Circle Roaming in Jammu & Kashmir, Assam and Nagaland…"
  - TOI, "CS reviews fast-track restoration of telecom services"
  - TNN, "Blocked roads delay power restoration work in Panshet, Tamhini villages"
  - PR Newswire, Indus Towers

## 2. Gap (deck slide_04, p.04)
- Title: "The Gap: Networks Fail First". Banner: "COMMUNICATION COLLAPSE".
- Every network layer is shown as DOWN:
  - WAN (Internet backbone): "Fibre cut, towers down"
  - MAN (City network): "Power out, backhaul lost"
  - LAN (Local Wi-Fi & CCTV): "Cameras record, nobody sees"
  - LAST MILE (Phones): "No signal, GPS jammed"
- Result: **"Control room goes blind"**.
- TOOLS IN USE TODAY, each with its "But:":
  1. CCTV + cloud analytics: needs an uplink; footage is reviewed after the fact.
  2. Phone apps & WhatsApp: need towers; silent when the network drops.
  3. GPS tracking: jammed or denied (465 cases).
  4. Walkie-talkies & ham radio: voice only, with no photos, no location and no record.
- THE MISSING LINK: "Detection, location and messaging that keep working with zero network."

## 3. BitChat mesh (deck slide_07 p.10, slide_08 p.11)
- Title: "BitChat Mesh: Every Phone Is a Relay". Subtitle: "When towers fall, messages hop phone to phone and confirm who received them."
- 5 steps (slide_07):
  1. **SOS**: "Civilian taps SOS: message + GPS tag"
  2. **HOP**: "Encrypted BLE hops, up to 7 phones"
  3. **ROUTE BY ROLE**: Civilian · Ambulance · Fire · Gov
  4. **RECEIPT**: "Reached responder, 2 hops ✓"
  5. **COORDINATE**: "Offline map of incidents + verified shelters"
- Chips: "No accounts · no SIM · no internet", "Noise end-to-end encryption", "Camera alerts arrive as photo + description", "Shelters verified only if signed by a Gov phone".
- **TTL 7 hops.** Deck slides 07, 08 and 23. In code, `MESSAGE_TTL_HOPS: UByte = 7u` (KH\src\bitchat-android\app\src\main\java\com\bitchat\android\util\AppConstants.kt:10).
- **Roles.** `CIVILIAN(0x01), AMBULANCE(0x02), FIRE(0x03), GOV(0x04)` (KH\src\bitchat-android\...\model\Role.kt). The deck calls the role field a "1-byte role tag" (slide_08). DOPS\docs\OFFLINE_MESH.md also lists a "Command" role.
- **New packets.** "ACK 0x23 · SHELTER 0x24 · Backward compatible with stock BitChat" (slide_08). In code (KH\...\protocol\BinaryProtocol.kt):
  - `ACK(0x23u)`: "Delivery confirmation for broadcast messages"
  - `SHELTER(0x24u)`: "Shelter-registry gossip entry"
- **Receipt UI.** ⚠ conflict.
  - **(deck)** slide_07: "Reached responder, 2 hops ✓".
  - In the app: header "Reached:", then `<peer> (2 hop) ✓` (KH\...\ui\MessageComponents.kt:1049-1060), plus "Delivered to X/Y" (model\BitchatMessage.kt:47).
- **Other app strings.**
  - "N phones in range. Messages hop phone to phone." (ui\home\HomeChrome.kt:219)
  - "Accept camera alerts" (vlm\VlmSettingsSheet.kt:92)
  - Home: SOS / Report / Map / "Places · 15"; "Nearby · 1 person in range" (KH\image.png)
- **Encryption.** "Noise XX encryption" (slide_08). Code: "Noise Protocol (XX pattern, X25519 + ChaCha20-Poly1305)"; channel passwords use Argon2id + AES-256-GCM (KH\src\bitchat-android\README.md).
- **Image size.** ⚠ conflict.
  - **(deck)** "Images shrunk to ~80 KB for fast hops" (slides 08 and 09).
  - KH\README.md: "about 5–8 KB (360 px JPEG)".
  - KH\src\ai-surveillance\core\mesh_alert.py:61: `target_kb=4.0`, max 360 px.
  - core\bitchat.py:38: 640 px at q70.
- **Bridge chain** (slide_08):
  1. Edge node (AI): "Detects and describes; frame shrunk to ~80 KB", sent over "HTTP :8765 over local hotspot".
  2. Bridge phone: "Camera API · 5 s rate limit · silence switch". Code: `rateLimitMs = 5000` (vlm\VlmSettingsManager.kt:18). ⚠ The ai-surveillance README says 5.5 s.
  3. BLE mesh: "Noise XX encryption · TTL ≤ 7 hops · de-duplication · 1-byte role tag".
  4. Responder phones: "Role filter · ACK path cache · shelter registry · offline OSM map".
  5. Civilization Bridge → HQ: "Posts incidents + shelters as JSON (bitchat.civ.sync/v1), optional Tor". Code: SyncBundleBuilder.kt:65. Server: `/api/v1/mesh/inbound` (DOPS\docs\OFFLINE_MESH.md).
- **Phone API:** `POST /send/text`, `/send/image`, `/send/analysis`, `GET /status` (KH\src\bitchat-android\README.md). BLE fragments are about 469 bytes (KH\README.md).
- **Range.** "Up to 7 hops · several hundred metres", "~10–100 m" per hop (BLE range per Bluetooth SIG). Past the BLE chain, "LoRa: km-class · 2–5 km in cities · 15 km+ in the open" (Semtech) (slide_08).
- **Code size:** "~3,650 lines of Kotlin added" (slide_08). ⚠ deck-only; the sub-agent did not verify it with git.
- **Mesh packet format to HQ:** `IDX1|type|json|hmac16`. Inbound types: R report, S sensor, F field, H heartbeat, K ack. Outbound types: A alert, D dispatch, C cancel, B road closed (150 m). Signed with `MESH_HMAC_KEY`. Unsigned citizen packets cannot auto-dispatch (DOPS\docs\OFFLINE_MESH.md).

## 4. LoRa / IoT hardware (deck slide_13, p.12)
- Title: "IoT + LoRa: Hearing Survivors Under Rubble". Subtitle: "Low-power sensor nodes catch tapping, gas, heat and collapse — and report from km away."
- Steps:
  1. SENSE: "Tapping, sound, gas, heat and shock"
  2. SCORE: "Node flags fire, collapse or a trapped person"
  3. SEND: "LoRa 433 MHz, SF9 / BW125, every 2–5 s"
  4. BRIDGE: "Gateway → BitChat mesh (offline) or DisruptionOps API (online)"
  5. ACT: "Incident on the map with sensor evidence"
- **Parts** (slide_13):
  - Field node: Arduino Uno + SX1278 Ra-02.
  - Sensors: Tapping = piezo disc · Sound · Gas = MQ-2 · Air = MQ-135 · Heat = DS18B20 · Shock = MPU-6050.
  - Gateway: Uno + SX1278 on edge server USB.
  - Mesh link: `lora_mesh_link.py` (offline or online), going to a BitChat phone (offline path) or the HQ API in DisruptionOps (online path).
  - The repo adds a tilt switch SW-520D, optional PIR, LED and LCD. The mic is KY-037/038 (DOPS\docs\IOT_LORA_SETUP.md).
- **Numbers:**
  - **6 sensor types per node**: tapping · sound · gas · air · heat · shock (slide_13).
  - **12–15 h on a 10,000 mAh power bank (~360 mA)** (slide_13). Repo: about 360 mA steady and about 430 mA peak. MQ-2 draws about 150–160 mA, MQ-135 about 150 mA, the Uno about 45 mA, and the SX1278 about 60 mA while transmitting (DOPS\docs\IOT_LORA_SETUP.md).
  - **≈₹2k per node (approx.)** (slide_13, slide_23). ⚠ deck-only; the repo has no BOM prices.
  - **Range: "km-class"**, against about 100 m per BLE hop. "Semtech: 2–5 km in dense cities, 15 km+ in the open" (slide_13). The repo gives no measured range; OFFLINE_MESH.md says "hundreds of metres to kilometres".
- **Radio settings.** ⚠ conflict.
  - **(deck)** "SF9 / BW125, every 2–5 s".
  - `field_node.ino` / `gateway.ino`: SF9, 2 s.
  - The current `DOPS\hardware\lora\node\node.ino`: SF7, 5 s.
  - All versions: 433 MHz, BW 125 kHz, sync 0xA5, 14 dBm.
- **Packet:** `NODE|seq|up|mq2|mq135|temp|tilt|gyro|vib|mic|piezo|knocks|tiltsw|pir|sim`. The gateway prints `RX|<packet>|rssi|snr` (DOPS\hardware\lora\node\node.ino, gateway.ino).
- **Scoring** (DOPS\docs\IOT_LORA_SETUP.md):
  - Each node learns its own baseline from its first ~15 readings.
  - Escalation needs 2 readings in a row.
  - Gas/heat ≥70% is filed as fire.
  - Structural ≥70% is filed as collapse.
  - Human ≥65% together with hazard ≥40% gives "possible person in a hazardous spot".
  - Cooldown is 10 min per node.
- **Safety label:** "Simulated channels flagged — never raised as real incidents" (slide_13). The repo flag that overrides this is `IOT_ESCALATE_SIMULATED=1`.
- **Bridges:** `lora_bridge.py` posts to `/api/v1/iot/observations` and keeps an offline backlog in `lora_bridge_backlog.jsonl`. `lora_mesh_link.py` joins two BitChat meshes over LoRa (DOPS\hardware\lora\).

## 5. AI surveillance (deck slide_09 p.06, slide_10 p.07)
- Title: "AI Surveillance: Any Camera, First Responder". Subtitle: "From a camera frame to a phone alert in seconds with no internet."
- Scenario: "2 a.m., flooded underpass: a person collapses and nobody is watching the CCTV wall."
- Steps:
  1. SEE: Webcam, CCTV, drone or RTSP feed.
  2. DETECT: "YOLOv8 + ByteTrack track every person".
  3. JUDGE: "Rules flag fire, fall, fight, crowd, abandoned bag".
  4. EXPLAIN: "Qwen2.5-VL writes what it sees".
  5. ALERT: "Photo + description to phones over the mesh".
- Sub-captions: "Skips static frames", "Every frame", "Fall: flat within 1.5 s", "4-bit · ≈2.3 GB VRAM", "Photo ≈80 KB, then text".
- Use cases: flood watch at underpasses; collapse & fire spotting; crowd-crush early warning; lost-person re-identification.
- **PROOF** (slide_09):
  - **8 live detectors**. ⚠ KH\docs\notes\PROGRESS.md says "All 6 detectors".
  - **18–25 FPS on a 6 GB GPU (demo laptop)**. ⚠ PROGRESS.md: 15–20 sustained.
  - **~2 s to detect, 10–15 s to describe**. ⚠ KH\README.md: "about 4–6 s… (it was 15.6 s before)" with the CUDA-graph decoder at 37–45 tokens/s. Flood runs measured mean 4.05 s (base) and 5.40 s (QLoRA) (KH\docs\results\*_summary.txt).
  - **116 logic tests pass**. Footnote: "116 of 129 unit tests pass in our run; 13 need model downloads." Measured on an RTX 4050 laptop GPU (6 GB).
- **Architecture** (slide_10). Subtitle: "Cheap layers run on every frame; the VLM wakes only when something happens."
  - Inputs: Webcam / Video file / RTSP stream.
  - Motion gate: "Skips static frames". Frame router: "Per-stage cadence".
  - Cadence per model:
    - YOLOv8n + ByteTrack: every frame
    - Pose (YOLOv8n-pose): every 3rd
    - Face (SCRFD + FAISS): every 8th
    - Re-ID (OSNet): every 15th
    - Fire/smoke (D-Fire): every 15th
  - Event rules: fall · fight · fire · smoke · phone · smoking · crowd · object left.
  - Escalation gate: "Confidence ≥ 0.3 or every 15 s". ⚠ The ai-surveillance README says "Every ~30 seconds (or immediately on FIRE/FALL/FIGHT)".
  - VLM: **Qwen2.5-VL-3B, 4-bit NF4**.
  - Evidence log: "SQLite + keyframes + 5 s clips".
  - BitChat bridge: "HTTP :8765, photo then description".
  - Compute: "Detectors ≈ 70–100 MB VRAM", "VLM ≈ 2.3 GB VRAM (4-bit)", "Fits a 6 GB edge GPU", "Failing stage switches off, run continues".
  - Tech stack: Python, Ultralytics YOLOv8, ByteTrack, ONNX Runtime, InsightFace, FAISS, Qwen2.5-VL, SQLite.
- **VRAM.** ⚠ conflict: **2.3 GB (deck)** vs 2.25 GB (KH\README.md) vs about 2.5 GB (KH README troubleshooting section).
- **Set-of-Mark.** "Detector boxes are drawn and numbered on the frame, so the description can refer to 'person 2'" (KH\README.md).
- **Detector details** (KH\docs\notes\PROGRESS.md, KH\src\ai-surveillance\README.md):
  - D-Fire: 4,306 images, mAP50 0.754.
  - Gathering: 3+ people within 150 px.
  - Object-left: stationary for more than 30 s.
  - OSNet-x0.25 Re-ID: 512-dim embeddings, match threshold 0.65.
- **Flood demo** (KH\docs\results\flood_annotated_ours_summary.txt). Input: a 10.8 s phone clip of people on a flooded bridge, 396×480, 325 frames.
  - 10 VLM decisions: full=5, region=4, skip=1.
  - Image tokens 1,372 vs 2,380 (**42% saved**).
  - Overall rating "High".
  - Quote at t=2 s: "The floodwater is flowing rapidly, covering the lower half of the bridge and road… People are running along the road".
  - Per-person line: "P5 (track 39): swept_away / moving down / risk high".
  - QLoRA run quote: "Fast, turbulent brown floodwater is rushing past a long bridge that is partly washed over, and two people are crossing the bridge on foot."
- **On-screen overlay in the flood video** (media\kh_video\flood_annotated_ours.mp4, frame at 3 s):
  - "det fps=35.1 VLM s/call=4.0"
  - "REGION CALL: 19.7% px 42 tok… kv_reuse=True cuda_graph 42.6 tok/s"
  - "why: 4 new/moved actor(s)"
  - SCENE text with per-person risk, e.g. "P3 in_water walking up risk:medium"
  - "sensor: FLOOD water 82% of view, 33% moving"
- **Alert formats** (KH\src\ai-surveillance\README.md):
  - "🆘 [FALL] 15:43:22 — Person id:1 has fallen"
  - "🔥 [FIRE] … Fire detected in camera view"
  - "👥 [GATHERING] … 4 people gathered"
- **Keyframes logged** (KH\src\ai-surveillance\data\keyframes): 781 total. PHONE 337, SMOKE 191, FLOOD 167, FIRE 81, FALL 5.

## 6. Low-compute VLM (deck slide_12 p.08; ARGUS)
- Title: "Low-Compute VLM: Same Insight, Less GPU". Subtitle: "Token pruning, 4-bit weights and event gating cut GPU time per camera-hour."
- Setup: "Measured on NVIDIA T4 · Qwen2.5-VL-3B · 100 frames (120 s)". Repo: 120.3 s, 3,610 frames at 30 fps, 442 tokens per frame (391 visual + 51 text) (ARGUS\results\benchmark_results.json; ARGUS\presentation\SLIDES.md).

| Metric | Baseline | Optimized (deck) | Repo config behind the optimized number |
|---|---|---|---|
| Context tokens | 44,200 | 28,605 (**−35%**; repo 35.28%) | both pruned configs |
| Visual tokens | 39,100 | 23,505 (**−40%**; repo 39.88%) | both pruned configs |
| Prefill latency | 60.4 s | 33.1 s (**1.82× faster**) | FP16 + pruning ("speed config"), 33.14 s, peak 9.91 GB |
| Peak VRAM | 10.91 GB | 9.45 GB (**−13.4%**) | INT8 KV cache HQQ ("memory config"), prefill 78.06 s = 0.77× (slower) |

- ⚠ The two "optimized" bars come from two different configs. Do not narrate "1.82× faster AND −13.4% VRAM" as one setting (ARGUS\README.md §2).
- How it works (slide_12):
  1. Frame gating: skip frames that did not change.
  2. Temporal token pruning: drop patches unchanged since the last frame (cosine ≥ 0.98).
  3. 3D-RoPE realignment: positions stay correct after pruning.
  4. INT8 KV cache (HQQ): for memory-capped edge GPUs.
  5. 4-bit NF4 weights: ≈7 GB → 2.3 GB, which fits a 6 GB edge GPU.
- Tests: **31/31 tests pass** (slide_12; ARGUS\README.md: "31 passed in 3.80s").
- **GPU time per camera-hour 0.50 → 0.28 GPU-hours (prefill), −45%** (slide_12, slide_23 "−45% GPU time"). ⚠ deck-only; derived from 60.43/120.3 and 33.14/120.3.
- **Cloud estimate:** AWS g4dn.xlarge (one T4), on-demand $0.526/h, us-east-1 list price, giving **≈$0.26 → $0.15 per camera-hour, prefill only** (slide_12). ⚠ deck-only, and labelled an estimate.
- Edge: "No cloud bill, just power · RTX 4050 (6 GB): 10–15 s per VLM pass, team-measured" (slide_12).
- NF4 2.3 GB is not in the ARGUS repo. It is the team's RTX 4050 measurement from the KH system. The ARGUS repo gives FP16 weights as about 7.5 GB (ARGUS\README.md §3).
- Other repo facts:
  - The KV cache at 44k tokens is about 3.4 GB.
  - A single image saves only 0.013 GB (0.2%) with quantization, so "quantization only matters at scale".
  - A 5% minimum keep ratio applies.
  - Sources: ARGUS\README.md §3 and §8.

## 7. Drone swarm (DS; deck slide_06 "Drone swarm (simulated)")
- It is a "Pune/PCMC flood and fire operations simulator": a 3D map viewer, "1–100 modeled drones", ground response from real PCMC units, random scenarios and a two-way WebSocket. It is "a kinematic mission demonstrator" (DS\README.md). People are scenario state; the drones do no camera recognition (DS\docs\implementation\HANDLED-CASES.md §3).
- Browser title: "DisruptionOS · Disaster Operations". Header: "Disaster response" with the "Simulation" label (DS\web\ops\operations.html).
- **Fleet sizes.**
  - UI options: 5 / 10 / 20 (default) / 25 / 40 / 50 drones (operations.html).
  - The protocol accepts 1–100 (DS\docs\implementation\websocket-protocol.md).
  - 9 end-to-end replays used 50 drones (DS\docs\implementation\validation.md).
  - Legacy PyBullet version: 12 Crazyflie drones (DS\legacy\pybullet\results\disaster-validation.json; DOPS\docs\DRONE_SWARM.md).
- **Scenarios** (exact UI names, operations.html):
  - Pune district: "Rooftop flood rescue", "Critical medical supply", "Bridge evacuation", "Dock fire response".
  - PCMC region: "PCCOE Pawana night flood", "PCMC random incidents".
- **Logic** (HANDLED-CASES.md):
  - Drone and ground agency are dispatched in the same pass.
  - The bid is ETA + energy share. A stocked, matching payload drone beats a nearer drone.
  - Briefing refreshes about every 4 sim-s.
  - Drone recalled after ground handoff.
  - Energy rule: required Wh = route m × 0.018 + 7 Wh work + 22 Wh reserve.
  - Faults: crash, battery, link loss.
  - Search: 100 m probability grid, Voronoi zones, boustrophedon sweep.
  - Dock fire: `DOCK_DISPATCH_CAP = 3` airborne at a time.
  - Ground units: 32 real PCMC `PC-*` units, for example "PC-FIRE-01 left Pradhikaran stn, Nigdi".
- **Coordination modes:** Central / Decentralized (CBBA over a simulated mesh radio) / Orchestrated (waits for DisruptionOps `assign`) (DS\docs\DECENTRALIZED.md). ⚠ CAPABILITIES.md and STATUS-AUDIT.md still call CBBA "planned".
- **What the viewer shows** (operations.html; screenshots):
  - Sidebar "Operations", with tabs Mission | Incidents | Fleet | Response.
  - Metrics: "People assisted", "Open incidents", "operational aircraft".
  - "Incident queue" (e.g. "Families stranded on a rooftop · 7 people · responding").
  - "Drone fleet" with "avg. charge".
  - "Simulate an issue": Low battery / Link loss / Crash.
  - "Ground response".
  - Camera: Overview / Top / Follow / Focus.
  - Layers: Routes, Search map, Coverage, Wards, Traffic, Mesh, Labels, Buildings, Roads.
  - "Live log" with filters All / Swarm / Agencies / Command / Decisions / Alerts / Reports.
  - Map key: "Scanning footprint", "Delivering footprint", "Signal cloud (SOS, briefing, dispatch…)", "Person waiting for help", "Evacuated", "Flood zone", "First aid drone", "Food drone", "Medical drone".
- **WebSocket:**
  - Address `ws://localhost:8787/ops/ws`, protocol `disruptionops.swarm.v2`.
  - Snapshots go out 10 times a second.
  - Message types: snapshot / command / ack.
  - Signal kinds: sos, dispatch, arrival, briefing, ack, recall, supply_request, resource_request.
  - The command dedup cache holds 2,000 entries.
  - Sources: DS\docs\implementation\websocket-protocol.md; DS\docs\CAPABILITIES.md.
  - The legacy swarm streamed at about 12 Hz over a Cloudflare tunnel (DOPS\docs\DRONE_SWARM.md).
- **Tests.** ⚠ conflict: 83 (validation.md, 10 Oct) vs **211, all pass** (DS\docs\STATUS-AUDIT.md, 11 Oct, the latest). Plus 20 client acceptance checks; browser run with 50 drones and 0 JS errors (browser-results.json).
- **Performance:**
  - 100-drone fleet: 6.693 ms mean, 18.131 ms p95.
  - Dense stress with about 90 airborne: misses the 100 ms budget in 10 of 100 samples.
  - Source: validation.md.
- **Prepared world:** 1,175 buildings, 330 roads (DS\docs\implementation\acceptance-results.json).

## 8. Offline map matching (deck slide_11 p.09; MM)
- Title: "Offline Map Matching: Where Is This Photo?" Subtitle: "Locates a drone or phone image on preloaded satellite tiles — no GPS, no internet."
- Steps:
  1. Capture: drone or phone photo, any rotation & scale.
  2. Match: "8,000 SIFT features vs 20 geotagged tiles".
  3. Verify: "RANSAC + gate: ≥8 inliers, ≤4 px error".
  4. Locate: "Tile, lat/lon, footprint polygon → geo-tag the alert".
- Code (MM\localization.py):
  - `SIFT_create(nfeatures=8000)`
  - FLANN kNN with Lowe ratio 0.75
  - RANSAC with a 4 px threshold
  - Accept if inliers ≥8, ratio ≥0.25 and median error ≤4
- **93% exact tile (56 of 60 test photos)** (slide_11; MM\results\evaluation.json: correct 56, total 60).
- **0.46 px mean corner error (max 0.9 px)** (slide_11; computed from evaluation.json: 0.4634 mean, 0.8985 max).
- **~2 s per query on a 4-core CPU**, "Light: CPU only" (slide_11). ⚠ deck-only.
- **≤2.5% wrong** under blur, low light and JPEG: "abstains instead" (slide_11).
- Robustness probe, 40 queries each, exact-tile rate (slide_11, deck-only, "run by us"):

| Condition | Exact-tile rate |
|---|---|
| Baseline | 85% |
| Low light | 85% |
| JPEG q25 | 85% |
| Noise | 82.5% |
| Blur | 77.5% |
| Half res | 80% |
| Tilted | 55% |

- Next step for tilted views: "DINOv2 shortlist + learned matcher". The repo already has an optional `USE_DINO=1` shortlist (MM\README.md).
- The 85% probe baseline and the 93% figure come from different query sets.
- The test queries are random crops of 25–50% of a tile, rotated 0–360° and scaled 0.65–1.5×, cut from the same tiles (MM\localization.py `make_query`).
- **REST API + web UI** (MM\API.md, MM\app.py):
  - `GET /api/v1/health`, `GET /api/v1/dataset`, `POST /api/v1/localize` (multipart field `query`).
  - Datasets: vit, pccoe, phaltan.
  - Optional `INDRADHANU_WEBHOOK_URL` posts each result to the command centre.
  - UI headline: "Find where your patch belongs." Panels: "Query patch", "Retrieved source image", "Localized footprint in source", "Verified feature correspondences".

## 9. Drone supply drops, simulated (deck slide_14 p.13)
- Title: "Drone Supply Drops: Simulated Delivery". Subtitle: "Plans which drone carries what to which shelter — validated in simulation first."
- Steps:
  1. NEED: "SOS + shelter registry: water, meds, food"
  2. PLAN: "Nearest stock, payload & battery limits"
  3. FLY: "Route around blocked zones"
  4. DROP: "Geo point from offline map / map matching"
  5. CONFIRM: "Receipt over mesh, stock updated"
- Labels: "Status: simulation (prototype)", "Plugs into shelter registry + mesh receipts", "Next: field test with a payload drone".
- Repo logic (DS\docs\implementation\HANDLED-CASES.md §6, §14):
  - A drop happens only if the payload matches an outstanding need and stock remains; `payload_stock` then decreases and the incident stays open.
  - After 8 sim-s with no stock, the drone returns to reload.
  - A new launch for a missing supply waits a 20 s cooldown.
  - Payload drone types: First aid / Food / Medical.
- "A recorded drop is simulator evidence, not a verified real delivery" (HANDLED-CASES.md §6).

## 10. DisruptionOps control room (ONLINE; deck slide_15 p.15, slides 16–19, 21, 22)
- Title: "When the Internet Returns: DisruptionOps". Subtitle: "Agents verify, prioritise and dispatch — then send orders back over the mesh."
- **6 steps** (slide_15), with "re-plan whenever anything changes":
  1. Report: from any channel
  2. Understand: trust + clustering
  3. Score the zone: needs vs free units
  4. Check authority
  5. Solve (CP-SAT): real travel times
  6. Dispatch: app + mesh
- The README uses different step names: Ingest, Understand, Model the zone, Check authority, Allocate, Act (DOPS\README.md).
- **LangGraph agent graph** (slide_15): Situation (triage + parallel sensing) → Operations (needs per zone) → Planning (CP-SAT dry run, validated) → Command (Commander, ≤ 6 tool calls) → Policy gate / officer approval, with outcomes Auto-issue → dispatch, Officer approval, or Hold.
  - The agentic-orchestration diagram (slide_21 p.16) uses: 1. TRIAGE, 2. SITUATION, 3. PLAN — DOMAIN AGENTS (LOGISTICS, RESCUE, MEDICAL), CP-SAT OPTIMISATION, VALIDATE, VALID?, 4. GOVERNANCE (AUTO / HUMAN APPROVAL), 5. DISPATCH, 6. OBSERVE, and the loop "WORLD CHANGED" → REPLAN.
  - In code (DOPS\backend\app\agents\graph.py) the node names are triage, command, sense ×N, assess, aerial, domain, optimise, validate (MAX_ATTEMPTS=3), policy_gate, human_approval, dispatch, held, observe. Situation/Operations/Planning/Command are group names, not code names.
  - Commander limits: `MAX_STEPS = 6`, `MAX_SECONDS = 45` (DOPS\backend\app\agents\commander.py).
  - ⚠ DOPS README says LangGraph was removed; graph.py uses it optionally.
- **"No model ever produces a number"** (slide_15):
  - "Trust = six-component arithmetic"
  - "Allocation = OR-Tools CP-SAT"
  - "LLM = writes prose only"
- **Policy gate:** "Nothing issues because a model was confident · Exact-match delegation clause → auto-issue · Otherwise an officer approves · Every step in an append-only event log" (slide_15). Example clause: "PMC DMP 2023 cl. 6.1" (DOPS README).
- **Intake:** "Six intake channels, one door" and "10 calls → 1 incident" (slide_15). The README lists the channels as citizen app, field crew, partner agency API, store-and-forward / mesh, sensor feeds and simulator.
- **Trust score, six components** (DOPS\README.md):

| Component | Weight |
|---|---|
| Source credibility | 0.22 |
| Reporter history | 0.18 |
| Location plausibility | 0.18 |
| Corroboration | 0.22 |
| Evidence (photo) | 0.10 |
| Anomaly | discount ×(1 − 0.70·anomaly) |

  - Routing: ≥0.72 auto_confirmed, ≥0.35 needs_corroboration, under 0.35 quarantined.
  - A newer log-odds fusion model exists (DOPS\docs\TRUST_FUSION.md): confirmed ≥85%, dispatch floor 30% for life-safety categories.
- **Re-planning benchmark:** "18.2% → 16.4% unmet demands (sim)" (slide_15). Setup: "synthetic city, 5 seeds, 25 units, 385 demands, 180 sim-minutes".
  - Repo: 70/385 → 63/385 uncovered, "10% fewer"; p90 commit time 47.3 → 39.8 min (−16%) (DOPS\README.md).
  - ⚠ "25 units" is deck-only; the README says "one third of the fleet". ⚠ The README also notes arrival p90 got worse: 71.0 → 107.5 min (+51%).
- **Live URL:** **distro-ruddy.vercel.app** (slide_15). Admin view at `/admin`, citizen portal at `/citizen` (slide_19, slide_25). API: disruptionops.onrender.com/api/v1 (DOPS\README.md).
- **Surge ladder** (slide_16 p.15A; DOPS\backend\app\surge\service.py):

| Level | Name | Who / what |
|---|---|---|
| 0 | Normal | Ward office · routine dispatch |
| 1 | Strained | Municipal · triage life-safety ×2, rationing, redistribution |
| 2 | Mutual aid | District · Red Cross, volunteers, SDRF: aid arrives as real units |
| 3 | Surge shelters | State · schools, hotels, host families; convoys |
| 4 | Declaration | National · NDRF, Army, helicopters; an officer approves |

  - Largest held-out flood, 40% of the fleet on shift: **4** ladder level reached · **22** aid units arrived · **0** shelters overfilled (slide_16).
  - Thresholds: strain at 0.80 utilisation, surge at 0.90 (service.py).
  - Unmet-need example: "No mass-transport unit could reach this ward within 45 min" (slide_16).
- **Road passability model** (slide_17 p.15B). Title: "Is the Road Open When We Arrive?"
  - Data: held-out storms 2023–26, train 2015–21, tune 2022. 762,534 test rows, 6.9% blocked. Weather from ERA5 + GloFAS.

  | Same 1,576 trips | Current status | With the model |
  |---|---|---|
  | Invalid routes (hit a blocked road) | 12.1% | 3.7% |
  | Delay vs perfect knowledge | 5.6 min | 1.1 min |
  | Slowest 10% arrive within | 32.4 min | 29.5 min |
  | Ended the trip on foot | 9.0% | 4.4% |

  - ETA: "12 min, 90% within 14". ETA model error 2.8 min, vs 3.3 min traffic-only and 11.2 min distance rule; 91% of arrivals within P90. Calibration error 0.0006.
  - Repo champion `pass-20261010-1049`: AUC 0.983 (DOPS\docs\TRAINING_AND_RELEARNING.md). ⚠ The older run in the same doc had AUC 0.978 and 1,516 trips; the deck uses 1,576.
- **Five scenarios** (slide_18 p.15C; DOPS\docs\SCENARIOS.md), current status only vs with the model:

  | Scenario | Current status only | With the model |
  |---|---|---|
  | 1. Normal operation | P50 response 14 min | same decisions; the model abstains |
  | 2. Deteriorating access | 4 invalid routes | 0 |
  | 3. Confirmed closure | 64 invalid · 12 left unreached | 23 invalid · 1 unreached |
  | 4. Insufficient capacity | P50 51 min · 73 reached | P50 39 min · 98 reached · ladder to level 4 |
  | 5. Conflicting & stale reports (91 false, 171 stale) | 125 invalid | 69 invalid; trust rules send 5 crews to false reports, not 68 |

  - Across all "14 runs: 0 units double-booked · 0 shelters overfilled".
- **Closing the loop** (slide_19 p.15D):
  - "Every decision explained".
  - "A challenger replaces the champion only if it passes all 5 gates".
  - Admin pages: Models & results, Units live, Surge operations, Agent trace.
  - Field app runs inside BiChat.
- **Stack** (DOPS\README.md): FastAPI, OR-Tools CP-SAT, Supabase Postgres + PostGIS, React 19 + Mapbox GL PWA, Render + Vercel.

## 11. Offline DAG ledger + IPFS (deck slide_20 p.20)
- Title: "Offline DAG Ledger & IPFS Audit". Subtitle: "Every SOS, agent decision and dispatch is hashed, signed and mergeable, even across cut-off teams."
- Stages:
  1. Edge execution: Citizen SOS (BitChat), LangGraph agent logs, IPFS media CID linking.
  2. Local DAG chaining: SHA-256 payload hash, ECDSA P-256 node signatures, parent-block pointers.
  3. Partition-tolerant merge: branches knit back together; every block verified client-side; tamper-flagging engine.
- Cards:
  - "Offline DAG ledger: SHA-256 chained blocks + ECDSA signatures, no central database"
  - "Partition & auto-merge: Cut-off teams log on their own branches; merge on reconnect"
  - "IPFS content addressing: Drone and thermal images stored locally by CID (bafkrei…)"
  - "Live tamper detection"
- Why it matters: "Audit-ready by design: authorities can prove who asked, who decided and who was sent, no central server needed."
- Code (DOPS\frontend\indradhanu\src\lib\ledger\types.ts and lib\ipfs\client.ts): "Local DAG ledger: a tamper-evident, append-only record kept in this browser".
  - Block types: GENESIS, SOS_REQUEST, RESOURCE_ALLOCATION, INCIDENT_VERIFICATION, APPROVAL, FIELD_UPDATE, SENSOR_EVENT, SYSTEM_EVENT, MERGE_BLOCK.
  - CIDv1 raw codec with sha2-256, stored in IndexedDB.
  - Nav label: "Local DAG Ledger".
- Server side: an append-only `events` table where a DB trigger refuses DELETE and UPDATE (DOPS\README.md).
- The repo says a blockchain was deliberately not built (DOPS\backend\STATUS.md). Say "DAG ledger", not "blockchain".

## 12. Feasibility (deck slide_23 p.18)
- Title: "Feasible Today, Built to Scale".
- **Technical feasibility:**
  - "Working code, four repos"
  - "116 logic tests pass · map eval reproduced"
  - Commodity hardware: Android phones, Arduino + LoRa, edge GPU nodes
  - "Zero-network operation: Detection, VLM, maps and mesh run on-device"
  - "Fails safe: Abstains instead of guessing; humans approve"
- **Compute & cost:**

  | Module | Load | Detail |
  |---|---|---|
  | Detectors | LIGHT | ~100 MB VRAM, every frame |
  | VLM | HEAVY → CUT | 2.3 GB VRAM · −45% GPU time |
  | Map matching | LIGHT | CPU only, ~2 s per query |
  | BitChat mesh | LIGHT | runs on existing phones |
  | LoRa node | LIGHT | ≈₹2k · 12–15 h on a power bank |
  | DisruptionOps | CLOUD | only when the network is back |

- **Scalability:**
  - "Every phone relays · ~10–100 m per hop, 7 hops"
  - "LoRa 2–5 km per link in dense cities"
  - "$0.26 → $0.15 on a cloud T4 (estimate)"
  - "Multi-region control room: Pune and Ghaziabad already seeded"
- **Path to impact:** 01 NOW Prototype ("All modules working") → 02 NEXT Campus pilot ("Campus + ward drills") → 03 PHASE 3 District pilot ("With the DDMA, monsoon") → 04 FUTURE State scale ("SDMA, NDRF and SDRF").

## 13. Go-to-market (deck slide_24 p.19)
- Title: "Go-to-Market: How We Deliver". Subtitle: "Sold to the agencies that run disaster response; deployed as a field kit plus software."
- **WHO BUYS:**
  - Disaster authorities: SDMA and DDMA control rooms
  - Response forces: NDRF · SDRF · fire · 108
  - Cities & smart-city SPVs: flood-prone wards, CCTV grids
  - Campuses, industry, events: large sites and big crowds
- **WHAT WE DELIVER:**
  - Field kit: edge GPU node + LoRa nodes + BitChat phones
  - Software: surveillance + VLM, map matching, BitChat app
  - Control room: DisruptionOps, cloud or on-prem
  - Training & drills: monsoon drills with responders
- **HOW WE EARN** (marked "Proposed model"):
  - Kit sale or lease, per district or site
  - Annual software licence, per control room
  - Support & training: maintenance contract + drills
- Lines: "Hardware the buyer already owns does most of the work: CCTV, phones, servers." and "Revenue model is a proposal for discussion with pilot partners."
- Impact chips: Zero-network operation · Reuses CCTV & phones · Power-bank sensor nodes · Open-source core · Humans approve big actions · Evidence log for every decision.

## 14. Team
- Team name **Kala Dhua**. Members: Ayush · Shreeviraj · Tushar · Piyush (deck slide_25). Slide_01 names "Ayush Pathak" and "Shreeviraj Matale".
- Contact: officialayushp123@gmail.com (slide_25).
- **Code:**
  - github.com/officialayush23/DisruptionOps
  - github.com/tusharsingh-spring/kurukshetra_hackathon
  - map_matching-
  - satyamshrivastav955-dotcom/argus-vlm-optimization
  - Source: slide_25.
- ARGUS author: Satyam Shrivastav (ARGUS\README.md §9). An older PCCOE deck lists Ayush Pathak, Tushar Singh, Shreeviraj Matale and Satyam Srivastava (DOPS\docs\Indradhanu - PCCOE Grand Challenge 2026.pptx). ⚠ For the video, use the final deck's team line.

## 15. Narration traps (do not say these)
- Do not say "1.82× faster and 13.4% less VRAM" together; they are two different configs.
- Say "blockchain" only as "DAG ledger". The repo explicitly avoids the word blockchain.
- Drones do not use real camera detection in the swarm simulator. Person-finding with the VLM is shown on the flood video from KH.
- The drone swarm and supply drops are **simulated**. Always label them that way, as the deck does.
- Range claims are vendor figures (Semtech, Bluetooth SIG), not field-measured.
- The ₹2k node cost, the cloud $ figures, the ~2 s per query and the robustness probe are deck-only or estimates.
