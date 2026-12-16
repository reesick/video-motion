# Indradhanu v3: structured task list

Source of truth: `1.md` (pitch + new "online" brief), the deck, the repos, and the 19 new screenshots
(`indradhanu/Screenshot 2026-11-10 *.png`, copied to `research/shots_v3/s01..s19.png`).
Constraints carried over: light deck theme, everything centred, references only as a bottom "Note:", no filler subtext,
real screens and real numbers only. Target about 3:00; a little over is accepted.

## T0. Facts for the new online section (from repo_dops, read, not guessed)
| Claim on screen | Source |
|---|---|
| Agent graph: guard_in → triage → command → fanout → sense (parallel) → assess → domain → optimise (CP-SAT) → validate (retry < 3) → policy_gate → human approval / dispatch → observe; `aerial` tasks the drone swarm in parallel | backend/app/agents/graph.py |
| Evidence sweep: cameras (VLM briefs), reports + photos, drone swarm incidents, LoRa sensors, units, within 600 m and 3 h | backend/app/incidents/evidence.py |
| Belief = log-odds over independent evidence; a repeat caller counts once; human-only evidence is capped; dispatch floor 55 % (30 % life-safety); below it: verify first, the drone or nearest assessor looks, belief moves | backend/app/incidents/fusion.py; screenshot s14 ("Belief 100% → 35%, below the dispatch floor (55%): verify first") |
| Satellite evidence: Copernicus GFM / Sentinel-1 | backend/app/api/v1/audit.py |
| Reports: 51 received, 24 became incidents, 27 merged | s11 |
| Allocation: travel-time matrix (Mapbox → OSRM → straight line), CP-SAT solver, re-plan with switching cost, duplicate-effort check | s19, solver/routing.py |
| Route avoids: roads closed by crews, open incidents that block a road (flooded road, collapse, fallen tree, power line), roads the passability model expects blocked at arrival (p ≥ 0.6) | agents/replan.py `_blocked_points`, nav/live.py |
| Passability inputs: citizen reports (water depth from the photo's VLM reading), crew sightings, official closures, rain observed + forecast, river stage (GloFAS) | nav/live.py docstring |
| Vehicle limits: ambulance 0.3 m water, fire tender 0.6 m and heavy, rescue team on foot 0.5 m, helicopter grounded above its rain limit | nav/profiles.py |
| Mid-route block: only the road still ahead is checked; the unit is redrawn; same unit, same incident (`assignment.rerouted`); swapped only for a strictly better road | agents/replan.py `_reroute_if_blocked` |
| 604 duplicate dispatches avoided; "Work being done twice" alert | s01 |
| Task closes only with proof ("A task is closed with proof of what was done, not just a status.") | api/v1/operations.py |
| Field crew flow: accept → on site → close | s18 |
| Cities: Pune and Ghaziabad · IPEC (NCR) in the same app | s01 region switch |
| Incident categories: flooded road, waterlogging, person stranded, fallen tree, power line, structural damage, earthquake damage, fire, air quality | nav/live.py CATEGORY_KIND |
| Live traffic: the ETA model has a traffic feature, but no live feed is connected (`plan_traffic = NaN`) | nav/eta.py, so the video does **not** claim live traffic |

## T1. Script v3
Rewrite `docs/vo_lines.txt`: compress acts 1–2 and add the online story
(orchestrate → verify → discover + allocate → safest route → mid-route reroute → coordination → proof → roles → ledger → scale).
Then TTS (Ava +3 %), transcribe, `tools/timing.py`.

## T2. Assets
- Copy s01..s19 to `studio/assets/img/ui_*.png` with descriptive names.
- Grid overlays for highlight-box coordinates on the screens that get boxes.

## T3. Scenes (`studio/film.js`, rebuilt)
Act 1 problem → Act 2 offline → Act 3 online → end card; mapping in `docs/PLAN_v3.md`.

## T4. Audio
Re-anchor `tools/cues.py` to the v3 lines. Re-cut `tools/music_edit.py`: drop on "Meet", second drop on "internet returns", final hit before the end line.

## T5. Verify
`node --check`, a mojibake grep, stills at every key word, a 1:1 crop check, centring, spill, handoffs; fix, then re-still.

## T6. Hand-off
Give the render command. Push/Release only after approval.
