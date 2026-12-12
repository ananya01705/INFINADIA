# INFINADIA — The Ninth Bell

A two-realities detective mystery adventure for Game for Good 2026.

## Playable features
- 3D Bell Quarter scene with orbit controls and Present/Echo reality switching.
- Nine interconnected evidence records across two realities.
- Evidence dependency graph: clues unlock only when prerequisite evidence is found.
- Four competing hypotheses with evidence coverage and contradiction checks.
- Three interviewable characters with authored secrets, trust changes, dialogue topics and persistent memory.
- Meaningful dialogue choices affect the final report.
- Two endings based on investigation choices and character trust.
- Procedural case seed changes ambient details and clue field notes without changing canonical truth.
- Browser autosave and restart/new-case flow.
- Case graph validation before play and an optional validation action in the interface.

## Exploration controls
- Click inside the 3D world to capture the mouse.
- WASD / arrow keys: move; mouse: rotate the third-person camera.
- Shift: sprint; R: switch realities; Escape: release the mouse.

The current player character and city are procedural prototype geometry. Production-quality assets, animation, collision and audio remain planned.

## Run the game
Requires Node.js 20+ recommended.

```powershell
npm install
npm run dev
```
Open the localhost URL Vite prints (normally http://localhost:5173).

Production build:
```powershell
npm run build
npm run preview
```

## Optional local AI service
The game has a deterministic story-logic fallback and does not require internet access or an API key to play.

```powershell
cd ai_service
py -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8010
```
Health check: http://127.0.0.1:8010/health

### Intel inference
The gateway checks for `models/mystery-assistant.onnx`. On an Intel Windows PC, install OpenVINO for CPU inference:

```powershell
pip install openvino
$env:INFINADIA_AI_BACKEND="openvino"
$env:INFINADIA_MODEL_PATH="models/mystery-assistant.onnx"
uvicorn main:app --reload --port 8010
```

Alternatively use ONNX Runtime:
```powershell
pip install onnxruntime
$env:INFINADIA_AI_BACKEND="onnx"
uvicorn main:app --reload --port 8010
```

**Important implementation boundary:** this commit includes the local inference gateway, backend selection and health reporting, but does not bundle a trained language model. A compatible ONNX text-generation model, tokenizer and model-specific input/output adapter are still required before claiming generative LLM dialogue. The game truth, clue dependencies and verdicts remain deterministic and validated; a language model must never be allowed to silently rewrite canonical facts.

## Story premise
At 02:17, a tower with eight bells rings nine times. Archivist Elian Voss vanishes. Records insist he never existed. The player investigates a seventeen-year-old evacuation cover-up across the present city and its Echo memory. The central revelation connects the ninth bell, the erased low quarter, three compromised witnesses and the player's missing mother.

## Fairness rules
1. The canonical truth is fixed for a case seed.
2. Variations change atmosphere and presentation, not the answer.
3. Every major conclusion is supported by evidence that can be discovered.
4. Hypotheses can be contradicted by evidence; coverage is never presented as a probability.
5. NPCs remember choices, but never fabricate evidence.
6. AI-generated text must be checked against the case fact graph before being shown.

## Competition positioning
Track 3 societal impact: evidence literacy, critical thinking and misinformation evaluation are built into the deduction loop. The Intel requirement calls for development, testing and final demonstration on an Intel-powered Windows PC. OpenVINO is the preferred local inference runtime; ONNX Runtime is the fallback.
