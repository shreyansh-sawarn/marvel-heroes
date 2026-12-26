# CLAUDE.md — Battleworld 3D (Night 1 Vertical Slice)

## Operating Rules (Strict)
- **Single-agent execution only:** Do NOT spawn parallel subagents or agent teams. Work sequentially through milestones.
- **Quota & context discipline:** Redirect verbose install/build output to log files or tail only the last 30 lines on failure. Keep edits surgical.
- **Git discipline:** Create a clean commit after every completed milestone (`feat(m1): ...`, `feat(m2): ...`, etc.).
- **Zero blind 3D coding:** Every visual milestone must be verified by capturing PNG screenshots via headless Playwright and inspecting them directly with your image-reading tool. Fix black screens, clipping, poor framing, or unreadable lighting before moving on.
- **Check exact package exports first:** After installing `three`, verify exact TypeScript export names in `node_modules` (e.g., `RenderPipeline` vs `PostProcessing` and `BloomNode`) before writing post-processing code.

## Tech Stack & Hard Rendering Rules
- **Build:** Vite + TypeScript (strict mode, zero `ts` errors on `npm run build`).
- **3D Engine:** Latest `three` (`WebGPURenderer` with automatic WebGL 2 fallback).
  - **CRITICAL:** Import Three.js exclusively from `'three/webgpu'` and `'three/tsl'` (plus `'three/addons/...'`). NEVER mix `'three'` and `'three/webgpu'` imports in the codebase.
  - Always `await renderer.init()` before rendering or use `renderer.setAnimationLoop()`.
  - All custom shaders MUST use `MeshStandardNodeMaterial` or `MeshBasicNodeMaterial` with TSL (`three/tsl`) — never legacy `ShaderMaterial` or `onBeforeCompile`.
  - Use node-based post-processing (`RenderPipeline` / `pass` + bloom), never legacy `EffectComposer`.
- **Physics:** `@dimforge/rapier3d-compat` initialized via `await RAPIER.init()`.
- **Performance Budget:** Target 60 FPS on mid-range 4 GB VRAM GPUs. Keep draw calls lean (batch/instance repeating rock, snow, pine, and debris geometry), cap device pixel ratio at `Math.min(window.devicePixelRatio, 2)`, and expose clean `.dispose()` hooks per domain for future streaming.

## Custom Asset Slot Architecture
- Every hero, vehicle, and domain landmark must be defined in `src/data/roster.json`.
- Build an `AssetRegistry` loader that supports Draco + KTX2 `.glb` files placed in `public/models/<id>.glb`, with automatic bounding-box height normalization and grounding.
- When a `.glb` file is not yet present on disk, seamlessly fall back to a high-craft, stylized, multi-part procedural proxy mesh (clearly silhouetted and well-lit—never a bare untextured cube) with matching named bone/anchor hooks (`head`, `cape`, `leftHand`, `rightHand`) so real Blender/Sketchfab models can drop in later with zero engine rewrites.

## Playwright Visual QA Protocol
- Install `playwright` (devDependency) and Chromium.
- Launch Chromium headless with WebGL2/SwiftShader fallback args:
  `['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']`
- Fail QA if `pageerror` or WebGPU/WebGL console errors occur.
- Expose a clean `window.__BW__` debug handle allowing Playwright to jump to named camera presets, switch traversal modes, and trigger world states deterministically for screenshot verification.
