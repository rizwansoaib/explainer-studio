<div align="center">

# 🎬 Explainer Studio

**Zero-Backend Browser Video Engine · Interactive Diagrams · Three.js 3D · Remotion Motion Graphics · Remote Gemini MCP Server**

[![Live Studio](https://img.shields.io/badge/▶_Live_Studio-GitHub_Pages-6366f1?style=for-the-badge)](https://rizwansoaib.github.io/explainer-studio/)
[![Remote MCP](https://img.shields.io/badge/⚡_Remote_MCP-Cloudflare_Worker-f97316?style=for-the-badge)](https://explainer-studio.rizwansoaib.workers.dev/)
[![Zero Backend](https://img.shields.io/badge/Zero_Backend-100%25_Client--Side-22c55e?style=for-the-badge)](#-why-explainer-studio)
[![Export](https://img.shields.io/badge/Export-4K_60FPS_MP4%2FWebM-38bdf8?style=for-the-badge)](#-features)

[**Launch Studio →**](https://rizwansoaib.github.io/explainer-studio/) · [**MCP Health Check →**](https://explainer-studio.rizwansoaib.workers.dev/) · [**AI Agent Guide →**](./AGENT_GUIDE.md) · [**Gemini Skill / Gem Prompt →**](./SKILL.md)

</div>

---

## ✨ Why Explainer Studio?

Most AI video tools require paid servers, watermarks, or heavy desktop software. **Explainer Studio** runs **100% in your browser** on GitHub Pages — and connects directly to **Gemini** through a live **Remote MCP Server** so you can go from **a single prompt → researched script → animated diagrams + 3D graphics → 4K 60 FPS video export** in under 60 seconds.

- **Prompt-to-Video with Gemini MCP**: Ask Gemini to research any topic (DNS, Kubernetes, AI, Finance, History, Biology) and generate a clickable `#project=gz:...` link that opens ready to play and export.
- **Broadcast-Quality Animated Diagrams**: Studio glassmorphism cards with auto-wrapping typography, cumulative step-by-step spotlighting, animated glowing `flowLine` arrows, image node uploads, and 8 auto-layouts (`flow`, `stack`, `grid`, `hub`, `comparison`, `timeline`, `architecture`, `row`).
- **Real-Time Three.js 3D + Remotion Motion Graphics**: Built-in WebGL 3D scenes (`networkGlobe`, `dataCubes`, `neuralNet3d`, `chipCore3d`, `orbitRings3d`, `barChart3d`), spring-physics Remotion overlays (KPI counters, lower-thirds, code windows, progress timelines, split comparisons), plus 1-click **`ExplainerComposition.tsx`** export.
- **9:16 YouTube Shorts / Reels Safe Zones**: Automatic caption & diagram protection plus a live preview overlay showing Like, Comment, Share, and Description zones (never baked into exports).
- **1-Click Focus Mode (Zero Distractions)**: Instantly kills camera shake, booming shockwave circles, rack-focus blur, and distracting particles while keeping diagrams razor-sharp.

---

## 🚀 Quick Start (Choose Your Workflow)

### Option 1: Gemini Web (`gemini.google.com`) — Developer / MCP Mode *(Recommended)*

Connect the live Remote MCP Server directly inside **Gemini** — zero local setup or installs needed:

1. Open **[gemini.google.com](https://gemini.google.com)** → **Settings / Tools → Connect to an MCP server**.
2. Paste this live Remote MCP Server URL:
   ```text
   https://explainer-studio.rizwansoaib.workers.dev/mcp
   ```
3. Click **Connect**. Gemini now has 5 live tools:
   - `get_studio_capabilities`
   - `plan_explainer_storyboard`
   - `build_explainer_video`
   - `validate_explainer_project`
   - `encode_project_to_url`
4. Prompt Gemini on **any topic**:
   > *"Research how DNS lookup works and use `plan_explainer_storyboard` + `build_explainer_video` to create a 4-scene 9:16 YouTube Short in Focus Mode with a Three.js `networkGlobe` intro, a step-by-step animated DNS flow diagram, and Remotion KPI counters. Return the clickable Studio link."*
5. Click the returned **`https://rizwansoaib.github.io/explainer-studio/#project=gz:...`** link, preview with **▶ Play All**, and click **Export HD Video**.

---

### Option 2: Gemini Gems / Skills Mode *(Works With or Without MCP)*

Want a dedicated one-click AI Video Director inside Gemini Gems or Skills?

1. Open **[`SKILL.md`](./SKILL.md)** in this repository and copy its full instructions.
2. Create a new **Gem** (or Skill) named **`Explainer Studio Director`** and paste the instructions.
3. Ask for any explainer video:
   - **With MCP connected**: Your Gem calls `build_explainer_video` automatically and gives you a 1-click GitHub Pages link.
   - **Without MCP**: Your Gem outputs a clean `explainer-studio-v3` JSON block — open [rizwansoaib.github.io/explainer-studio](https://rizwansoaib.github.io/explainer-studio/), click **JSON → Apply JSON** (or drag-and-drop the `.json` file onto the canvas).

---

### Option 3: Gemini CLI / Cursor / Claude Desktop (Local `stdio` or Remote MCP)

Add to your `~/.gemini/settings.json` (or MCP config):

**Using the live Cloudflare Worker (Remote HTTP):**
```json
{
  "mcpServers": {
    "explainer-studio": {
      "httpUrl": "https://explainer-studio.rizwansoaib.workers.dev/mcp"
    }
  }
}
```

**Or run locally with zero `npm install` (Node.js 18+):**
```json
{
  "mcpServers": {
    "explainer-studio": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/explainer-studio/mcp-server/server.mjs"],
      "env": {
        "STUDIO_URL": "https://rizwansoaib.github.io/explainer-studio/"
      }
    }
  }
}
```

---

## 🎯 Features at a Glance

| Category | Capabilities |
| :--- | :--- |
| **Kinetic Text Engine** | 120+ inline tags (`*highlight*`, `[badge]`, `==marker==`, `_underline_`, `{code:term}`, `^slam^`), 100 sample scripts, double-click live word editor |
| **Interactive Diagram Studio** | Studio glass cards with auto-wrap, cumulative step-by-step spotlighting, animated glowing `flowLine` arrows (`fromId → toId`), **🖼 +Image** node upload, **🔗 Connect**, freehand Pen (with auto-correct shapes), Highlighter, Sparkle trails, Smart Alignment Guides, Undo/Redo |
| **Three.js 3D Engine** | 6 real-time WebGL scenes (`networkGlobe`, `dataCubes`, `neuralNet3d`, `chipCore3d`, `orbitRings3d`, `barChart3d`) composited directly into HD video exports |
| **Remotion Motion Graphics** | Spring-physics `lowerThirdCard`, `kpiCounters`, `progressTimeline`, `codeWindow`, `comparisonSplit`, `calloutBadge` + 1-click **`ExplainerComposition.tsx`** export |
| **9:16 Shorts/Reels Safe Zones** | **📱 9:16 Safe** preview guide (Like/Comment/Share/Description silhouettes — never exported) + automatic safe-zone lift for captions & diagrams |
| **Focus & Anti-Distraction VFX** | 1-click **🎯 Focus**, **🧘 Calm**, **✨ Full VFX** + individual **No Shaky**, **No Boom Circles**, **No Blur/Haze**, **No Distractions** toggles |
| **Multi-Scene & Export** | Multi-scene sequencer (`▶ Play All`), exact per-scene timing (`Auto`, `2s`, `5s`, `10s`, `15s`, custom), 720p/1080p/2K/4K at 30/60 FPS MP4/WebM with synced Web Audio SFX |

---

## 💡 Copy-Paste Prompt Ideas

- **Networking (9:16 Short):** *"Explain how HTTPS TLS 1.3 works in a 35-second 9:16 Short using Focus Mode, a Three.js `networkGlobe` hook, a 4-step animated diagram board with `revealStepByStep: true`, and Remotion KPI counters."*
- **System Design (16:9):** *"Build a 4-scene 16:9 video explaining Kubernetes Pods, Services, and Ingress using an `architecture` diagram board, a `codeWindow` YAML snippet, and `dataCubes` 3D visuals."*
- **Finance / Data (16:9):** *"Create a 3-scene explainer comparing Index Funds vs Individual Stocks with a `comparison` diagram board and a Three.js `barChart3d` showing 10-year compounding."*
- **Custom Images:** *"Create a 3-scene diagram board where I can drop my own architecture screenshots using `imageUrl` nodes connected with animated glowing arrows."*

---

## 🛠️ Self-Host Your Own Copy (2 Minutes, 100% Free)

1. **Fork** this repo (`rizwansoaib/explainer-studio`).
2. Enable **Settings → Pages → Source: `main` / `/ (root)`** — your studio is live at `https://<your-username>.github.io/explainer-studio/`.
3. *(Optional)* Deploy `mcp-server/worker.js` to **Cloudflare Workers** (free tier), update `STUDIO_URL` on line 12 to your GitHub Pages URL, and connect `https://<your-worker>.workers.dev/mcp` in Gemini.

---

## ⭐ Support the Project

If **Explainer Studio** saves you hours of video editing, please **Star ⭐ this repository** on GitHub and share your generated videos! Contributions, new 3D scenes, diagram layouts, and pull requests are welcome.
