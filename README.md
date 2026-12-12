# INFINADIA — The Ninth Bell

An original two-realities detective mystery adventure for Game for Good 2026.

## Current vertical slice
- A playable 3D Bell Quarter scene built with Three.js through React Three Fiber.
- Switch between Present and Echo realities.
- Discover evidence that is tied to a specific reality and unlocked by earlier discoveries.
- Review a case file and compare working theories against discovered evidence.
- Character dossier and narrative case briefing.

## Run locally
```bash
npm install
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## Design principles
1. The mystery has a fixed, authored ground truth.
2. AI may propose variations, suspects, testimony and clue presentation, but generated content must be validated against a case fact graph.
3. A player must be able to solve the mystery from discoverable evidence; no hidden random answer and no arbitrary difficulty spikes.
4. Theory support is evidence coverage, not a fabricated probability of truth.
5. Meaningful choices affect character trust, clue access and ending state.

## Intel / on-device AI plan
The competition requires development, testing and final demonstration on Intel-powered Windows PCs. The AI layer will be designed for local inference, with ONNX Runtime and OpenVINO evaluation on the target Intel machine. The present prototype uses a deterministic local case graph; it does not claim to have an LLM or ONNX model integrated yet.

## Next milestones
- Replace the prototype scene with authored modular 3D environments and interactable hotspots.
- Add a validated mystery-variation generator and clue dependency graph.
- Add persistent NPC memory and branching dialogue.
- Add player choices, consequences, save/load and multiple endings.
- Integrate and benchmark a local Intel-compatible model; document latency, memory use and CPU utilization.
- Accessibility options, audio, automated tests and deployment.

## Rulebook alignment
- Track 3: original AI-powered game with a societal-impact angle through evidence literacy, critical thinking and misinformation evaluation.
- Intel processor requirement: local inference and development/demo on Intel-powered Windows PCs.
- Required submission: deployed game link, GitHub repository and demo video.
