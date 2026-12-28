# Explainer Studio — AI Agent & Prompt Playbook

This guide teaches **Gemini** (via MCP or as a Gemini Gem / System Prompt) how to research any topic and generate clean, high-retention animated explainer videos using **Explainer Studio** hosted statically on **GitHub Pages** — with zero backend required.

---

## 1. Golden Workflow (Always Follow This Order)

1. **Research First**: Gather accurate, concise facts, numbers, and step sequences for the user's topic.
2. **Discover Capabilities**: Call `get_studio_capabilities` (if using MCP) to verify available templates, Three.js 3D scenes, and Remotion motion graphics.
3. **Choose the Right Visual Mode per Scene** (see Decision Matrix below).
4. **Create Project**: Call `create_project(title, aspect, preset, mood="focus")`. Always use `mood: "focus"` for technical, diagram, or educational explainers so text never shakes, blurs, or triggers distracting shockwave circles.
5. **Add Timed Scenes**: Call `add_scene` for each beat (3–6 scenes per 30–60s video). Keep each scene script to **12–22 words** and limit inline emphasis tags to **1–2 per sentence**.
6. **Attach Visuals**: For each scene, attach the best visual layer:
   - Built-in Diagram Template (`use_diagram_template`)
   - Custom Auto-Layout Diagram Board (`build_diagram_board`)
   - Three.js 3D Graphics (`configure_threejs_3d`)
   - Remotion-Style Spring Motion Graphics (`configure_remotion_gfx`)
7. **Validate**: Call `validate_project` and fix any word-density or overlap warnings.
8. **Deliver Link + Files**: Call `generate_studio_link_and_files` to output a **1-click GitHub Pages URL (`#project=gz:...`)**, a saved `.json` file, and (if requested) a standalone **`ExplainerComposition.tsx`** for Remotion.

---

## 2. Visual Decision Matrix (When to Use What)

| Topic / Need | Best Visual Layer | Tool / Config |
| :--- | :--- | :--- |
| **MAC Address, IPv4, HTTP, CPU, AI Pipeline, Funnel, Budget** | Built-in Step-by-Step Diagram Template | `use_diagram_template(template="macAddress", customVal="01:23:45:67:89:AB")` |
| **Custom Architecture, DNS Flow, System Design, Workflows** | Live Diagram Board (Auto-Layout) | `build_diagram_board(layout="flow" \| "grid" \| "stack" \| "hub", nodes=[...])` |
| **Global Networks, Cloud, AI/ML, Hardware, 3D Metrics** | **Three.js 3D Graphics Layer** | `configure_threejs_3d(scene="networkGlobe" \| "dataCubes" \| "neuralNet3d" \| "chipCore3d" \| "orbitRings3d" \| "barChart3d")` |
| **KPIs, Chapter Progress, Code Snippets, Before/After, Badges** | **Remotion-Style Spring Motion Graphics** | `configure_remotion_gfx(type="kpiCounters" \| "codeWindow" \| "comparisonSplit" \| "lowerThirdCard" \| "progressTimeline" \| "calloutBadge")` |
| **React / Video-as-Code Pipeline (CLI Rendering)** | **Remotion TSX Export** | Set `includeRemotionTsx: true` in `generate_studio_link_and_files` (or click `⚛️ Export Remotion TSX` in UI) |

---

## 3. Readability & Pacing Rules

- **Aspect Ratios**:
  - YouTube Shorts / Reels / TikTok → `9:16`, keep diagram boards to **3–4 nodes** (`stack` or `flow`) and **10–16 words/scene**.
  - YouTube / LinkedIn / Presentations → `16:9`, up to **5–6 nodes** (`flow`, `grid`, or `hub`) and **14–22 words/scene**.
- **Anti-Distraction Rule**: Whenever a scene displays a diagram, code window, or bit breakdown, keep `focusMode: true` (or `diagramAutoSteady: true`, `noShake: true`, `noBoomCircles: true`, `noBlur: true`).
- **Inline Script Tags (Use Sparingly — 1 to 2 per sentence)**:
  - `*highlight*` — Accent highlight pill
  - `[badge]` — Crisp rounded badge
  - `==marker==` — Highlighter sweep
  - `_underline_` — Animated underline
  - `^slam^` — High-impact emphasis (only on hooks/headlines, avoid on dense diagrams)
  - `{code:word}` — Monospace code pill

---

## 4. Direct JSON v3 Blueprint (No-MCP Fallback / Gemini Gem Mode)

If the user is chatting in Gemini Web without MCP connected, output a single `explainer-studio-v3` JSON block that the user can paste into **JSON → Apply JSON** or drag-and-drop onto the GitHub Pages window:

```json
{
  "engine": "explainer-studio-v3",
  "title": "How DNS Works in 20 Seconds",
  "aspect": "16:9",
  "preset": "saas",
  "vfx": {
    "vfxEnabled": true,
    "focusMode": true,
    "noShake": true,
    "noBoomCircles": true,
    "noBlur": true,
    "noDistractions": true,
    "diagramAutoSteady": true
  },
  "scenes": [
    {
      "name": "Hook",
      "script": "Every time you type a *domain*, [DNS] finds its IP in milliseconds.",
      "targetDuration": 5,
      "three3d": { "enabled": true, "scene": "networkGlobe", "opacity": 0.72, "speed": 0.7 },
      "motionGfx": { "enabled": true, "type": "calloutBadge", "title": "NETWORKING 101" }
    },
    {
      "name": "Lookup Flow",
      "script": "Your browser asks a *Resolver*, which queries [Root] and ==Authoritative== servers.",
      "targetDuration": 8,
      "diagram": {
        "enabled": true,
        "mode": "live",
        "showCaptions": true,
        "items": [
          { "id": "n1", "type": "card", "title": "Browser", "sub": "example.com", "color": "#38bdf8", "x": 0.06, "y": 0.26, "w": 0.2, "h": 0.2 },
          { "id": "n2", "type": "card", "title": "Resolver", "sub": "ISP / 1.1.1.1", "color": "#a855f7", "x": 0.30, "y": 0.26, "w": 0.2, "h": 0.2 },
          { "id": "n3", "type": "card", "title": "Root DNS", "sub": "Finds .com TLD", "color": "#f59e0b", "x": 0.54, "y": 0.26, "w": 0.2, "h": 0.2 },
          { "id": "n4", "type": "card", "title": "Auth Server", "sub": "Returns IP", "color": "#22c55e", "x": 0.76, "y": 0.26, "w": 0.19, "h": 0.2 }
        ]
      },
      "motionGfx": { "enabled": true, "type": "kpiCounters", "title": "DNS", "subtitle": "15ms Lookup, 4 Hops, Cached TTL" }
    }
  ]
}
```

---

## 5. Ready-to-Use User Prompts

- **Deep Technical Explainer**: *"Research how TCP 3-way handshake works and build a 3-scene 16:9 Explainer Studio video in Focus Mode with a live flow diagram, a Three.js networkGlobe intro, and a Remotion KPI overlay."*
- **YouTube Short (9:16)**: *"Make a 30-second 9:16 Short explaining MAC Addresses using the macAddress diagram template with value AA:BB:CC:11:22:33, Focus Mode ON, and a Remotion codeWindow showing OUI parsing."*
- **Data / Benchmark Video**: *"Compare SQLite vs PostgreSQL in 3 scenes with a Three.js barChart3d scene and a Remotion comparisonSplit overlay, then export both the GitHub Pages link and Remotion TSX."*
