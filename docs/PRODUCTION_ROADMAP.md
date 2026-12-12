# INFINADIA — 12-milestone production roadmap

Visual direction: **dark cinematic realism**. The target is a polished browser-playable 3D mystery adventure, not a claim of commercial AAA production scale.

## Milestone status
| # | Milestone | Scope / open-source choices | Status |
|---|---|---|---|
| 1 | Cinematic 3D foundation | React, TypeScript, Three.js, React Three Fiber, Drei; dual-reality scene and third-person exploration | Prototype present; quality pass ongoing |
| 2 | Explorable city and interiors | Blender-authored GLB assets, glTF, KTX2 textures; modular streets, rooms and landmarks | Planned |
| 3 | Object inspection and clue collection | Raycasting and interaction state; close-up inspection and evidence provenance | Basic clue interaction present; detailed inspection planned |
| 4 | Dual-reality interactions | Paired scene state, material/geometry swaps, cross-reality cause/effect graph | Basic switch present; linked puzzles planned |
| 5 | Investigation and deduction | Evidence graph, hypothesis support/contradiction, journal; Cytoscape.js or React Flow | Core deterministic engine present; visual board planned |
| 6 | NPC intelligence | Authored character goals/memory + controlled dialogue; local model via OpenVINO | Authored NPC memory/choices present; richer behaviour planned |
| 7 | AI mystery variation | Seeded case generator, structured JSON, clue dependency validation, contradiction checks | Deterministic variation/validation present; model-assisted authoring planned |
| 8 | Multiple endings and replay | Branch flags, consequence ledger, case seeds, ending tests | Two endings and seed variation present; broaden branches planned |
| 9 | Backend, database, saves | Supabase Auth (anonymous), PostgreSQL, RLS, cloud save; FastAPI for local inference | Supabase save integration scaffolded; requires project setup |
| 10 | Intel / OpenVINO | ONNX export, OpenVINO Runtime CPU first; benchmark against ONNX Runtime; offline model package | Gateway scaffold exists; model and adapter not bundled |
| 11 | Hosting and performance | Vite static hosting, Supabase hosted DB, asset compression, Web Vitals, device testing | Planned |
| 12 | Submission readiness | Browser link, source repo, gameplay capture, reproducible local Intel demo, test checklist | Planned |

## Open-source components selected
- **Three.js / React Three Fiber / Drei** — current browser 3D renderer.
- **Blender + glTF/GLB** — original environment and prop production; use CC0 assets only when licensing is clear.
- **Supabase JS + PostgreSQL + RLS** — account-scoped cloud save data; no service-role key in browser.
- **OpenVINO Runtime + ONNX** — local Intel inference path; only claim model inference after a compatible model/tokenizer adapter is installed and tested.
- **Rapier (future)** — deterministic character/world physics when replacing the current simple collision prototype.
- **Howler.js (future)** — spatial/ambient audio orchestration if Web Audio integration becomes cumbersome.
- **Cytoscape.js or React Flow (future)** — interactive evidence wall and deduction graph.
- **Playwright + Vitest (future)** — browser journey and deterministic story-engine regression tests.

## AI fairness contract
1. A case seed has one canonical truth and a versioned fact graph.
2. Generated content is constrained to a structured schema and known facts.
3. Every generated clue must cite its prerequisites and evidence IDs.
4. Validation rejects contradictions, unreachable clues and unsolvable endings.
5. Player-facing dialogue may be varied; AI cannot silently alter culprit, timeline or evidence.
6. A deterministic fallback keeps the hosted game playable without model credentials.

## Supabase setup required
1. Create a Supabase project.
2. In Authentication > Providers, enable **Anonymous Sign-Ins**.
3. Open SQL Editor and run `supabase/migrations/0001_game_saves.sql`.
4. Copy `.env.example` to `.env.local`, then fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Project Settings > API.
5. Never put a service-role key in a `VITE_` variable or commit `.env.local`.
6. Restart Vite after editing `.env.local`.

Cloud saves are optional until configured. Browser localStorage remains the offline fallback. This version writes the active save to the cloud; restoring a cloud save on a different device is a follow-up task and must be tested before advertising cross-device continuity.
