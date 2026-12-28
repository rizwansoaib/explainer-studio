/**
 * Explainer Studio — Universal Remote Streamable HTTP MCP Server (Cloudflare Worker)
 * Works for ANY topic & idea (Tech, Networking, AI, Science, History, Business, Coding, Finance, etc.)
 * Zero dependencies · 100% Stateless · Free Tier Compatible · Zero Backend Required
 *
 * Host UI: https://rizwansoaib.github.io/explainer-studio/
 *
 * Deploy:
 * 1. Cloudflare Dashboard -> Workers & Pages -> Create Worker -> Edit Code
 * 2. Paste this entire file and click Deploy
 * 3. In gemini.google.com -> Connect to an MCP server -> paste:
 *    https://<your-worker>.<your-subdomain>.workers.dev/mcp
 */

const STUDIO_URL = 'https://rizwansoaib.github.io/explainer-studio/';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id'
};

const TEMPLATE_KEYWORDS = {
  macAddress: /\b(mac\s*address|eui-?48|oui|nic\s*specific|ethernet\s*address|hardware\s*address)\b/i,
  ipv4Packet: /\b(ipv4|ip\s*header|ip\s*packet|ttl|checksum|subnet)\b/i,
  httpFlow: /\b(http|rest\s*api|get\s*request|post\s*request|status\s*code|200\s*ok|404)\b/i,
  cpuCycle: /\b(cpu\s*cycle|fetch\s*decode|instruction\s*cycle|alu|register|opcode)\b/i,
  aiPipeline: /\b(llm|transformer|tokeniz|attention\s*mechanism|rag\s*pipeline|ai\s*pipeline)\b/i,
  salesFunnel: /\b(sales\s*funnel|conversion\s*funnel|lead\s*funnel|marketing\s*funnel)\b/i,
  budgetSplit: /\b(budget\s*split|50\/30\/20|expense\s*breakdown|allocation\s*split)\b/i
};

const CAPABILITIES = {
  // STUDIO_PRO_WORKER_V35
  studioProFeatures: {
    animatedBackgrounds: ['aurora', 'cybergrid', 'studioLight', 'constellation', 'minimalDark', 'paperLight', 'default'],
    aiVoiceover: {
      enableDisable: true,
      accents: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'hi-IN', 'auto'],
      genders: ['female', 'male', 'auto'],
      tones: ['narrator', 'energetic', 'documentary', 'teacher', 'news'],
      modes: ['sentence', 'word']
    },
    broadcastPolish: {
      diagramPackets: 'Animated luminous data packets traveling along every fromId -> toId connector',
      progressBar: 'Sleek top cinema timeline progress bar',
      chapterPill: 'Auto-safe-zoned broadcast chapter pill (01 / 04 · SCENE NAME)',
      cinemaPolish: 'Subtle broadcast key-light & depth vignette'
    }
  },
  engine: 'explainer-studio-v3',
  studioUrl: STUDIO_URL,
  defaultDiagramRule: 'ALWAYS default to diagramBoard (custom nodes + animated flow arrows) for ANY general topic (DNS, TLS, Kubernetes, Docker, Git, React, Biology, History, Finance, Physics, Cooking, etc.). ONLY use diagramTemplate when the topic EXACTLY matches that template (e.g., use "macAddress" ONLY when the user explicitly asks about MAC addresses!).',
  aspectRatios: ['16:9', '9:16', '1:1', '4:5'],
  presets: ['saas', 'cyber', 'editorial', 'minimal', 'neon', 'corporate'],
  moods: ['focus', 'calm', 'full'],
  diagramTemplates: [
    { id: 'macAddress', useOnlyFor: 'MAC addresses / 48-bit OUI & NIC breakdown', defaultVal: '01:23:45:67:89:AB' },
    { id: 'ipv4Packet', useOnlyFor: 'IPv4 packet header fields', defaultVal: '192.168.1.10' },
    { id: 'httpFlow', useOnlyFor: 'HTTP Request/Response cycle', defaultVal: 'GET /api/v1/data' },
    { id: 'cpuCycle', useOnlyFor: 'CPU Fetch-Decode-Execute cycle', defaultVal: 'ADD R1, R2' },
    { id: 'aiPipeline', useOnlyFor: 'LLM / AI Tokenization & Attention pipeline', defaultVal: 'Prompt -> Response' },
    { id: 'salesFunnel', useOnlyFor: 'Marketing / Sales conversion funnel', defaultVal: '100K -> 4.2K' },
    { id: 'budgetSplit', useOnlyFor: 'Budget / Allocation ratio split', defaultVal: '50 / 30 / 20' }
  ],
  diagramBoardLayouts: ['flow', 'row', 'grid', 'stack', 'hub', 'comparison', 'timeline', 'architecture'],
  themes: ['midnightCyber', 'appleEditorial', 'fireshipDark', 'emeraldTech', 'sunsetCreator'],
  nodeTypes: ['card', 'image', 'badge', 'textTitle', 'text', 'textNote'],
  threejsScenes: [
    { id: 'networkGlobe', desc: '3D wireframe Earth + orbital packet rings (DNS, Internet, Cloud, Global scale)' },
    { id: 'dataCubes', desc: '3D floating holographic cubes (Microservices, Docker, Databases, Blockchain, Storage)' },
    { id: 'neuralNet3d', desc: '3D multi-layer neural network (AI, Machine Learning, Brain, Graphs)' },
    { id: 'chipCore3d', desc: '3D silicon microchip die (CPU, GPU, Hardware, Firmware, Embedded)' },
    { id: 'orbitRings3d', desc: '3D gyroscopic orbital rings (Physics, Ecosystems, Space, Systems)' },
    { id: 'barChart3d', desc: '3D animated metric bars driven by customData (Benchmarks, Stats, Finance, Growth)' }
  ],
  remotionMotionGfx: [
    { id: 'lowerThirdCard', desc: 'Spring-animated lower-third title + subtitle card' },
    { id: 'kpiCounters', desc: 'Animated KPI metric cards (comma-separated in subtitle)' },
    { id: 'progressTimeline', desc: 'Animated chapter progress bar at top of screen' },
    { id: 'codeWindow', desc: 'macOS-style animated code/terminal window (comma-separated lines in subtitle)' },
    { id: 'comparisonSplit', desc: 'Animated A vs B split comparison cards (2 comma-separated items in subtitle)' },
    { id: 'calloutBadge', desc: 'Spring-animated floating top-right pill badge' }
  ],
  inlineTags: {
    highlight: '*word*',
    badge: '[word]',
    marker: '==word==',
    underline: '_word_',
    slam: '^word^',
    code: '{code:word}'
  },
  features: [
    '9:16 YouTube Shorts / Reels Safe-Zone auto-layout (keeps diagrams & captions clear of Like/Comment/Share/Description)',
    'Dynamic edge-to-edge animated glowing flow arrows (fromId -> toId) that stay connected when dragged',
    'Image node support (pass imageUrl or data URI inside any diagramBoard node to connect generated/uploaded images with animated arrows)',
    'Step-by-step progressive reveal (set revealStepByStep: true on diagramBoard to sync nodes to sentences)',
    'Focus Mode anti-distraction protection (zero shake, zero booming circles, zero blur on diagrams)'
  ]
};

function makeVfx(mood = 'focus') {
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

function autoLayoutBoard(layout = 'flow', nodes = [], autoConnect = true, aspect = '16:9', revealStepByStep = false) {
  const items = [];
  const list = Array.isArray(nodes) ? nodes : [];
  const n = list.length;
  if (!n) return items;

  const isVert = aspect === '9:16';
  const effLayout = (isVert && (layout === 'row' || layout === 'flow') && n > 2) ? 'stack' : layout;
  const minX = 0.05;
  const maxX = isVert ? 0.80 : 0.95;
  const availW = maxX - minX;
  const minY = isVert ? 0.12 : 0.14;
  const maxY = isVert ? 0.56 : 0.69;
  const availH = maxY - minY;

  const palette = ['#38bdf8', '#a855f7', '#22c55e', '#f59e0b', '#ec4899', '#06b6d4'];
  const placed = [];

  list.forEach((nd, i) => {
    let x = minX, y = minY + 0.06, w = 0.22, h = 0.18;
    if (effLayout === 'row' || effLayout === 'flow') {
      const gap = 0.05;
      w = Math.min(0.24, (availW - gap * (n - 1)) / n);
      h = Math.min(0.22, availH * 0.52);
      const startX = minX + (availW - (w * n + gap * (n - 1))) / 2;
      x = startX + i * (w + gap);
      y = minY + (availH - h) / 2;
    } else if (effLayout === 'stack') {
      const gapY = 0.04;
      w = Math.min(0.70, availW * 0.94);
      h = Math.min(0.125, (availH - gapY * (n - 1)) / n);
      x = minX + (availW - w) / 2;
      y = minY + i * (h + gapY);
    } else if (effLayout === 'comparison' && n >= 2) {
      const gap = 0.06;
      w = Math.min(0.38, (availW - gap) / 2);
      h = Math.min(0.28, availH * 0.68);
      x = i % 2 === 0 ? (minX + (availW - (w * 2 + gap)) / 2) : (minX + (availW - (w * 2 + gap)) / 2 + w + gap);
      y = minY + Math.floor(i / 2) * (h + 0.05) + 0.04;
    } else if (effLayout === 'timeline') {
      const gap = 0.045;
      w = Math.min(0.22, (availW - gap * (n - 1)) / n);
      h = Math.min(0.20, availH * 0.45);
      const startX = minX + (availW - (w * n + gap * (n - 1))) / 2;
      x = startX + i * (w + gap);
      y = i % 2 === 0 ? (minY + 0.03) : (minY + availH - h - 0.02);
    } else if (effLayout === 'architecture') {
      const tiers = Math.min(3, Math.max(2, Math.ceil(n / 2)));
      const tier = Math.floor((i * tiers) / n);
      const inTier = list.filter((_, idx) => Math.floor((idx * tiers) / n) === tier);
      const posInTier = list.slice(0, i).filter((_, idx) => Math.floor((idx * tiers) / n) === tier).length;
      const gapX = 0.05, gapY = 0.05;
      w = Math.min(0.28, (availW - gapX * (inTier.length - 1)) / inTier.length);
      h = Math.min(0.16, (availH - gapY * (tiers - 1)) / tiers);
      const sx = minX + (availW - (inTier.length * w + gapX * (inTier.length - 1))) / 2;
      x = sx + posInTier * (w + gapX);
      y = minY + tier * (h + gapY);
    } else if (effLayout === 'hub') {
      if (i === 0) {
        w = 0.24; h = 0.16;
        x = minX + availW / 2 - w / 2;
        y = minY + availH / 2 - h / 2;
      } else {
        const ang = ((i - 1) / Math.max(1, n - 1)) * Math.PI * 2 - Math.PI / 2;
        w = 0.20; h = 0.13;
        x = Math.max(minX, Math.min(maxX - w, (minX + availW / 2 - w / 2) + Math.cos(ang) * (availW * 0.35)));
        y = Math.max(minY, Math.min(maxY - h, (minY + availH / 2 - h / 2) + Math.sin(ang) * (availH * 0.38)));
      }
    } else {
      const cols = isVert ? Math.min(2, n) : Math.min(3, Math.ceil(Math.sqrt(n)));
      const rows = Math.ceil(n / cols);
      const r = Math.floor(i / cols);
      const c = i % cols;
      const gapX = 0.045, gapY = 0.05;
      w = Math.min(0.28, (availW - gapX * (cols - 1)) / cols);
      h = Math.min(0.20, (availH - gapY * (rows - 1)) / rows);
      const gx = minX + (availW - (cols * w + (cols - 1) * gapX)) / 2;
      x = gx + c * (w + gapX);
      y = minY + r * (h + gapY);
    }

    const hasImg = !!(nd.imageUrl || nd.imgData);
    const stepVal = nd.step != null ? nd.step : (revealStepByStep ? i : -1);
    const item = {
      id: `ai_node_${i + 1}`,
      type: nd.type || (hasImg ? 'image' : 'card'),
      title: nd.title || `Step ${i + 1}`,
      sub: nd.sub || '',
      icon: nd.icon || '',
      badge: nd.badge || '',
      imageUrl: nd.imageUrl || '',
      imgData: nd.imgData || '',
      imgFrame: nd.imgFrame || 'rounded',
      imgFit: nd.imgFit || 'cover',
      color: nd.color || palette[i % palette.length],
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      w: Number(w.toFixed(3)),
      h: Number(h.toFixed(3)),
      step: stepVal,
      anim: nd.anim || 'pop'
    };
    items.push(item);
    placed.push({ item, edgeLabel: nd.edgeLabel || '', step: stepVal });
  });

  if (autoConnect && placed.length > 1) {
    const pushConn = (idx, a, b, lbl, st) => {
      const horiz = Math.abs((b.y + b.h / 2) - (a.y + a.h / 2)) < 0.12;
      const x1 = horiz ? a.x + a.w : a.x + a.w / 2;
      const y1 = horiz ? a.y + a.h / 2 : a.y + a.h;
      const x2 = horiz ? b.x : b.x + b.w / 2;
      const y2 = horiz ? b.y + b.h / 2 : b.y;
      items.push({
        id: `ai_conn_${idx}`,
        type: 'flowLine',
        fromId: a.id,
        toId: b.id,
        title: lbl || '',
        color: a.color,
        lineStyle: 'straight',
        linePattern: 'flow',
        lineHeads: 'end',
        lineWidth: 4,
        x: Number(x1.toFixed(3)),
        y: Number(y1.toFixed(3)),
        w: Number((x2 - x1).toFixed(3)),
        h: Number((y2 - y1).toFixed(3)),
        step: st
      });
    };
    if (effLayout === 'hub') {
      const hub = placed[0].item;
      for (let i = 1; i < placed.length; i++) pushConn(i, hub, placed[i].item, placed[i].edgeLabel, placed[i].step);
    } else if (effLayout !== 'comparison') {
      for (let i = 0; i < placed.length - 1; i++) pushConn(i + 1, placed[i].item, placed[i + 1].item, placed[i + 1].edgeLabel, placed[i + 1].step);
    }
  }
  return items;
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function encodeProjectHash(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('gzip');
    const w = cs.writable.getWriter();
    w.write(raw);
    w.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return 'gz:' + toBase64Url(new Uint8Array(buf));
  }
  return toBase64Url(raw);
}

function isTemplateMismatch(templateId, contextText) {
  const rx = TEMPLATE_KEYWORDS[templateId];
  if (!rx) return false;
  return !rx.test(String(contextText || ''));
}

function validateProjectPayload(proj) {
  const warnings = [];
  const scList = Array.isArray(proj.scenes) ? proj.scenes : [];
  if (!scList.length) warnings.push('Project has no scenes.');
  const titleText = String(proj.title || '');
  scList.forEach((sc, i) => {
    const ctxText = `${titleText} ${sc.name || ''} ${sc.script || ''}`;
    const words = String(sc.script || '').trim().split(/\s+/).filter(Boolean).length;
    if (words > 28) warnings.push(`Scene ${i + 1} has ${words} words (recommend <= 22 words for crisp readability).`);
    if (sc.diagram?.enabled && sc.diagram.mode === 'vector' && sc.diagram.template) {
      if (isTemplateMismatch(sc.diagram.template, ctxText)) {
        warnings.push(`Scene ${i + 1} uses template "${sc.diagram.template}" which does NOT match the topic "${titleText}". Use diagramBoard with custom nodes instead!`);
      }
    }
    if (sc.diagram?.enabled && (sc.diagram.mode === 'board' || sc.diagram.mode === 'live') && (!Array.isArray(sc.diagram.items) || !sc.diagram.items.length)) {
      warnings.push(`Scene ${i + 1} has diagramBoard enabled with 0 items.`);
    }
    if (sc.diagram?.enabled && !sc.vfx?.focusMode && !sc.vfx?.diagramAutoSteady) {
      warnings.push(`Scene ${i + 1} has a diagram without Focus Mode or Auto-Steady enabled.`);
    }
  });
  return { valid: warnings.length === 0, sceneCount: scList.length, warnings };
}

function buildSceneObject(s, idx, opts) {
  const { title, aspect, preset, accent, baseVfx, warnings } = opts;
  const ctxText = `${title} ${s.name || ''} ${s.script || ''}`;
  let diagram = {
    enabled: false, mode: 'board', template: '', customVal: '',
    showCaptions: s.showCaptions !== false, items: [], steps: []
  };

  if (s.diagramBoard && Array.isArray(s.diagramBoard.nodes) && s.diagramBoard.nodes.length) {
    diagram.enabled = true;
    diagram.mode = 'board';
    diagram.template = '';
    diagram.items = autoLayoutBoard(
      s.diagramBoard.layout || 'flow',
      s.diagramBoard.nodes,
      s.diagramBoard.autoConnect !== false,
      aspect,
      !!s.diagramBoard.revealStepByStep
    );
  } else if (s.diagramTemplate && s.diagramTemplate.template) {
    const tpl = s.diagramTemplate.template;
    if (isTemplateMismatch(tpl, ctxText)) {
      warnings.push(`Auto-blocked mismatched template "${tpl}" in Scene ${idx + 1} ("${s.name || title}"). Pass diagramBoard.nodes for custom diagrams on any topic!`);
    } else {
      diagram.enabled = true;
      diagram.mode = 'vector';
      diagram.template = tpl;
      diagram.customVal = s.diagramTemplate.customVal || '';
    }
  }

  const three3d = s.three3d && s.three3d.scene
    ? {
        enabled: true,
        scene: s.three3d.scene,
        opacity: s.three3d.opacity ?? 0.65,
        speed: s.three3d.speed ?? 0.75,
        accent: s.three3d.accent || accent,
        customData: s.three3d.customData || []
      }
    : { enabled: false, scene: 'networkGlobe', opacity: 0.65, speed: 0.75 };

  const motionGfx = s.motionGfx && s.motionGfx.type
    ? {
        enabled: true,
        type: s.motionGfx.type,
        title: s.motionGfx.title || title || `Scene ${idx + 1}`,
        subtitle: s.motionGfx.subtitle || ''
      }
    : { enabled: false, type: 'lowerThirdCard', title: title || '', subtitle: '' };

  return {
    name: s.name || `Scene ${idx + 1}`,
    script: s.script,
    pace: 1,
    targetDuration: s.targetDuration ?? null,
    preset,
    layout: { accentColor: accent, safeZone916: true, showSafeZoneGuide: aspect === '9:16' },
    vfx: { ...baseVfx },
    sfx: { enabled: false },
    diagram,
    three3d,
    motionGfx
  };
}

const TOOLS = [
  {
    name: 'get_studio_capabilities',
    description: 'Call first to see all supported Explainer Studio features, layouts, Three.js 3D scenes, Remotion motion graphics, inline tags, and critical rules (especially: ALWAYS use diagramBoard for general topics instead of macAddress template!).',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'plan_explainer_storyboard',
    description: 'Returns a structured 4-scene storyboard blueprint (Hook -> Diagram Flow -> Deep Dive / Visual -> Recap) tailored to ANY topic, aspect ratio, and visual style so you can build an extraordinary video with build_explainer_video.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string', description: 'Any topic (e.g., "How DNS Works", "Kubernetes Pods", "Photosynthesis", "Compound Interest")' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:5'], default: '16:9' },
        durationSec: { type: 'number', default: 30 },
        audience: { type: 'string', default: 'general learners' }
      },
      required: ['topic']
    }
  },
  {
    name: 'build_explainer_video',
    description: 'Universal video generator for ANY topic. Builds a complete multi-scene animated Explainer Studio video with custom diagramBoard nodes & animated glowing arrows (fromId->toId), optional imageUrl nodes, Three.js 3D scenes, Remotion spring motion graphics, Focus Mode clarity, and 9:16 safe-zone layout. Returns a clickable GitHub Pages URL ready to preview and export HD video.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Title of the explainer video' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:5'], default: '16:9' },
        preset: { type: 'string', default: 'saas' },
        mood: { type: 'string', enum: ['focus', 'calm', 'full'], default: 'focus' },
        accentColor: { type: 'string', default: '#38bdf8' },
        autoplay: { type: 'boolean', default: false },
        scenes: {
          type: 'array',
          minItems: 1,
          description: 'Ordered list of scenes played sequentially',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              script: { type: 'string', description: 'Concise 12-22 word script using optional tags: *highlight*, [badge], ==marker==, _underline_, {code:term}' },
              targetDuration: { type: 'number', description: 'Exact duration in seconds (0.5 to 180)' },
              showCaptions: { type: 'boolean', default: true },
              diagramBoard: {
                type: 'object',
                description: 'RECOMMENDED FOR ALL TOPICS: Custom interactive diagram board with auto-layout and animated glowing flow arrows',
                properties: {
                  layout: { type: 'string', enum: ['flow', 'row', 'grid', 'stack', 'hub', 'comparison', 'timeline', 'architecture'], default: 'flow' },
                  autoConnect: { type: 'boolean', default: true },
                  revealStepByStep: { type: 'boolean', default: false, description: 'If true, reveals nodes progressively per sentence' },
                  nodes: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        title: { type: 'string' },
                        sub: { type: 'string', description: 'Short 2-5 word explanation' },
                        icon: { type: 'string', description: 'Emoji icon for visual clarity' },
                        badge: { type: 'string', description: 'Optional corner pill badge (e.g., STEP 1, CACHE, FAST)' },
                        color: { type: 'string', description: 'Hex accent color' },
                        imageUrl: { type: 'string', description: 'Optional public HTTPS image URL or data URI to render as an Image Node connected with animated arrows' },
                        edgeLabel: { type: 'string', description: 'Label on the animated arrow connecting FROM the previous node TO this node' }
                      },
                      required: ['title']
                    }
                  }
                },
                required: ['nodes']
              },
              diagramTemplate: {
                type: 'object',
                description: 'ONLY use when the topic EXACTLY matches one of the 7 built-in templates (NEVER use macAddress for DNS/HTTP/general topics!)',
                properties: {
                  template: { type: 'string', enum: ['macAddress', 'ipv4Packet', 'httpFlow', 'cpuCycle', 'aiPipeline', 'salesFunnel', 'budgetSplit'] },
                  customVal: { type: 'string' }
                },
                required: ['template']
              },
              three3d: {
                type: 'object',
                description: 'Optional real-time WebGL Three.js 3D hero/background scene',
                properties: {
                  scene: { type: 'string', enum: ['networkGlobe', 'dataCubes', 'neuralNet3d', 'chipCore3d', 'orbitRings3d', 'barChart3d'] },
                  opacity: { type: 'number', default: 0.65 },
                  speed: { type: 'number', default: 0.75 },
                  accent: { type: 'string' },
                  customData: {
                    type: 'array',
                    items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'number' } } }
                  }
                },
                required: ['scene']
              },
              motionGfx: {
                type: 'object',
                description: 'Optional Remotion-style spring-animated overlay',
                properties: {
                  type: { type: 'string', enum: ['lowerThirdCard', 'kpiCounters', 'progressTimeline', 'codeWindow', 'comparisonSplit', 'calloutBadge'] },
                  title: { type: 'string' },
                  subtitle: { type: 'string', description: 'Comma-separated items, metrics, or code lines' }
                },
                required: ['type', 'title']
              }
            },
            required: ['script']
          },
          bgStyle: {
            type: 'string',
            enum: ['aurora', 'cybergrid', 'studioLight', 'constellation', 'minimalDark', 'paperLight', 'default'],
            description: 'Studio-grade animated background theme (default: aurora).'
          },
          voiceover: {
            type: 'object',
            description: 'Optional built-in AI voiceover read-aloud configuration.',
            properties: {
              enabled: { type: 'boolean', default: false },
              accent: { type: 'string', enum: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'hi-IN', 'auto'], default: 'en-IN' },
              gender: { type: 'string', enum: ['female', 'male', 'auto'], default: 'female' },
              tone: { type: 'string', enum: ['narrator', 'energetic', 'documentary', 'teacher', 'news'], default: 'narrator' },
              mode: { type: 'string', enum: ['sentence', 'word'], default: 'sentence' }
            }
          },
          diagramPackets: { type: 'boolean', default: true, description: 'Animate glowing data packets along diagram arrows.' },
          progressBar: { type: 'boolean', default: true, description: 'Show sleek top cinema progress bar.' },
          chapterPill: { type: 'boolean', default: true, description: 'Show broadcast chapter pill (respects 9:16 safe zones).' },
          cinemaPolish: { type: 'boolean', default: true, description: 'Subtle studio vignette and lighting depth.' }
        }
      },
      required: ['title', 'scenes']
    }
  },
  {
    name: 'validate_explainer_project',
    description: 'Validate any explainer-studio-v3 project JSON for topic-template mismatch, word density, empty diagrams, and Focus Mode.',
    inputSchema: {
      type: 'object',
      properties: { project: { type: 'object' } },
      required: ['project']
    }
  },
  {
    name: 'encode_project_to_url',
    description: 'Compress any explainer-studio-v3 JSON object into a clickable GitHub Pages #project=gz:... URL.',
    inputSchema: {
      type: 'object',
      properties: {
        project: { type: 'object' },
        autoplay: { type: 'boolean', default: false }
      },
      required: ['project']
    }
  },
  {
    name: 'generate_voiceover_script',
    description: 'Generate timing-calibrated, studio-grade voiceover narration scripts for any topic with accent (India/USA/UK/AU/Hindi), gender (male/female), and tone presets.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string', description: 'Main topic to narrate' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1'], default: '9:16' },
        accent: { type: 'string', enum: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'hi-IN'], default: 'en-IN' },
        gender: { type: 'string', enum: ['female', 'male', 'auto'], default: 'female' },
        tone: { type: 'string', enum: ['narrator', 'energetic', 'documentary', 'teacher', 'news'], default: 'narrator' },
        sceneCount: { type: 'number', default: 4 }
      },
      required: ['topic']
    }
  },
  {
    name: 'upgrade_project_to_studio_grade',
    description: 'Upgrade any existing explainer-studio-v3 project JSON to billion-dollar studio grade (animated aurora/cybergrid background, glowing diagram data packets, broadcast chapter pills, top progress bar, Focus Mode, 9:16 safe zones, and optional AI voiceover) and return a clickable studio URL.',
    inputSchema: {
      type: 'object',
      properties: {
        project: { type: 'object', description: 'Existing explainer-studio-v3 project JSON' },
        bgStyle: { type: 'string', enum: ['aurora', 'cybergrid', 'studioLight', 'constellation', 'minimalDark', 'paperLight'], default: 'aurora' },
        voiceover: {
          type: 'object',
          properties: {
            enabled: { type: 'boolean', default: true },
            accent: { type: 'string', enum: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'hi-IN'], default: 'en-IN' },
            gender: { type: 'string', enum: ['female', 'male', 'auto'], default: 'female' },
            tone: { type: 'string', enum: ['narrator', 'energetic', 'documentary', 'teacher', 'news'], default: 'narrator' },
            mode: { type: 'string', enum: ['sentence', 'word'], default: 'sentence' }
          }
        },
        autoplay: { type: 'boolean', default: false }
      },
      required: ['project']
    }
  },
  {
    name: 'write_tagged_explainer_script',
    description: 'Specialist Scriptwriter Skill: writes high-retention multi-scene explainer scripts pre-annotated with Explainer Studio active inline tags ([hook], [badge], [neon], [gold], [focus], [proof], [ai], [cloud], [code], [urgent], [trust], [contrast], [pill]) tailored to platform and duration.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string', description: 'Main topic or question to explain' },
        platform: { type: 'string', enum: ['youtube_shorts', 'instagram_reels', 'youtube_16_9', 'linkedin'], default: 'youtube_shorts' },
        domain: { type: 'string', enum: ['tech', 'ai', 'finance', 'science', 'creator', 'business', 'general'], default: 'tech' },
        sceneCount: { type: 'number', default: 4 },
        tone: { type: 'string', enum: ['punchy', 'educational', 'cinematic', 'conversational'], default: 'punchy' }
      },
      required: ['topic']
    }
  },
  {
    name: 'design_sfx_audio_plan',
    description: 'Specialist SFX & Audio Designer Skill: returns a studio-grade SFX cue map, ambient bed, and AI Voiceover configuration (India/USA/UK/AU/Hindi, Male/Female, Tone) tailored to the video style.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string' },
        vibe: { type: 'string', enum: ['tech_cinematic', 'viral_shorts', 'documentary', 'minimal_focus', 'finance_clean'], default: 'tech_cinematic' },
        accent: { type: 'string', enum: ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'hi-IN'], default: 'en-IN' },
        gender: { type: 'string', enum: ['female', 'male', 'auto'], default: 'female' },
        voiceEnabled: { type: 'boolean', default: true }
      },
      required: ['topic']
    }
  },
  {
    name: 'design_vfx_and_background_plan',
    description: 'Specialist VFX & Background Art Director Skill: designs a distraction-free, billion-dollar visual look (bgStyle, vfx, camera, three3d, cinemaPolish, diagramPackets, chapterPill, progressBar) optimized for clarity.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string' },
        style: { type: 'string', enum: ['apple_keynote', 'cyber_tech', 'focus_clean', 'viral_kinetic', 'editorial_daylight'], default: 'apple_keynote' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:5'], default: '16:9' }
      },
      required: ['topic']
    }
  },
  {
    name: 'design_diagram_and_image_board',
    description: 'Specialist Diagram & Image Visual Architect Skill: creates a complete diagramBoard JSON with nodes, icons, metrics, custom imageUrl slots + AI image prompts, animated fromId -> toId connections, and 9:16 safe-zone layout.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: { type: 'string' },
        steps: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of 3 to 7 step titles to wire together'
        },
        layout: { type: 'string', enum: ['flow', 'row', 'grid', 'stack', 'hub', 'comparison', 'timeline', 'architecture'], default: 'flow' },
        aspect: { type: 'string', enum: ['16:9', '9:16', '1:1'], default: '16:9' },
        includeImagePrompts: { type: 'boolean', default: true }
      },
      required: ['topic']
    }
  }
];

async function handleToolCall(name, args = {}) {
  if (name === 'get_studio_capabilities') {
    return CAPABILITIES;
  }
  if (name === 'plan_explainer_storyboard') {
    const topic = args.topic || 'Your Topic';
    const aspect = args.aspect || '16:9';
    const dur = Math.max(12, Number(args.durationSec) || 30);
    const per = Math.round((dur / 4) * 10) / 10;
    const isNet = /dns|internet|network|cloud|http|tls|ssl|ip|vpn|cdn|api/i.test(topic);
    const isAi = /ai|llm|gpt|neural|model|agent|ml|rag|vector/i.test(topic);
    const isHw = /cpu|gpu|chip|ram|ssd|hardware|mac|risc|arm/i.test(topic);
    const suggested3d = isAi ? 'neuralNet3d' : isNet ? 'networkGlobe' : isHw ? 'chipCore3d' : 'dataCubes';
    return {
      topic,
      aspect,
      audience: args.audience || 'general learners',
      recommendedRule: 'Build this storyboard using build_explainer_video with custom diagramBoard nodes (NOT macAddress unless topic is MAC address!).',
      recommendedScenes: [
        { name: '1. Hook', targetDuration: Math.max(4, Math.round(per * 0.8)), three3d: { scene: suggested3d, opacity: 0.7 }, motionGfx: { type: 'calloutBadge', title: topic.slice(0, 22).toUpperCase() } },
        { name: '2. Core Flow Diagram', targetDuration: Math.round(per * 1.25), diagramBoard: { layout: aspect === '9:16' ? 'stack' : 'flow', autoConnect: true, nodes: ['Step 1', 'Step 2', 'Step 3', 'Step 4'] } },
        { name: '3. How It Works / Example', targetDuration: Math.round(per * 1.1), motionGfx: { type: 'kpiCounters', title: 'KEY FACTS', subtitle: 'Metric 1, Metric 2, Metric 3' } },
        { name: '4. Takeaway & Recap', targetDuration: Math.max(4, Math.round(per * 0.85)), motionGfx: { type: 'lowerThirdCard', title: 'Key Takeaway', subtitle: 'Simple summary line' } }
      ]
    };
  }
  if (name === 'build_explainer_video') {
    const mood = args.mood || 'focus';
    const baseVfx = makeVfx(mood);
    const accent = args.accentColor || '#38bdf8';
    const aspect = args.aspect || '16:9';
    const preset = args.preset || 'saas';
    const rawScenes = Array.isArray(args.scenes) ? args.scenes : [];
    if (!rawScenes.length) throw new Error('Provide at least one scene in scenes[].');

    const warnings = [];
    const scenes = rawScenes.map((s, idx) =>
      buildSceneObject(s, idx, { title: args.title || 'Explainer Video', aspect, preset, accent, baseVfx, warnings })
    );

    const project = {
      engine: 'explainer-studio-v3',
      title: args.title || 'Explainer Video',
      aspect,
      pace: 1,
      preset,
      script: scenes[0].script,
      layout: { accentColor: accent, safeZone916: true, showSafeZoneGuide: aspect === '9:16' },
      vfx: baseVfx,
      sfx: { enabled: false },
      diagram: scenes[0].diagram,
      three3d: scenes[0].three3d,
      motionGfx: scenes[0].motionGfx,
      studioPro: {
        bgStyle: args.bgStyle || 'aurora',
        diagramPackets: args.diagramPackets !== false,
        progressBar: args.progressBar !== false,
        chapterPill: args.chapterPill !== false,
        cinemaPolish: args.cinemaPolish !== false,
        voice: {
          enabled: !!(args.voiceover && args.voiceover.enabled),
          accent: (args.voiceover && args.voiceover.accent) || 'en-IN',
          gender: (args.voiceover && args.voiceover.gender) || 'female',
          tone: (args.voiceover && args.voiceover.tone) || 'narrator',
          mode: (args.voiceover && args.voiceover.mode) || 'sentence'
        }
      },
      scenes
    };

    const validation = validateProjectPayload(project);
    if (warnings.length) {
      validation.warnings = [...warnings, ...validation.warnings];
      validation.valid = validation.warnings.length === 0;
    }
    const hash = await encodeProjectHash(project);
    const flags = args.autoplay ? '&autoplay=1' : '';
    const studioUrl = `${STUDIO_URL}#project=${hash}${flags}`;

    return {
      studioUrl,
      title: project.title,
      aspect: project.aspect,
      sceneCount: scenes.length,
      validation,
      instructions: 'Return studioUrl as a clickable link so the user can open their animated explainer video directly in Explainer Studio and click Export HD Video.'
    };
  }
  if (name === 'validate_explainer_project') {
    return validateProjectPayload(args.project || {});
  }
  // WORKER_SKILLS_V40
  if (name === 'write_tagged_explainer_script') {
    const topic = args.topic || 'Your Topic';
    const platform = args.platform || 'youtube_shorts';
    const domain = args.domain || 'tech';
    const count = Math.max(2, Math.min(8, Number(args.sceneCount) || 4));
    const domainTag = {
      tech: 'code', ai: 'ai', finance: 'gold', science: 'neon', creator: 'badge', business: 'trust', general: 'focus'
    }[domain] || 'focus';
    const scenes = [
      {
        scene: '1. Hook',
        script: `[hook]Most[/hook] people misunderstand [${domainTag}]${topic}[/${domainTag}]. Watch how it [neon]actually[/neon] works.`,
        activeTagsUsed: ['hook', domainTag, 'neon'],
        targetDuration: 4.5
      },
      {
        scene: '2. Core Mechanism',
        script: `First, the request enters with [badge]zero friction[/badge] and flows [focus]step by step[/focus] through each layer.`,
        activeTagsUsed: ['badge', 'focus'],
        targetDuration: 6.5
      },
      {
        scene: '3. Why It Matters',
        script: `Instead of [contrast]slow guesswork[/contrast], this design delivers [proof]instant speed[/proof] and [trust]reliability[/trust].`,
        activeTagsUsed: ['contrast', 'proof', 'trust'],
        targetDuration: 5.5
      },
      {
        scene: '4. Takeaway',
        script: `Remember [${domainTag}]${topic}[/${domainTag}] in one line: [gold]clarity beats complexity[/gold] every time.`,
        activeTagsUsed: [domainTag, 'gold'],
        targetDuration: 4.5
      }
    ].slice(0, count);
    return {
      topic,
      platform,
      domain,
      availableActiveTags: ['hook', 'badge', 'neon', 'gold', 'focus', 'proof', 'ai', 'cloud', 'code', 'urgent', 'trust', 'contrast', 'pill', 'underline', 'sparkle'],
      scenes,
      usageTip: 'Pass each scene.script directly into build_explainer_video scenes[].script for synchronized kinetic typography + SFX.'
    };
  }
  if (name === 'design_sfx_audio_plan') {
    const vibe = args.vibe || 'tech_cinematic';
    const presets = {
      tech_cinematic: { sfx: { enabled: true, allSfxEnabled: true, transSfx: 'swooshAir', ambient: 'spaceDrone', ambientEnabled: true, pitchRand: 0.08 }, tone: 'narrator' },
      viral_shorts: { sfx: { enabled: true, allSfxEnabled: true, transSfx: 'whipFast', ambient: 'none', ambientEnabled: false, pitchRand: 0.12 }, tone: 'energetic' },
      documentary: { sfx: { enabled: true, allSfxEnabled: true, transSfx: 'pianoChord', ambient: 'warmPad', ambientEnabled: true, pitchRand: 0.04 }, tone: 'documentary' },
      minimal_focus: { sfx: { enabled: true, allSfxEnabled: true, transSfx: 'glassPing', ambient: 'none', ambientEnabled: false, pitchRand: 0.03 }, tone: 'teacher' },
      finance_clean: { sfx: { enabled: true, allSfxEnabled: true, transSfx: 'chime', ambient: 'none', ambientEnabled: false, pitchRand: 0.05 }, tone: 'news' }
    };
    const chosen = presets[vibe] || presets.tech_cinematic;
    return {
      topic: args.topic || 'Explainer',
      vibe,
      sfx: chosen.sfx,
      voiceover: {
        enabled: args.voiceEnabled !== false,
        accent: args.accent || 'en-IN',
        gender: args.gender || 'female',
        tone: chosen.tone,
        mode: 'sentence'
      },
      recommendedCues: { hook: 'boomDeep', diagramStep: 'glassPing', metric: 'chimeArp', transition: chosen.sfx.transSfx }
    };
  }
  if (name === 'design_vfx_and_background_plan') {
    const style = args.style || 'apple_keynote';
    const aspect = args.aspect || '16:9';
    const plans = {
      apple_keynote: { bgStyle: 'aurora', mood: 'focus', preset: 'saas', accentColor: '#38bdf8', three3d: { enabled: true, scene: 'dataCubes', opacity: 0.45 }, cinemaPolish: true },
      cyber_tech: { bgStyle: 'cybergrid', mood: 'calm', preset: 'cyber', accentColor: '#22d3ee', three3d: { enabled: true, scene: 'networkGlobe', opacity: 0.55 }, cinemaPolish: true },
      focus_clean: { bgStyle: 'minimalDark', mood: 'focus', preset: 'saas', accentColor: '#6366f1', three3d: { enabled: false }, cinemaPolish: true },
      viral_kinetic: { bgStyle: 'constellation', mood: 'calm', preset: 'neon', accentColor: '#f472b6', three3d: { enabled: true, scene: 'neuralNet3d', opacity: 0.5 }, cinemaPolish: true },
      editorial_daylight: { bgStyle: 'paperLight', mood: 'focus', preset: 'minimal', accentColor: '#2563eb', three3d: { enabled: false }, cinemaPolish: false }
    };
    const p = plans[style] || plans.apple_keynote;
    return {
      topic: args.topic || 'Explainer',
      aspect,
      style,
      vfx: makeVfx(p.mood),
      studioPro: {
        bgStyle: p.bgStyle,
        diagramPackets: true,
        progressBar: true,
        chapterPill: true,
        cinemaPolish: p.cinemaPolish
      },
      preset: p.preset,
      accentColor: p.accentColor,
      three3d: p.three3d,
      antiDistractionGuarantee: 'Shake, booming circles, and heavy blur are disabled on diagram scenes for razor-sharp readability.'
    };
  }
  if (name === 'design_diagram_and_image_board') {
    const topic = args.topic || 'System Flow';
    const aspect = args.aspect || '16:9';
    const layout = args.layout || (aspect === '9:16' ? 'stack' : 'flow');
    const defaultSteps = ['1. Input / Trigger', '2. Core Engine', '3. Processing & Logic', '4. Verified Output'];
    const rawSteps = (Array.isArray(args.steps) && args.steps.length >= 2) ? args.steps.slice(0, 7) : defaultSteps;
    const icons = ['🚀', '⚙️', '🧠', '⚡', '🔒', '📊', '✅'];
    const colors = ['#38bdf8', '#818cf8', '#34d399', '#f59e0b', '#ec4899', '#22d3ee', '#a78bfa'];
    const nodes = rawSteps.map((label, idx) => ({
      id: `n${idx + 1}`,
      label: String(label),
      sub: `Step ${idx + 1} of ${rawSteps.length}`,
      icon: icons[idx % icons.length],
      color: colors[idx % colors.length],
      imageUrl: '',
      ...(args.includeImagePrompts !== false ? { suggestedImagePrompt: `Clean isometric 3D minimal dark-glass icon representing "${label}" for "${topic}", studio rim lighting, transparent or dark navy background, no text` } : {})
    }));
    const connections = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      connections.push({ fromId: nodes[i].id, toId: nodes[i + 1].id, color: colors[i % colors.length], label: `Step ${i + 1} → ${i + 2}` });
    }
    return {
      topic,
      aspect,
      diagramBoard: {
        layout,
        autoConnect: true,
        revealStepByStep: true,
        nodes,
        connections
      },
      uploadTip: 'Users can click 🖼 +Image in Explainer Studio to drop custom artwork into any node and connect them with 🔗 Connect animated arrows.'
    };
  }
  if (name === 'generate_voiceover_script') {
    const topic = args.topic || 'Your Topic';
    const accent = args.accent || 'en-IN';
    const gender = args.gender || 'female';
    const tone = args.tone || 'narrator';
    const count = Math.max(2, Math.min(8, Number(args.sceneCount) || 4));
    const wpm = tone === 'energetic' ? 165 : tone === 'documentary' ? 125 : 145;
    const templates = [
      { name: '1. Hook', text: `Most people misunderstand ${topic}. Here is how it actually works in under sixty seconds.` },
      { name: '2. Core Flow', text: `Watch each step light up as data moves cleanly from start to finish without hidden bottlenecks.` },
      { name: '3. Deep Insight', text: `The real magic behind ${topic} is how every layer isolates responsibility while keeping latency low.` },
      { name: '4. Takeaway', text: `Save this visual breakdown of ${topic} and apply it to your next project.` }
    ];
    const sceneScripts = Array.from({ length: count }, (_, idx) => {
      const base = templates[idx] || { name: `${idx + 1}. Key Step`, text: `Next, ${topic} handles step ${idx + 1} with deterministic precision.` };
      const words = base.text.split(/\s+/).filter(Boolean).length;
      return {
        scene: base.name,
        script: base.text,
        wordCount: words,
        estimatedSec: Math.max(3.5, Math.round((words / wpm) * 60 * 10) / 10)
      };
    });
    return {
      topic,
      voiceoverConfig: { enabled: true, accent, gender, tone, mode: 'sentence' },
      wordsPerMinute: wpm,
      scenes: sceneScripts,
      tip: 'Pass voiceoverConfig directly into build_explainer_video({ ..., voiceover: voiceoverConfig }) so Explainer Studio speaks each scene automatically.'
    };
  }
  if (name === 'upgrade_project_to_studio_grade') {
    const proj = JSON.parse(JSON.stringify(args.project || {}));
    proj.engine = 'explainer-studio-v3';
    proj.vfx = { ...(proj.vfx || {}), ...makeVfx('focus') };
    proj.layout = { ...(proj.layout || {}), safeZone916: true, showSafeZoneGuide: proj.aspect === '9:16' };
    const vIn = args.voiceover || {};
    proj.studioPro = {
      bgStyle: args.bgStyle || 'aurora',
      diagramPackets: true,
      progressBar: true,
      chapterPill: true,
      cinemaPolish: true,
      voice: {
        enabled: vIn.enabled !== false,
        accent: vIn.accent || 'en-IN',
        gender: vIn.gender || 'female',
        tone: vIn.tone || 'narrator',
        mode: vIn.mode || 'sentence'
      }
    };
    const validation = validateProjectPayload(proj);
    const hash = await encodeProjectHash(proj);
    const flags = args.autoplay ? '&autoplay=1' : '';
    return {
      studioUrl: `${STUDIO_URL}#project=${hash}${flags}`,
      upgradedFeatures: ['Studio Pro Animated Background', 'Glowing Diagram Data Packets', 'Top Cinema Progress Bar', 'Broadcast Chapter Pill', 'Focus Mode', 'AI Voiceover Configured'],
      validation
    };
  }
  if (name === 'encode_project_to_url') {
    const hash = await encodeProjectHash(args.project || {});
    const flags = args.autoplay ? '&autoplay=1' : '';
    return { studioUrl: `${STUDIO_URL}#project=${hash}${flags}` };
  }
  throw new Error(`Unknown tool: ${name}`);
}

async function handleJsonRpc(msg) {
  const { id, method, params } = msg;
  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return null;
  }
  try {
    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2025-03-26',
          capabilities: { tools: {} },
          serverInfo: { name: 'explainer-studio-remote-mcp', version: '4.0.0' }
        }
      };
    }
    if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };
    if (method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    if (method === 'tools/call') {
      const out = await handleToolCall(params?.name, params?.arguments || {});
      return {
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] }
      };
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  } catch (err) {
    return { jsonrpc: '2.0', id, error: { code: -32000, message: err.message || String(err) } };
  }
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    if (request.method === 'GET') {
      return new Response(JSON.stringify({
        name: 'explainer-studio-remote-mcp',
        version: '4.0.0',
        status: 'online',
        mcpEndpoint: `${url.origin}/mcp`,
        studioUrl: STUDIO_URL,
        tools: TOOLS.map(t => t.name)
      }, null, 2), { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });
    }
    if (request.method === 'DELETE') return new Response(null, { status: 204, headers: CORS_HEADERS });
    if (request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });
      }
      if (Array.isArray(body)) {
        const results = (await Promise.all(body.map(handleJsonRpc))).filter(Boolean);
        return new Response(JSON.stringify(results), { status: results.length ? 200 : 202, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });
      }
      const res = await handleJsonRpc(body);
      if (!res) return new Response(null, { status: 202, headers: CORS_HEADERS });
      return new Response(JSON.stringify(res), { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } });
    }
    return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS });
  }
};
