#!/usr/bin/env node
/**
 * Explainer Studio MCP Server (Zero-Dependency stdio JSON-RPC 2.0)
 * Connects Gemini / MCP clients to a statically hosted GitHub Pages Explainer Studio (index.html).
 * Zero web backend required — projects open directly via compressed #project=gz:... URLs or JSON v3 files.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import zlib from 'node:zlib';

const DEFAULT_STUDIO_URL = process.env.STUDIO_URL || 'https://YOUR_USERNAME.github.io/explainer-studio/';
const OUTPUT_DIR = process.env.EXPLAINER_OUT_DIR || path.resolve(process.cwd(), 'explainer-outputs');

const CAPABILITIES = {
  engine: 'explainer-studio-v3',
  aspectRatios: ['16:9', '9:16', '1:1', '4:5'],
  presets: ['saas', 'cyber', 'editorial', 'minimal', 'neon', 'corporate'],
  vfxFocusModes: ['focus', 'calm', 'full'],
  diagramTemplates: [
    { id: 'macAddress', desc: '48-bit MAC address breakdown (OUI, NIC, Unicast/Multicast, U/L bit)', defaultVal: '01:23:45:67:89:AB' },
    { id: 'ipv4Packet', desc: 'IPv4 Packet / Header bit-field diagram', defaultVal: '192.168.1.10' },
    { id: 'httpFlow', desc: 'Client-Server HTTP Request/Response flow', defaultVal: 'GET /api/v1/data' },
    { id: 'cpuCycle', desc: 'Fetch-Decode-Execute CPU instruction cycle', defaultVal: 'ADD R1, R2' },
    { id: 'aiPipeline', desc: 'AI / LLM Tokenization → Attention → Output pipeline', defaultVal: 'Prompt → Response' },
    { id: 'salesFunnel', desc: 'Multi-stage conversion / growth funnel', defaultVal: '100K → 4.2K' },
    { id: 'budgetSplit', desc: 'Visual allocation & ratio breakdown', defaultVal: '50 / 30 / 20' }
  ],
  liveBoardLayouts: ['flow', 'row', 'grid', 'stack', 'hub'],
  liveBoardElementTypes: ['card', 'badge', 'textTitle', 'text', 'textNote', 'plainLine', 'flowLine', 'elbowLine', 'uBracketDown', 'uBracketUp'],
  threejsScenes: [
    { id: 'networkGlobe', desc: '3D wireframe Earth + orbital packet rings (ideal for DNS, IP, MAC, Cloud, Global scale)' },
    { id: 'dataCubes', desc: '3D holographic floating server/data cubes (ideal for Microservices, Blockchain, Docker, Databases)' },
    { id: 'neuralNet3d', desc: '3D multi-layer neural network nodes & synapses (ideal for AI, ML, Transformers)' },
    { id: 'chipCore3d', desc: '3D silicon microchip die with bus pins (ideal for CPU, GPU, Hardware, Firmware)' },
    { id: 'orbitRings3d', desc: '3D gyroscopic orbital rings & core (ideal for Physics, Ecosystems, Platforms)' },
    { id: 'barChart3d', desc: '3D extruded animated metric bars driven by customData (ideal for Benchmarks, Finance, Growth)' }
  ],
  remotionMotionGfx: [
    { id: 'lowerThirdCard', desc: 'Spring-animated broadcast lower-third title + subtitle card' },
    { id: 'kpiCounters', desc: 'Top animated KPI metric cards (comma-separated in subtitle, e.g. "48 Bits, 6 Octets, Layer 2")' },
    { id: 'progressTimeline', desc: 'Animated chapter progress bar at top of screen' },
    { id: 'codeWindow', desc: 'macOS-style animated code/terminal card (comma-separated lines in subtitle)' },
    { id: 'comparisonSplit', desc: 'Animated A vs B split comparison cards (2 comma-separated items in subtitle)' },
    { id: 'calloutBadge', desc: 'Spring-animated floating top-right pill badge' }
  ],
  inlineScriptTags: {
    highlight: '*word*',
    slam: '^word^',
    underline: '_word_',
    badge: '[word]',
    circle: '@word@',
    marker: '==word==',
    zoom: '>>word<<',
    glitch: '~word~',
    neon: '{neon:word}',
    code: '{code:word}'
  }
};

// In-memory project registry keyed by projectId
const projects = new Map();

function makeDefaultVfx(mood = 'focus') {
  const isFocus = mood === 'focus';
  const isCalm = mood === 'calm';
  return {
    vfxEnabled: true,
    bgEnabled: true,
    opticalEnabled: true,
    overlaysEnabled: !isFocus,
    focusMode: isFocus,
    noShake: isFocus || isCalm,
    noBoomCircles: isFocus || isCalm,
    noBlur: isFocus || isCalm,
    noDistractions: isFocus,
    diagramAutoSteady: true
  };
}

function getProjectOrThrow(projectId) {
  const p = projects.get(projectId);
  if (!p) throw new Error(`Project "${projectId}" not found. Call create_project first.`);
  return p;
}

function getSceneOrThrow(proj, sceneIndex) {
  const idx = sceneIndex == null ? proj.scenes.length - 1 : Number(sceneIndex);
  if (idx < 0 || idx >= proj.scenes.length) {
    throw new Error(`Invalid sceneIndex ${idx}. Project has ${proj.scenes.length} scene(s).`);
  }
  return proj.scenes[idx];
}

function toBase64Url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodeProjectHash(proj) {
  const gz = zlib.gzipSync(Buffer.from(JSON.stringify(proj), 'utf8'));
  return 'gz:' + toBase64Url(gz);
}

function autoLayoutDiagramItems(layout = 'flow', nodes = [], autoConnect = true) {
  const items = [];
  const list = Array.isArray(nodes) ? nodes : [];
  const n = list.length;
  if (!n) return items;

  const placed = [];
  list.forEach((nd, i) => {
    let x = 0.1, y = 0.22, w = 0.22, h = 0.18;
    if (layout === 'row' || layout === 'flow') {
      const gap = 0.04;
      w = Math.min(0.24, (0.86 - gap * (n - 1)) / n);
      h = 0.2;
      const startX = (1 - (w * n + gap * (n - 1))) / 2;
      x = startX + i * (w + gap);
      y = 0.26;
    } else if (layout === 'stack') {
      w = 0.56;
      h = Math.min(0.14, 0.62 / n);
      x = 0.22;
      y = 0.12 + i * (h + 0.03);
    } else if (layout === 'hub') {
      if (i === 0) {
        w = 0.24; h = 0.18; x = 0.38; y = 0.28;
      } else {
        const ang = ((i - 1) / Math.max(1, n - 1)) * Math.PI * 2 - Math.PI / 2;
        w = 0.21; h = 0.15;
        x = Math.max(0.05, Math.min(0.74, 0.395 + Math.cos(ang) * 0.32));
        y = Math.max(0.08, Math.min(0.58, 0.29 + Math.sin(ang) * 0.22));
      }
    } else {
      // grid
      const cols = Math.min(3, Math.ceil(Math.sqrt(n)));
      const rows = Math.ceil(n / cols);
      const r = Math.floor(i / cols);
      const c = i % cols;
      w = Math.min(0.26, 0.82 / cols);
      h = Math.min(0.2, 0.58 / rows);
      const gx = (1 - cols * w - (cols - 1) * 0.04) / 2;
      x = gx + c * (w + 0.04);
      y = 0.14 + r * (h + 0.05);
    }

    const item = {
      id: `ai_node_${i + 1}`,
      type: nd.type || 'card',
      title: nd.title || `Step ${i + 1}`,
      sub: nd.sub || '',
      icon: nd.icon || '',
      badge: nd.badge || '',
      color: nd.color || ['#38bdf8', '#a855f7', '#22c55e', '#f59e0b', '#ec4899', '#06b6d4'][i % 6],
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      w: Number(w.toFixed(3)),
      h: Number(h.toFixed(3)),
      step: nd.step != null ? nd.step : -1,
      anim: nd.anim || 'pop'
    };
    items.push(item);
    placed.push(item);
  });

  if (autoConnect && placed.length > 1) {
    if (layout === 'hub') {
      const hub = placed[0];
      for (let i = 1; i < placed.length; i++) {
        const t = placed[i];
        items.push({
          id: `ai_conn_${i}`,
          type: 'flowLine',
          title: t.edgeLabel || '',
          color: t.color,
          x: Number((hub.x + hub.w / 2).toFixed(3)),
          y: Number((hub.y + hub.h / 2).toFixed(3)),
          x2: Number((t.x + t.w / 2).toFixed(3)),
          y2: Number((t.y + t.h / 2).toFixed(3)),
          w: 0.1, h: 0.04, step: -1
        });
      }
    } else {
      for (let i = 0; i < placed.length - 1; i++) {
        const a = placed[i], b = placed[i + 1];
        const horizontal = Math.abs((b.y + b.h / 2) - (a.y + a.h / 2)) < 0.12;
        items.push({
          id: `ai_conn_${i + 1}`,
          type: 'flowLine',
          title: b.edgeLabel || '',
          color: a.color,
          x: Number((horizontal ? a.x + a.w : a.x + a.w / 2).toFixed(3)),
          y: Number((horizontal ? a.y + a.h / 2 : a.y + a.h).toFixed(3)),
          x2: Number((horizontal ? b.x : b.x + b.w / 2).toFixed(3)),
          y2: Number((horizontal ? b.y + b.h / 2 : b.y).toFixed(3)),
          w: 0.1, h: 0.04, step: -1
        });
      }
    }
  }
  return items;
}

function generateRemotionTsx(proj) {
  const fps = 30;
  const isVert = proj.aspect === '9:16';
  const W = isVert ? 1080 : (proj.aspect === '1:1' ? 1080 : 1920);
  const H = isVert ? 1920 : 1080;
  const clean = (s) => String(s || '').replace(/[*^_~@!]|==|>>|<<|\[[^\]]+\]|\{[^}]+\}/g, '').replace(/\s+/g, ' ').trim();
  const defs = proj.scenes.map((sc, i) => ({
    id: `scene-${i + 1}`,
    name: sc.name || `Scene ${i + 1}`,
    durationInFrames: Math.max(60, Math.round((sc.targetDuration || 6) * fps)),
    text: clean(sc.script),
    accent: (sc.layout && sc.layout.accentColor) || '#38bdf8',
    bg: (sc.vfx && sc.vfx.bgCol1) || '#0b1020',
    threeScene: (sc.three3d && sc.three3d.enabled) ? sc.three3d.scene : null,
    motionGfx: (sc.motionGfx && sc.motionGfx.enabled) ? sc.motionGfx : null,
    items: (sc.diagram && sc.diagram.enabled && Array.isArray(sc.diagram.items)) ? sc.diagram.items : []
  }));
  const totalFrames = defs.reduce((a, b) => a + b.durationInFrames, 0);
  return `import React from 'react';
import { AbsoluteFill, Composition, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const SCENES = ${JSON.stringify(defs, null, 2)};

const SceneView: React.FC<{ scene: typeof SCENES[number] }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: scene.bg, color: '#f8fafc', fontFamily: 'Inter, sans-serif', padding: 64 }}>
      {scene.motionGfx && (
        <div style={{
          position: 'absolute', top: 36, right: 48, padding: '10px 22px', borderRadius: 999,
          backgroundColor: scene.accent, color: '#090d16', fontWeight: 800, fontSize: 22,
          transform: \`translateY(\${(1 - enter) * -30}px)\`, opacity
        }}>
          {scene.motionGfx.title || scene.name}
        </div>
      )}
      <div style={{ marginTop: 'auto', textAlign: 'center', fontSize: ${isVert ? 46 : 52}, fontWeight: 800, opacity }}>
        {scene.text}
      </div>
    </AbsoluteFill>
  );
};

export const ExplainerComposition: React.FC = () => {
  let offset = 0;
  return (
    <AbsoluteFill>
      {SCENES.map((sc) => {
        const from = offset;
        offset += sc.durationInFrames;
        return <Sequence key={sc.id} from={from} durationInFrames={sc.durationInFrames}><SceneView scene={sc} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition id="ExplainerStudioVideo" component={ExplainerComposition} durationInFrames={${totalFrames}} fps={${fps}} width={${W}} height={${H}} />
);
`;
}

const TOOLS = [
  {
    name: 'get_studio_capabilities',
    description: 'Returns all supported Explainer Studio diagram templates, Three.js 3D scenes, Remotion motion graphics modules, aspect ratios, inline script tags, and Focus/VFX modes.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'create_project',
    description: 'Create a new Explainer Studio v3 project (zero-backend GitHub Pages compatible). Defaults to Focus Mode for clean, steady, blur-free diagrams.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Project title' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:5'], default: '16:9' },
        preset: { type: 'string', default: 'saas' },
        mood: { type: 'string', enum: ['focus', 'calm', 'full'], default: 'focus' },
        accentColor: { type: 'string', default: '#38bdf8' }
      },
      required: ['title']
    }
  },
  {
    name: 'add_scene',
    description: 'Add a timed scene to the multi-scene explainer project with kinetic script text and optional duration.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        name: { type: 'string' },
        script: { type: 'string', description: 'Concise script with optional inline tags like *highlight*, [badge], ==marker==' },
        targetDuration: { type: 'number', description: 'Exact duration in seconds (0.5 to 180), or omit for auto timing' },
        showCaptions: { type: 'boolean', default: true }
      },
      required: ['projectId', 'script']
    }
  },
  {
    name: 'use_diagram_template',
    description: 'Attach a built-in step-by-step Diagram Template (e.g. macAddress, ipv4Packet, httpFlow, cpuCycle, aiPipeline, salesFunnel, budgetSplit) to a scene.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        sceneIndex: { type: 'number' },
        template: { type: 'string', enum: ['macAddress', 'ipv4Packet', 'httpFlow', 'cpuCycle', 'aiPipeline', 'salesFunnel', 'budgetSplit'] },
        customVal: { type: 'string', description: 'Custom value displayed in the template, e.g. 01:23:45:67:89:AB' }
      },
      required: ['projectId', 'template']
    }
  },
  {
    name: 'build_diagram_board',
    description: 'Auto-layout an interactive custom diagram board (nodes + auto-connected arrows) for a scene without manual pixel math.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        sceneIndex: { type: 'number' },
        layout: { type: 'string', enum: ['flow', 'row', 'grid', 'stack', 'hub'], default: 'flow' },
        autoConnect: { type: 'boolean', default: true },
        nodes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              sub: { type: 'string' },
              icon: { type: 'string' },
              badge: { type: 'string' },
              color: { type: 'string' },
              edgeLabel: { type: 'string' }
            },
            required: ['title']
          }
        }
      },
      required: ['projectId', 'nodes']
    }
  },
  {
    name: 'configure_threejs_3d',
    description: 'Enable and configure a real-time WebGL Three.js 3D scene layer for a scene (rendered in preview and exported in HD video).',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        sceneIndex: { type: 'number' },
        enabled: { type: 'boolean', default: true },
        scene: { type: 'string', enum: ['networkGlobe', 'dataCubes', 'neuralNet3d', 'chipCore3d', 'orbitRings3d', 'barChart3d'] },
        opacity: { type: 'number', default: 0.78 },
        speed: { type: 'number', default: 0.8 },
        accent: { type: 'string' },
        customData: {
          type: 'array',
          description: 'For barChart3d: array of { label, value }',
          items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'number' } } }
        }
      },
      required: ['projectId', 'scene']
    }
  },
  {
    name: 'configure_remotion_gfx',
    description: 'Enable and configure spring-physics Remotion-style motion graphics overlay for a scene.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        sceneIndex: { type: 'number' },
        enabled: { type: 'boolean', default: true },
        type: { type: 'string', enum: ['lowerThirdCard', 'kpiCounters', 'progressTimeline', 'codeWindow', 'comparisonSplit', 'calloutBadge'] },
        title: { type: 'string' },
        subtitle: { type: 'string', description: 'Comma-separated items, metrics, or code lines' }
      },
      required: ['projectId', 'type', 'title']
    }
  },
  {
    name: 'set_visual_mood',
    description: 'Configure Focus / Calm / Full VFX mode and anti-distraction flags (noShake, noBoomCircles, noBlur, noDistractions) on a project or scene.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        sceneIndex: { type: 'number', description: 'Optional: apply to specific scene, or omit for entire project' },
        mode: { type: 'string', enum: ['focus', 'calm', 'full'] },
        noShake: { type: 'boolean' },
        noBoomCircles: { type: 'boolean' },
        noBlur: { type: 'boolean' },
        noDistractions: { type: 'boolean' }
      },
      required: ['projectId']
    }
  },
  {
    name: 'validate_project',
    description: 'Audit project scenes for readability, word density, diagram safety, and Focus Mode best practices before generating the final link.',
    inputSchema: {
      type: 'object',
      properties: { projectId: { type: 'string' } },
      required: ['projectId']
    }
  },
  {
    name: 'generate_studio_link_and_files',
    description: 'Generate a zero-backend GitHub Pages #project=gz:... URL that opens the complete animated explainer video in Explainer Studio, plus save project.json and optional Remotion TSX.',
    inputSchema: {
      type: 'object',
      properties: {
        projectId: { type: 'string' },
        studioBaseUrl: { type: 'string', description: 'Your GitHub Pages URL (defaults to STUDIO_URL env var)' },
        autoplay: { type: 'boolean', default: false },
        writeFiles: { type: 'boolean', default: true },
        includeRemotionTsx: { type: 'boolean', default: false }
      },
      required: ['projectId']
    }
  }
];

function handleToolCall(name, args = {}) {
  if (name === 'get_studio_capabilities') {
    return CAPABILITIES;
  }
  if (name === 'create_project') {
    const id = 'proj_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const vfx = makeDefaultVfx(args.mood || 'focus');
    const proj = {
      engine: 'explainer-studio-v3',
      projectId: id,
      title: args.title || 'Untitled Explainer',
      aspect: args.aspect || '16:9',
      pace: 1,
      preset: args.preset || 'saas',
      layout: { accentColor: args.accentColor || '#38bdf8' },
      vfx,
      sfx: { enabled: false },
      scenes: []
    };
    projects.set(id, proj);
    return { projectId: id, status: 'created', aspect: proj.aspect, mood: args.mood || 'focus' };
  }
  if (name === 'add_scene') {
    const proj = getProjectOrThrow(args.projectId);
    const idx = proj.scenes.length;
    const sc = {
      name: args.name || `Scene ${idx + 1}`,
      script: args.script,
      pace: proj.pace,
      targetDuration: args.targetDuration ?? null,
      preset: proj.preset,
      layout: { ...proj.layout },
      vfx: { ...proj.vfx },
      sfx: { ...proj.sfx },
      diagram: { enabled: false, mode: 'vector', template: 'macAddress', customVal: '', showCaptions: args.showCaptions !== false, items: [], steps: [] },
      three3d: { enabled: false, scene: 'networkGlobe', opacity: 0.78, speed: 0.8 },
      motionGfx: { enabled: false, type: 'lowerThirdCard', title: proj.title, subtitle: '' }
    };
    proj.scenes.push(sc);
    return { projectId: proj.projectId, sceneIndex: idx, totalScenes: proj.scenes.length };
  }
  if (name === 'use_diagram_template') {
    const proj = getProjectOrThrow(args.projectId);
    const sc = getSceneOrThrow(proj, args.sceneIndex);
    sc.diagram.enabled = true;
    sc.diagram.mode = 'vector';
    sc.diagram.template = args.template;
    if (args.customVal) sc.diagram.customVal = args.customVal;
    sc.vfx.diagramAutoSteady = true;
    return { status: 'diagram_template_set', template: args.template, customVal: sc.diagram.customVal };
  }
  if (name === 'build_diagram_board') {
    const proj = getProjectOrThrow(args.projectId);
    const sc = getSceneOrThrow(proj, args.sceneIndex);
    const items = autoLayoutDiagramItems(args.layout || 'flow', args.nodes || [], args.autoConnect !== false);
    sc.diagram.enabled = true;
    sc.diagram.mode = 'live';
    sc.diagram.items = items;
    sc.vfx.diagramAutoSteady = true;
    return { status: 'diagram_board_built', layout: args.layout || 'flow', elementCount: items.length };
  }
  if (name === 'configure_threejs_3d') {
    const proj = getProjectOrThrow(args.projectId);
    const sc = getSceneOrThrow(proj, args.sceneIndex);
    sc.three3d = {
      enabled: args.enabled !== false,
      scene: args.scene,
      opacity: args.opacity ?? 0.78,
      speed: args.speed ?? 0.8,
      accent: args.accent || proj.layout.accentColor || '#38bdf8',
      customData: args.customData || []
    };
    return { status: 'threejs_3d_configured', three3d: sc.three3d };
  }
  if (name === 'configure_remotion_gfx') {
    const proj = getProjectOrThrow(args.projectId);
    const sc = getSceneOrThrow(proj, args.sceneIndex);
    sc.motionGfx = {
      enabled: args.enabled !== false,
      type: args.type,
      title: args.title,
      subtitle: args.subtitle || ''
    };
    return { status: 'remotion_gfx_configured', motionGfx: sc.motionGfx };
  }
  if (name === 'set_visual_mood') {
    const proj = getProjectOrThrow(args.projectId);
    const targets = args.sceneIndex != null ? [getSceneOrThrow(proj, args.sceneIndex).vfx] : [proj.vfx, ...proj.scenes.map(s => s.vfx)];
    targets.forEach(v => {
      if (args.mode) Object.assign(v, makeDefaultVfx(args.mode));
      if (args.noShake != null) v.noShake = !!args.noShake;
      if (args.noBoomCircles != null) v.noBoomCircles = !!args.noBoomCircles;
      if (args.noBlur != null) v.noBlur = !!args.noBlur;
      if (args.noDistractions != null) v.noDistractions = !!args.noDistractions;
    });
    return { status: 'visual_mood_updated', appliedTo: targets.length };
  }
  if (name === 'validate_project') {
    const proj = getProjectOrThrow(args.projectId);
    const warnings = [];
    if (!proj.scenes.length) warnings.push('Project has 0 scenes. Call add_scene first.');
    proj.scenes.forEach((sc, i) => {
      const words = String(sc.script || '').trim().split(/\s+/).filter(Boolean).length;
      if (words > 28) warnings.push(`Scene ${i + 1} has ${words} words (recommend <= 22 words for crisp kinetic readability).`);
      if (sc.diagram.enabled && !sc.vfx.diagramAutoSteady && !sc.vfx.focusMode) {
        warnings.push(`Scene ${i + 1} has a diagram without Focus Mode or Auto-Steady enabled.`);
      }
      if (sc.diagram.mode === 'live' && sc.diagram.items.filter(x => x.type === 'card').length > 6) {
        warnings.push(`Scene ${i + 1} has >6 live board cards; consider splitting across 2 scenes.`);
      }
    });
    return { valid: warnings.length === 0, sceneCount: proj.scenes.length, warnings };
  }
  if (name === 'generate_studio_link_and_files') {
    const proj = getProjectOrThrow(args.projectId);
    if (!proj.scenes.length) throw new Error('Add at least one scene before generating link.');
    const payload = {
      engine: 'explainer-studio-v3',
      title: proj.title,
      aspect: proj.aspect,
      pace: proj.pace,
      preset: proj.preset,
      script: proj.scenes[0].script,
      layout: proj.layout,
      vfx: proj.vfx,
      sfx: proj.sfx,
      diagram: proj.scenes[0].diagram,
      three3d: proj.scenes[0].three3d,
      motionGfx: proj.scenes[0].motionGfx,
      scenes: proj.scenes
    };
    const hash = encodeProjectHash(payload);
    const base = (args.studioBaseUrl || DEFAULT_STUDIO_URL).split('#')[0];
    const flags = args.autoplay ? '&autoplay=1' : '';
    const studioUrl = `${base}#project=${hash}${flags}`;
    const files = {};
    if (args.writeFiles !== false) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
      const slug = (proj.title || proj.projectId).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'explainer';
      const jsonPath = path.join(OUTPUT_DIR, `${slug}.json`);
      fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2), 'utf8');
      files.projectJsonPath = jsonPath;
      if (args.includeRemotionTsx) {
        const tsxPath = path.join(OUTPUT_DIR, `${slug}.ExplainerComposition.tsx`);
        fs.writeFileSync(tsxPath, generateRemotionTsx(payload), 'utf8');
        files.remotionTsxPath = tsxPath;
      }
    }
    return {
      studioUrl,
      urlLength: studioUrl.length,
      sceneCount: payload.scenes.length,
      files,
      instructions: 'Open studioUrl in any browser (hosted on GitHub Pages) to preview and click Export HD Video.'
    };
  }
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try { req = JSON.parse(trimmed); } catch { return; }
  const { id, method, params } = req;
  if (method === 'notifications/initialized') return;
  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0', id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: 'explainer-studio-mcp', version: '1.0.0' }
        }
      });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const out = handleToolCall(params?.name, params?.arguments || {});
      send({
        jsonrpc: '2.0', id,
        result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] }
      });
    } else if (method === 'resources/list') {
      send({
        jsonrpc: '2.0', id,
        result: {
          resources: [{
            uri: 'explainer://agent-guide',
            name: 'Explainer Studio AI Agent Guide',
            mimeType: 'text/markdown'
          }]
        }
      });
    } else if (method === 'resources/read' && params?.uri === 'explainer://agent-guide') {
      const guidePath = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../AGENT_GUIDE.md');
      const text = fs.existsSync(guidePath) ? fs.readFileSync(guidePath, 'utf8') : 'See AGENT_GUIDE.md';
      send({ jsonrpc: '2.0', id, result: { contents: [{ uri: params.uri, mimeType: 'text/markdown', text }] } });
    } else if (id != null) {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    if (id != null) {
      send({ jsonrpc: '2.0', id, error: { code: -32000, message: err.message } });
    }
  }
});
