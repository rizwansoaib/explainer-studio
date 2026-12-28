# Explainer Studio — GitHub Pages + Gemini MCP + Three.js & Remotion

Host `index.html` statically on **GitHub Pages** with **zero backend**, and connect **Gemini** via the included zero-dependency local `stdio` MCP server (`mcp-server/server.mjs`).

## 1. Host on GitHub Pages (Zero Backend — 60 Seconds)

1. Push this folder (`index.html`, `AGENT_GUIDE.md`, `mcp-server/`, `README.md`) to a GitHub repository (e.g. `explainer-studio`).
2. Go to **Repository → Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**.
3. Your studio is live at `https://<YOUR_USERNAME>.github.io/explainer-studio/`.

## 2. Connect to Gemini (MCP `stdio` Config)

No `npm install` is required — `mcp-server/server.mjs` uses pure Node.js (`>= 18`). Add this to your Gemini CLI / MCP client config (`settings.json` / `mcpServers`):

```json
{
  "mcpServers": {
    "explainer-studio": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/explainer-studio-mcp/mcp-server/server.mjs"],
      "env": {
        "STUDIO_URL": "https://<YOUR_USERNAME>.github.io/explainer-studio/"
      }
    }
  }
}
```

## 3. Generate Videos from a Prompt

Ask Gemini:
> *"Research how HTTPS TLS 1.3 works and use explainer-studio to build a 4-scene 16:9 animated explainer with a Three.js networkGlobe intro, a live flow diagram, Remotion KPI cards, and give me the GitHub Pages link."*

Gemini will call the MCP tools, validate layout & readability, save `project.json` (plus optional `ExplainerComposition.tsx` for Remotion), and return a **1-click `#project=gz:...` GitHub Pages URL**. Open the URL and click **Export HD Video** (rendered 100% client-side in your browser).

## 4. Using Without MCP (Gemini Web / Gems)

Paste `AGENT_GUIDE.md` into a **Gemini Gem** or custom instructions. Gemini will output an `explainer-studio-v3` JSON block — drop the `.json` file onto your GitHub Pages window (or click **JSON → Apply JSON**).
