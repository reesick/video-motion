"""Build studio/assets/img: curated stills (max 1920 wide), index.json and _sheet.jpg."""
import json, os
from PIL import Image, ImageDraw, ImageFont

R = r'D:\video-1\indradhanu\research'
OUT = r'D:\video-1\indradhanu\studio\assets\img'
os.makedirs(OUT, exist_ok=True)
MAXW = 1920

# (out_name, source, crop_box_or_None, what)
F = R + r'\footage'
ITEMS = [
    # --- Problem / overview (deck)
    ('news_collage.png', R + r'\deck_big\image6.png', None,
     'Problem: news-headline collage (Ratopati Nepal telecom flood damage, DoT intra-circle roaming, TOI telecom restoration, TNN Panshet power, Indus Towers) over dark storm valley with cell tower'),
    ('slide03_news_collage.png', R + r'\deck_slides\slide_03.png', None,
     'Deck slide 03 full: same news collage as full 16:9 slide'),
    ('system_flow.png', R + r'\deck_big\image29.png', None,
     'INDRADHANU SYSTEM FLOW diagram: 1 any signal in -> 2 edge AI offline -> 3 agentic dashboard -> 4 policy gate -> 5 execution -> 6 offline mesh delivery -> 7 help reaches people, 8 officer approval, replan loop'),
    ('slide05_system_flow.png', R + r'\deck_slides\slide_05.png', None,
     'Deck slide 05 full: INDRADHANU system flow diagram on slide'),
    # --- BitChat
    ('bitchat_deck_phone_carfire.png', R + r'\deck_slides\slide_07.png', (1160, 216, 1472, 907),
     'Phone screenshot cropped from deck slide 07 (left): BitChat mesh, car-fire photo from @anon7415 + AI description received over mesh'),
    ('bitchat_deck_phone_quake.png', R + r'\deck_slides\slide_07.png', (1505, 216, 1817, 907),
     'Phone screenshot cropped from deck slide 07 (right): BitChat mesh, earthquake rescue photo + AI description'),
    ('bitchat_carfire.jpg', R + r'\media\kh_screenshots\95fe6ccb-5ac1-4bd5-b45f-ae4b6c9a043a.jpg', None,
     'Original full-res BitChat screenshot (722x1600): car-fire camera alert with AI description over mesh, role chips, SOS composer'),
    ('bitchat_quake.jpg', R + r'\media\kh_screenshots\70e7091f-11eb-4847-8fae-1026d95ba80b.jpg', None,
     'Original full-res BitChat screenshot: earthquake rescue photo + AI description over mesh'),
    ('bitchat_firefighters.jpg', R + r'\media\kh_screenshots\5cecc161-e35b-4875-ae11-707395fdc28e.jpg', None,
     'Original full-res BitChat screenshot: firefighters at vehicle fire + AI description'),
    ('bitchat_phone_photo.jpg', R + r'\media\kh_video\image.png', None,
     'Photo of real Android phone running Indradhanu BitChat build: Nearby 1 person in range, SOS / Report / Map, role chips'),
    ('bitchat_mesh_chat.png', R + r'\media\bitchat\readme-mesh-chat.png', None,
     'UPSTREAM BitChat README image: mesh chat UI (not our build; background use only)'),
    ('bitchat_globe.png', R + r'\media\bitchat\readme-geohash-globe.png', None,
     'UPSTREAM BitChat README image: geohash globe (not our build; background use only)'),
    # --- LoRa / IoT (no hardware photos exist; deck diagram only)
    ('slide13_lora_iot_path.png', R + r'\deck_slides\slide_13.png', None,
     'Deck slide 13 full: IoT + LoRa hardware path diagram (no real hardware photo exists anywhere)'),
    # --- Map matching
    ('mm_query_patch.png', F + r'\mapmatch\mm_run1_img1_query_patch.png', None,
     'Map matching run 1: rotated (133.4 deg) / scaled 0.95x query patch'),
    ('mm_source_tile.png', F + r'\mapmatch\mm_run1_img2_retrieved_source_image.png', None,
     'Map matching run 1: retrieved satellite source tile 18.465071_73.868115'),
    ('mm_localized.png', F + r'\mapmatch\mm_run1_img3_localized_footprint_in_source.png', None,
     'Map matching run 1: green localized footprint polygon on source tile'),
    ('mm_aligned.png', F + r'\mapmatch\mm_run1_img4_matching_region_aligned_to_query.png', None,
     'Map matching run 1: matched region warped back to align with query'),
    ('mm_sift_matches.png', F + r'\mapmatch\mm_run1_img5_verified_feature_correspondences.png', None,
     'Map matching run 1: SIFT/RANSAC verified correspondences, 807 inliers, 0.09 px'),
    ('mm_sift_matches_run3.png', F + r'\mapmatch\mm_run3_img5_verified_feature_correspondences.png', None,
     'Map matching run 3: verified correspondences, 1058 inliers, rotation 228.9 deg, scale 1.29x'),
    ('mm_localized_run3.png', F + r'\mapmatch\mm_run3_img3_localized_footprint_in_source.png', None,
     'Map matching run 3: localized footprint on source tile'),
    ('mm_matches_deck.png', R + r'\media\mapmatch\02_0_matches_image.png', None,
     'Map matching (repo results): rotated query joined to tile by dense green RANSAC lines'),
    ('mm_localized_deck.png', R + r'\media\mapmatch\01_0_localized.png', None,
     'Map matching (repo results): green footprint on tile'),
    ('mm_ui_results.png', F + r'\mapmatch\mm_run1_b_results_view.png', None,
     'Map matcher web UI result grid (query, source, footprint, aligned, inliers)'),
    ('mm_ui_status.png', F + r'\mapmatch\mm_run1_a_status_top.png', None,
     'Map matcher web UI status: retrieved tile, inliers, reprojection error, lat/lon, correct YES'),
    ('mm_ui_rejected.png', F + r'\mapmatch\mm_run2_a_status_top.png', None,
     'Map matcher honest rejection: "Best candidate has insufficient geometric evidence"'),
    ('mm_pccoe_satellite.png', R + r'\media\mapmatch\ui.png', None,
     'Google satellite/map view of PCCOE Akurdi (context)'),
    # --- Drone swarm (simulated), new HQ captures
    ('drone_rooftop_overview.jpg', F + r'\drone\rooftop_02_overview_clean.png', None,
     'Sim: rooftop flood rescue, 3D Pune city, ~50 drone footprints over flood, log hidden'),
    ('drone_rooftop_incident.jpg', F + r'\drone\rooftop_05_incident_focus.png', None,
     'Sim: camera flown to rooftop incident, incident beacon + selection card'),
    ('drone_rooftop_follow.jpg', F + r'\drone\rooftop_09_follow_clean.png', None,
     'Sim: follow cam close on drone D01 with sensor ring over 3D city'),
    ('drone_rooftop_search_layer.jpg', F + r'\drone\rooftop_13_search_probability_layer.png', None,
     'Sim: search-probability grid layer over the rooftop flood city'),
    ('drone_pccoe_overview.jpg', F + r'\drone\pccoe_02_overview_clean.png', None,
     'Sim: PCMC Pawana night round PCCOE, 14 km region map with H/S/W/R unit markers on the river'),
    ('drone_pccoe_follow.jpg', F + r'\drone\pccoe_08_follow_view.png', None,
     'Sim: PCCOE follow view, drone over Pawana flood corridor with incident beacon, D01 agent decision card'),
    # --- Drone older captures / deck
    ('drone_deploy_matched.png', R + r'\media\drone_cache\3d-deploy-matched.png', None,
     'Sim UI: 20 drones, coverage rings, RESCUE/BASE/HOSPITAL/SHELTER, log "D01 simulated first_aid delivery"'),
    ('drone_battery_rtb.png', R + r'\media\drone_cache\3d-local-before.png', None,
     'Sim UI: 5 drones, log "D04 battery low (23%); returning to base", 10 people assisted'),
    ('drone_closeup_rings.png', R + r'\media\drone_root\Screenshot 2026-10-11 013040.png', None,
     'Sim: close 3D drones, teal search rings, flight lines, SHELTER, R01 EMS (low-res 946x450)'),
    ('drone_ops_overview.png', R + r'\media\drone_ops\operations-overview.png', None,
     'drone_ops: older light UI response overview, 50 drones over flooded 3D Pune, incident queue, fleet, ground response'),
    ('drone_ops_top.png', R + r'\media\drone_ops\operations-top.png', None,
     'drone_ops: top camera plan view'),
    ('drone_ops_random.png', R + r'\media\drone_ops\operations-random.png', None,
     'drone_ops: random scenario accepted, 50 aircraft'),
    ('drone_viewer_incidents.png', R + r'\deck_big\image125.png', None,
     'Deck image125: drone viewer Operations / Incidents queue (resolved rooftop rescue etc.) + 3D PCMC map with PC-BOAT/PC-FIRE units'),
    ('slide14_supply_drop_sim.png', R + r'\deck_slides\slide_14.png', (99, 222, 1029, 905),
     'Crop of deck slide 14: drone supply-drop simulation 3D city map (river, PC-BOAT/PC-FIRE units, SHELTER, DRONE BASE)'),
    # --- DisruptionOps / agentic
    ('agentic_orchestration.png', R + r'\deck_big\image143.png', None,
     'Deck image143: INDRADHANU AGENTIC ORCHESTRATION (signals -> intake -> world state -> LangGraph triage..observe, WORLD CHANGED replan loop)'),
    ('langgraph_tree_memory.png', R + r'\deck_big\image144.png', None,
     'Deck image144: LANGGRAPH TREE & MEMORY (situation/operations/planning/command, shared state, private memory namespaces, checkpointer)'),
    ('slide21_agentic_core.png', R + r'\deck_slides\slide_21.png', None,
     'Deck slide 21 full: Agentic Core, a cyclical graph'),
    ('slide22_langgraph_tree.png', R + r'\deck_slides\slide_22.png', None,
     'Deck slide 22 full: LangGraph tree & memory'),
    ('arch_agentic_orchestration.png', R + r'\repo_dops\docs\architecture\01-agentic-orchestration.png', None,
     'Repo diagram 01: whole agentic system in seven bands (signals, intake agents, Postgres world state, spine, LangGraph cycle, memory/ledger, LLM agents)'),
    ('arch_langgraph_graph.png', R + r'\repo_dops\docs\architecture\02-langgraph-agent-graph.png', None,
     'Repo diagram 02: tall compiled LangGraph, all nodes, retry loop, interrupt approval (vertical scroll)'),
    ('arch_system.png', R + r'\repo_dops\docs\architecture\03-system-architecture.png', None,
     'Repo diagram 03: deployed system (edge VLM node, bitchat phones, gateway, FastAPI on Render, Supabase, Vercel console)'),
]

index = {}
for name, src, box, what in ITEMS:
    im = Image.open(src)
    if box:
        im = im.crop(box)
    im = im.convert('RGB')
    if im.width > MAXW:
        im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
    dst = os.path.join(OUT, name)
    if name.endswith('.jpg'):
        im.save(dst, quality=92, subsampling=0, optimize=True)
    else:
        im.save(dst, optimize=True)
    index[name] = {'width': im.width, 'height': im.height, 'what': what,
                   'source': os.path.relpath(src, r'D:\video-1\indradhanu').replace('\\', '/'),
                   **({'crop': list(box)} if box else {})}
    print(f'{name}: {im.width}x{im.height}')

with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8') as f:
    json.dump(index, f, indent=1, ensure_ascii=False)

# Contact sheet
TW, TH, LH, COLS = 360, 240, 34, 6
rows = (len(ITEMS) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * TW, rows * (TH + LH)), (240, 243, 248))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 15)
    small = ImageFont.truetype(r'C:\Windows\Fonts\segoeui.ttf', 12)
except OSError:
    font = small = ImageFont.load_default()
for i, (name, *_rest) in enumerate(ITEMS):
    im = Image.open(os.path.join(OUT, name)).convert('RGB')
    w, h = im.size
    im.thumbnail((TW - 10, TH - 10))
    x, y = (i % COLS) * TW, (i // COLS) * (TH + LH)
    sheet.paste(im, (x + (TW - im.width) // 2, y + 5 + (TH - 10 - im.height) // 2))
    d.text((x + 6, y + TH), name, fill=(15, 30, 60), font=font)
    d.text((x + 6, y + TH + 17), f'{w}x{h}', fill=(90, 100, 120), font=small)
sheet.save(os.path.join(OUT, '_sheet.jpg'), quality=88)
print('sheet', sheet.size)
