# Indradhanu v2: scene plan (paused, waiting for more material from the user)

Voice: 32 lines, `audio/vo/lines.json`, 199.4 s (+2.4 s end hold = 201.8 s). `studio/timing.js` is current.
Rules: everything centred, light deck theme, references only as a bottom "Note: …" line, no filler subtext.

| Lines | Scene | Visual |
|---|---|---|
| L1 | Opening | Blurred, dark news collage behind a centred counter. 0 → 6,444 in about 1 s. "NOT THE DISASTER" is struck through, then a red box slams in: "HOW UNPREPARED WE ARE". Note: NCRB ADSI 2023 |
| L2–L4 | News camera | One collage "world" with yellow draw-on highlight boxes (1920x1280 coords). L2: left, Panshet / Pune ("power restoration", "was disrupted"). L3: right, DoT "severe disruption of communication networks", then TOI "of telecom services" with a DOWN stamp. L4: centre, Ratopati "Telecom Services Disrupted" and "Rasuwa", then push into the flood photo on "vanished" |
| L5 | Nepal | 7 tower icons go red one by one. The fibre line draws to "Border", then snaps on "cut". Note: Ratopati, Aug 2026 |
| L6 | Everywhere | Two bright-red boxed panels, centred: Chennai 30% of 42,747 and Chamba, Himachal 66% of 1,761, with tower grids. They slam in and shake |
| L7 | WAN/MAN/LAN | Three huge stacked words get DOWN stamps (whisper hears "One man and land"). Radio: a crowd of person icons, only a few with a radio |
| L8 | Blind | A monitor wall goes to NO SIGNAL with a red BLIND stamp. Rescue status cards flip from "RESCUE IN PROGRESS" to "CONTACT LOST" |
| L9 | Eyes/Location/Contact | Three tall photo cards: VLM annotated footage, map-match footprint + pin drop, and the real BitChat phone |
| L10 | Kobe | Person grids: 15 of 20 lit on day 1, 1 of 20 on day 4; 75% / 5%. Note: Kobe Fire Bureau |
| L11 | Meet | Rainbow arc + wordmark + VO subtitle only (music drop) |
| L12 | Zero network | "ZERO NETWORK" over tower / internet / GPS tiles, each slashed on its word |
| L13–L14 | Scenario 1 clip | `scenario_phone`; clip second 1.1 lands on "SOS" |
| L15 | Real app | Three phones (mesh chat, globe, car-fire photo). Chips light up; "Delivered · 2 hops" |
| L16 | LoRa | A centred ring grows from 10 m to fill the screen at 10 km. Tapping / gas / heat sensor tiles |
| L17–L18 | Agents | Annotated sim map `slide14_supply_drop_sim.png`. Unit rings pulse, an SOS pin drops, "1 or 20?" person icons appear, a radar finds the nearest free units, drone + ambulance icons move |
| L19 | Drone first | `vlm_flood` seq (SCENE text highlighted), then `drone_rooftop_incident.jpg` zoomed to "Brief to R03: 7 people, hazards flood water" |
| L20 | Ambulance first | Same screenshot, left panel: "R01 ambulance · on scene" and "Supplied: medical" highlighted |
| L21 | Light model | −45% GPU time, 2.3 GB. Note: argus benchmark, T4 |
| L22–L23 | Scenario 2 clip | `scenario_swarm`, clip time = t − L22 + 0.1 |
| L24 | Map matching | GPS slash, then query → SIFT matches → localized, and a big 93%. Note: 56 of 60 |
| L25 | Edge hardware | A laptop frame running VLM footage, `ext_military.jpg`, and `ext_balloon.jpg` with relay rings. Note: Wikimedia credits |
| L26–L27 | Online | OFFLINE→ONLINE toggle (2nd music drop), `cr_live` → `cr_dispatch`, a 6-step strip, "No model ever produces a number" card, "An officer approves" card with a click |
| L28 | Roles | Four cards: citizen (`cr_citizen`), field crew (BitChat Fire phone), ward officer (`cr_dispatch`), commissioner (`cr_copilot`). Permissions are from backend/AUTH.md |
| L29 | Ledger | SOS / Decision / Dispatch blocks are signed. "300" is retyped to "3,000"; the hash breaks, TAMPER DETECTED |
| L30 | Evidence | Record card with an EVIDENCE stamp and who asked / decided / was sent. `ext_war.jpg` behind it on "war" |
| L31 | Use cases | Four vertical panels: flood (`vlm_flood`), war, forest fire, campus (`phaltan_campus.png`) |
| L32 | End card | As in v1 |

Music cuts to redo in `tools/music_edit.py`: drop on "Meet" (L11), second drop on "internet" (L26), final hit before L32.
`tools/cues.py` must be re-anchored to the 32 lines.

## New external photos (studio/assets/img)
| File | Source | License |
|---|---|---|
| ext_balloon.jpg | commons: File:20m3 Desert Star Helikite Launching.JPG, Worldview999 | CC BY-SA 3.0 |
| ext_military.jpg | commons: 173rd Airborne Brigade Hosts Communicators Academy… (9362155).jpg, U.S. Army photo by Capt. Jennifer French | Public domain |
| ext_war.jpg | commons: Kharkiv after Russian shelling, 2022-09-06 (20).jpg, State Emergency Service of Ukraine, Kharkiv | CC BY 4.0 |
| ext_fire.jpg | commons: Lick Fire on the Umatilla National Forest burning at night.jpg, U.S. Forest Service | Public domain |
Full list of candidates: `research/commons/CREDITS.tsv`.
