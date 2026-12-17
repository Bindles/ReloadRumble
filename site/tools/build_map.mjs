// Builds site/public/arena-map.svg and assets/map_course.svg from the 80-row
// Placements table in Verse/ReloadRumble/rr_arena.verse. One source of truth:
// the map cannot drift from the code. Run from the repo root:
//   bun site/tools/build_map.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const verse = readFileSync(join(repo, "Verse", "ReloadRumble", "rr_arena.verse"), "utf8");

const rows = [...verse.matchAll(
  /placement\{Part := arena_part\.(\w+), X := (-?[\d.]+), Y := (-?[\d.]+)(?:, Yaw := (-?[\d.]+))?(?:, Pitch := (-?[\d.]+))?\}/g,
)].map((m) => ({
  part: m[1],
  x: Number(m[2]),
  y: Number(m[3]),
  yaw: m[4] === undefined ? 0 : Number(m[4]),
}));

const counts = rows.reduce((acc, r) => ((acc[r.part] = (acc[r.part] ?? 0) + 1), acc), {});
const expected = { Wall: 40, PlatformPlate: 9, Ramp: 4, Deck: 3, Cover: 9, EdgeCover: 6, Tower: 3, LaneGuide: 6 };
for (const [part, n] of Object.entries(expected)) {
  if (counts[part] !== n) throw new Error(`expected ${n} ${part}, found ${counts[part] ?? 0}`);
}
if (rows.length !== 80) throw new Error(`expected 80 rows, found ${rows.length}`);

const W = 1200;
const CX = 600;
const CY = 600;
const S = 0.185; // px per cm
const px = (x) => +(CX + x * S).toFixed(2);
const py = (y) => +(CY - y * S).toFixed(2);
const len = (v) => +(v * S).toFixed(2);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const wallW = len(595.5);
const wallH = len(242.5);
const plate = len(512);
const tower = len(558.5);
const hw = wallW / 2;
const hh = wallH / 2;

const corners = (w, h, inset, arm, color, opacity, width = 1.4) => {
  const x1 = -w / 2 + inset;
  const y1 = -h / 2 + inset;
  const x2 = w / 2 - inset;
  const y2 = h / 2 - inset;
  return `<path d="M ${x1 + arm} ${y1} H ${x1} V ${y1 + arm} M ${x2 - arm} ${y1} H ${x2} V ${y1 + arm} M ${x1} ${y2 - arm} V ${y2} H ${x1 + arm} M ${x2} ${y2 - arm} V ${y2} H ${x2 - arm}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
};

// Roof corrugation ribs shared by the wall and cover containers.
const ribsPath = (x0, x1, y0, y1, step = 6) => {
  const ribs = [];
  for (let x = x0; x <= x1; x += step) ribs.push(`M ${x.toFixed(1)} ${y0.toFixed(1)} V ${y1.toFixed(1)}`);
  return ribs.join(" ");
};

// ---------- wall ring: corrugated copper containers ----------
const wall = (r, i) => {
  const ribs = ribsPath(-hw + 10, hw - 10, -hh + 6, hh - 6);
  const fill = i % 3 === 1 ? "wallFillB" : i % 3 === 2 ? "wallFillC" : "wallFillA";
  return `
  <g class="map-part" data-tip="Wall container · 5.96 × 2.43 × 2.93 m · sealed ring">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <rect x="${-hw + 2}" y="${-hh + 4}" width="${wallW}" height="${wallH}" rx="4" fill="#000" fill-opacity=".46"/>
      <rect x="${-hw}" y="${-hh}" width="${wallW}" height="${wallH}" rx="4" fill="url(#${fill})" stroke="#ff7a4d" stroke-opacity=".74" stroke-width="1.25"/>
      <path d="${ribs}" stroke="#ffb693" stroke-opacity=".18" stroke-width=".8"/>
      <rect x="${-hw + 3}" y="${-hh + 3}" width="${wallW - 6}" height="${wallH - 6}" rx="2" fill="none" stroke="#ffd4be" stroke-opacity=".12" stroke-width=".7"/>
      <rect x="${-hw + 5}" y="${-hh + 2.2}" width="${wallW - 10}" height="2.4" rx="1.2" fill="#ffd9c4" fill-opacity=".28"/>
      <rect x="${hw - 8.5}" y="${-hh + 6}" width="2" height="${wallH - 12}" rx="1" fill="#ff6a3d" fill-opacity=".45"/>
      <g fill="#ffbe9c" fill-opacity=".45">
        <rect x="${-hw + 3}" y="${-hh + 3}" width="3" height="3"/>
        <rect x="${hw - 6}" y="${-hh + 3}" width="3" height="3"/>
        <rect x="${-hw + 3}" y="${hh - 6}" width="3" height="3"/>
        <rect x="${hw - 6}" y="${hh - 6}" width="3" height="3"/>
      </g>
    </g>
  </g>`;
};

// ---------- floor plates: high platform and spawn decks ----------
const floorPlate = (r, kind) => {
  const platform = kind === "platform";
  const fill = platform ? "url(#plateFill)" : "url(#deckFill)";
  const stroke = platform ? "#ffc857" : "#39e58c";
  const tip = platform
    ? "Platform plate · solid barn-roof floor · +120 cm"
    : "Spawn deck · 5.12 m plate · 2 pads";
  return `
  <g class="map-part" data-tip="${esc(tip)}">
    <g transform="translate(${px(r.x)} ${py(r.y + 256)}) rotate(${-r.yaw})">
      <rect x="${-plate / 2 + 1.5}" y="${-plate / 2 + 2.5}" width="${plate}" height="${plate}" rx="3" fill="#000" fill-opacity="${platform ? ".34" : ".4"}"/>
      <rect x="${-plate / 2}" y="${-plate / 2}" width="${plate}" height="${plate}" rx="3" fill="${fill}" stroke="${stroke}" stroke-opacity="${platform ? ".48" : ".66"}" stroke-width="1.1"/>
      <rect x="${-plate / 2 + 5}" y="${-plate / 2 + 5}" width="${plate - 10}" height="${plate - 10}" rx="1.5" fill="none" stroke="${stroke}" stroke-opacity=".15" stroke-width=".7"/>
      <path d="M ${-plate / 2 + 8} 0 H ${plate / 2 - 8} M 0 ${-plate / 2 + 8} V ${plate / 2 - 8}" stroke="${stroke}" stroke-opacity=".11" stroke-width=".7"/>
      ${corners(plate, plate, 7, 7, stroke, platform ? ".42" : ".55", 1.1)}
      <g fill="${stroke}" fill-opacity=".42">
        <circle cx="${-plate / 2 + 10}" cy="${-plate / 2 + 10}" r="1.1"/>
        <circle cx="${plate / 2 - 10}" cy="${-plate / 2 + 10}" r="1.1"/>
        <circle cx="${-plate / 2 + 10}" cy="${plate / 2 - 10}" r="1.1"/>
        <circle cx="${plate / 2 - 10}" cy="${plate / 2 - 10}" r="1.1"/>
      </g>
    </g>
  </g>`;
};

// ---------- ramps: slatted wedges that climb to the platform ----------
const ramp = (r) => {
  const w = plate / 2;
  const d = plate;
  const slats = [0.16, 0.32, 0.48, 0.64, 0.8]
    .map((f) => `<line x1="${-w + 7}" y1="${(-d * f).toFixed(1)}" x2="${w - 7}" y2="${(-d * f).toFixed(1)}" stroke="#ffe5ae" stroke-opacity=".16" stroke-width=".8"/>`)
    .join("");
  const hazard = `<rect x="${-w + 10}" y="-5.8" width="${w * 2 - 20}" height="2.8" rx="1" fill="url(#hazard)" fill-opacity=".55"/>`;
  const chevrons = [0.33, 0.58, 0.82]
    .map((f) => {
      const y = -d * f;
      return `<path d="M ${-w * 0.36} ${(y + 9).toFixed(1)} L 0 ${y.toFixed(1)} L ${w * 0.36} ${(y + 9).toFixed(1)}" fill="none" stroke="#fff0c9" stroke-opacity=".82" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join("");
  return `
  <g class="map-part" data-tip="Ramp · 5.12 m wide · rises to +120 cm">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <polygon points="${-w + 2},3 ${w + 2},3 ${w + 2},${-d + 4} ${-w + 2},${-d + 4}" fill="#000" fill-opacity=".4"/>
      <polygon points="${-w},0 ${w},0 ${w},${-d} ${-w},${-d}" fill="url(#rampFill)" stroke="#ffc857" stroke-opacity=".82" stroke-width="1.3" stroke-linejoin="round"/>
      ${slats}
      ${hazard}
      <path d="M ${-w + 3.5} 0 V ${-d + 5} M ${w - 3.5} 0 V ${-d + 5}" fill="none" stroke="#ffe4aa" stroke-opacity=".38" stroke-width="1"/>
      ${chevrons}
      <line x1="${-w + 4}" y1="${-d + 2.6}" x2="${w - 4}" y2="${-d + 2.6}" stroke="#fff6dc" stroke-opacity=".85" stroke-width="1.8"/>
    </g>
  </g>`;
};

// ---------- cover and edge cover containers ----------
const cover = (r, edge) => {
  const ribs = ribsPath(-hw + 10, hw - 10, -hh + 6, hh - 6);
  const stroke = edge ? "#7d93b3" : "#9db8dc";
  const fill = edge ? "url(#edgeFill)" : "url(#coverFill)";
  const tip = edge
    ? "Edge cover · 2.93 m tall · outer band 2100 cm"
    : "Cover container · 2.93 m tall · ring 1250 cm";
  return `
  <g class="map-part" data-tip="${esc(tip)}">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <rect x="${-hw + 2}" y="${-hh + 4}" width="${wallW}" height="${wallH}" rx="4" fill="#000" fill-opacity=".44"/>
      <rect x="${-hw}" y="${-hh}" width="${wallW}" height="${wallH}" rx="4" fill="${fill}" stroke="${stroke}" stroke-opacity="${edge ? ".46" : ".68"}" stroke-width="1.15"/>
      <path d="${ribs}" stroke="#c6dcff" stroke-opacity="${edge ? ".1" : ".15"}" stroke-width=".8"/>
      <rect x="${-hw + 3}" y="${-hh + 3}" width="${wallW - 6}" height="${wallH - 6}" rx="2" fill="none" stroke="#dbe9ff" stroke-opacity=".1" stroke-width=".7"/>
      <rect x="${-hw + 5}" y="${-hh + 2.2}" width="${wallW - 10}" height="2.2" rx="1.1" fill="#e4efff" fill-opacity="${edge ? ".16" : ".24"}"/>
      <rect x="${-hw + 7}" y="${-hh + 9}" width="2" height="${wallH - 18}" rx="1" fill="${stroke}" fill-opacity=".45"/>
      <rect x="${hw - 9}" y="${-hh + 9}" width="2" height="${wallH - 18}" rx="1" fill="${stroke}" fill-opacity=".45"/>
      <g fill="${stroke}" fill-opacity=".4">
        <rect x="${-hw + 3}" y="${-hh + 3}" width="3" height="3"/>
        <rect x="${hw - 6}" y="${-hh + 3}" width="3" height="3"/>
        <rect x="${-hw + 3}" y="${hh - 6}" width="3" height="3"/>
        <rect x="${hw - 6}" y="${hh - 6}" width="3" height="3"/>
      </g>
    </g>
  </g>`;
};

// ---------- oil-rig towers: violet lattice silhouettes ----------
const towerSvg = (r) => {
  const half = tower / 2;
  const reach = tower * 0.66;
  return `
  <g class="map-part" data-tip="Oil-rig tower · 7.71 m tall · sightline blocker">
    <g transform="translate(${px(r.x)} ${py(r.y)})">
      <circle r="${tower * 0.92}" fill="url(#towerHalo)" pointer-events="none"/>
      <rect x="${-half}" y="${-half}" width="${tower}" height="${tower}" rx="12" transform="translate(4 5) rotate(45)" fill="#000" fill-opacity=".48"/>
      <rect x="${-half}" y="${-half}" width="${tower}" height="${tower}" rx="12" transform="rotate(45)" fill="url(#towerFill)" stroke="#9b86ff" stroke-opacity=".85" stroke-width="1.4"/>
      <rect x="${-half + 9}" y="${-half + 9}" width="${tower - 18}" height="${tower - 18}" rx="5" transform="rotate(45)" fill="none" stroke="#d8ccff" stroke-opacity=".2" stroke-width=".8"/>
      <g fill="none" stroke="#c9baff" stroke-linecap="round">
        <path d="M ${-reach} ${-reach * 0.48} L ${reach} ${reach * 0.48} M ${-reach} ${reach * 0.48} L ${reach} ${-reach * 0.48}" stroke-opacity=".24" stroke-width="1"/>
        <path d="M ${-half * 0.6} 0 H ${half * 0.6} M 0 ${-half * 0.6} V ${half * 0.6}" stroke-opacity=".3" stroke-width=".9"/>
      </g>
      <circle r="${tower * 0.27}" fill="#0b0820" fill-opacity=".55" stroke="#cbbdff" stroke-opacity=".5" stroke-width="1"/>
      <circle r="5.2" fill="#0b0820" stroke="#e0d6ff" stroke-opacity=".85" stroke-width="1.4"/>
      <circle r="1.9" fill="#efeaff"/>
      <circle r="${tower * 0.7}" fill="none" stroke="#c4b5ff" stroke-opacity=".24" stroke-width=".9" stroke-dasharray="2 6"/>
    </g>
  </g>`;
};

// ---------- spawn pads ----------
const pads = [
  { n: 1, x: -150, y: 1900, deckX: 0, deckY: 1900 },
  { n: 2, x: 150, y: 1900, deckX: 0, deckY: 1900 },
  { n: 3, x: -1570, y: -1080, deckX: -1645, deckY: -950 },
  { n: 4, x: -1720, y: -820, deckX: -1645, deckY: -950 },
  { n: 5, x: 1720, y: -820, deckX: 1645, deckY: -950 },
  { n: 6, x: 1570, y: -1080, deckX: 1645, deckY: -950 },
];

const padSvg = (p) => {
  const sx = px(p.x);
  const sy = py(p.y);
  const ang = (Math.atan2(CY - sy, CX - sx) * 180) / Math.PI;
  // Put the number badge outside the pair, on the line from the deck center.
  const vx = sx - px(p.deckX);
  const vy = sy - py(p.deckY);
  const d = Math.hypot(vx, vy) || 1;
  const bx = +(sx + (vx / d) * 17).toFixed(2);
  const by = +(sy + (vy / d) * 17).toFixed(2);
  return `
  <g class="map-part" data-tip="Spawn pad ${p.n} · (${p.x}, ${p.y}) · faces the center">
    <circle cx="${sx}" cy="${sy}" r="19" fill="url(#padGlow)" pointer-events="none"/>
    <circle cx="${sx}" cy="${sy}" r="8.6" fill="#061a12" stroke="#39e58c" stroke-width="1.6"/>
    <circle cx="${sx}" cy="${sy}" r="5.4" fill="none" stroke="#8bffc6" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="2 2"/>
    <g transform="translate(${sx} ${sy}) rotate(${ang})">
      <path d="M 10 0 L 18 -4.6 L 18 4.6 Z" fill="#4df0a0" fill-opacity=".95"/>
    </g>
    <circle cx="${sx}" cy="${sy}" r="2.1" fill="#b5ffda"/>
    <g transform="translate(${bx} ${by})">
      <rect x="-10" y="-7.5" width="20" height="15" rx="7.5" fill="#04110b" fill-opacity=".94" stroke="#39e58c" stroke-opacity=".5"/>
      <text x="0" y="3.8" text-anchor="middle" class="sy-mono" font-size="11" font-weight="600" fill="#a8ffd2">${p.n}</text>
    </g>
  </g>`;
};

// ---------- lane guides: teal route plates with double chevrons ----------
const laneGuide = (r) => {
  const angle = r.x < 0 ? -61 : -119;
  return `
  <g class="map-part" data-tip="Lane guide · 5.12 m plate · deck to ramp">
    <g transform="translate(${px(r.x)} ${py(r.y + 256)})">
      <rect x="${-plate / 2 + 1.5}" y="${-plate / 2 + 2.5}" width="${plate}" height="${plate}" rx="3" fill="#000" fill-opacity=".32"/>
      <rect x="${-plate / 2}" y="${-plate / 2}" width="${plate}" height="${plate}" rx="3" fill="url(#laneFill)" stroke="#5eead4" stroke-opacity=".78" stroke-width="1.4"/>
      <rect x="${-plate / 2 + 4.5}" y="${-plate / 2 + 4.5}" width="${plate - 9}" height="${plate - 9}" rx="1.5" fill="none" stroke="#8ffff0" stroke-opacity=".2" stroke-width=".8" stroke-dasharray="3 3"/>
      ${corners(plate, plate, 7, 7, "#5eead4", ".5", 1.1)}
      <g transform="rotate(${angle})">
        <path d="M -17 -9 L -3 0 L -17 9" fill="none" stroke="#8ffff0" stroke-opacity=".9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M -5 -9 L 9 0 L -5 9" fill="none" stroke="#5eead4" stroke-opacity=".55" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
  </g>`;
};

const laneGuideRows = rows.filter((r) => r.part === "LaneGuide");
const lanePathD = (side) => {
  const guides = laneGuideRows
    .filter((r) => Math.sign(r.x) === side)
    .map((r) => ({ x: px(r.x), y: py(r.y + 256) }))
    .sort((a, b) => b.y - a.y);
  const pts = [{ x: px(side * 1645), y: py(-950) }, ...guides, { x: px(side * 1118), y: py(0) }];
  return { d: pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" "), pts };
};
const lanePaths = [-1, 1].map((side) => {
  const { d, pts } = lanePathD(side);
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return `
    <path d="${d}" fill="none" stroke="#38e8ff" stroke-opacity=".16" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)" pointer-events="none"/>
    <path d="${d}" fill="none" stroke="#9dfff2" stroke-opacity=".55" stroke-width="1.7" stroke-dasharray="4 7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>
    <g transform="translate(${b.x} ${b.y}) rotate(${ang})" pointer-events="none">
      <path d="M -7 -7 L 4 0 L -7 7" fill="none" stroke="#b8fff5" stroke-opacity=".85" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
}).join("");

const deckPill = (x, y, text) => {
  const w = Math.round(text.length * 8.2 + 36);
  return `
  <g pointer-events="none" transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="-12" width="${w}" height="24" rx="12" fill="#05120c" fill-opacity=".93" stroke="#39e58c" stroke-opacity=".52" stroke-width="1"/>
    <circle cx="${-w / 2 + 14}" cy="0" r="3.4" fill="#39e58c"/>
    <text x="${-w / 2 + 24}" y="4.2" class="sy-mono" font-size="11.8" font-weight="600" letter-spacing="1.05" fill="#b9ffd9">${text}</text>
  </g>`;
};

// Ramp labels sit in the free floor pockets; row Y is the ramp low edge.
const rampLabels = [
  { x: px(0), y: py(1118) - 15, text: "RAMP 90°" },
  { x: px(0), y: py(-1118) + 24, text: "RAMP 270°" },
  { x: px(1118) - 58, y: py(0) + 68, text: "RAMP 0°" },
  { x: px(-1118) + 59, y: py(0) + 68, text: "RAMP 180°" },
];

const octagon = Array.from({ length: 8 }, (_, k) => {
  const a = ((22.5 + k * 45) * Math.PI) / 180;
  return `${px(2800 * Math.cos(a))},${py(2800 * Math.sin(a))}`;
}).join(" ");

const gridLines = [];
for (let v = -3072; v <= 3072; v += 512) {
  gridLines.push(`<line x1="${px(v)}" y1="${py(-3072)}" x2="${px(v)}" y2="${py(3072)}"/>`);
  gridLines.push(`<line x1="${px(-3072)}" y1="${py(v)}" x2="${px(3072)}" y2="${py(v)}"/>`);
}

const deckRows = rows.filter((r) => r.part === "Deck");
const platRows = rows.filter((r) => r.part === "PlatformPlate");
const rampRows = rows.filter((r) => r.part === "Ramp");
const coverRows = rows.filter((r) => r.part === "Cover");
const edgeRows = rows.filter((r) => r.part === "EdgeCover");
const towerRows = rows.filter((r) => r.part === "Tower");
const wallRows = rows.filter((r) => r.part === "Wall");

const platHalf = len(606);

// ---------- legend data (counts come from the Verse table) ----------
const legend = [
  ["#ff6a3d", "Walls", counts.Wall],
  ["#ffc857", "Platform", counts.PlatformPlate],
  ["#ffe4aa", "Ramps", counts.Ramp],
  ["#9db8dc", "Cover", counts.Cover],
  ["#7d93b3", "Edge", counts.EdgeCover],
  ["#5eead4", "Lanes", counts.LaneGuide],
  ["#b06bff", "Towers", counts.Tower],
  ["#39e58c", "Spawns", counts.Deck + pads.length],
];
const legendStart = 282;
const legendStep = 84;
const legendSvg = legend.map(([color, name, n], i) => {
  const x = legendStart + i * legendStep;
  return `
    <g transform="translate(${x} 1146)">
      <rect x="0" y="-7.5" width="8.5" height="8.5" rx="2" fill="${color}"/>
      <text x="14" y="2.2" class="sy-mono" font-size="10.4" letter-spacing=".65" fill="#b3c6e0">${name}</text>
      <text x="14" y="2.2" class="sy-mono" font-size="10.4" font-weight="500" letter-spacing=".65" fill="#86a0c4" dx="${(name.length * 6.84 + 5.5).toFixed(1)}">${n}</text>
    </g>`;
}).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-labelledby="mapTitle mapDesc">
<title id="mapTitle">Shatter Yard top-down plan</title>
<desc id="mapDesc">A 51 metre octagon arena. 40 shipping containers form a sealed wall ring, a 3 by 3 solid platform sits at the center with four ramps, three spawn decks sit 120 degrees apart, nine cover containers ring the platform, six edge covers sit near the wall, three oil-rig towers block the lanes, and six lane guides connect the two lower decks to the side ramps. 80 props in total, generated from the Placements table in rr_arena.verse.</desc>
<defs>
  <style>
    .sy-display { font-family: 'Space Grotesk', 'Segoe UI', Arial, sans-serif; font-weight: 600; }
    .sy-mono { font-family: 'JetBrains Mono', 'Cascadia Code', Consolas, monospace; }
    .sy-tag { paint-order: stroke; stroke: #05080e; stroke-width: 3.5px; stroke-linejoin: round; }
  </style>
  <radialGradient id="bgGrad" cx="50%" cy="44%" r="74%">
    <stop offset="0" stop-color="#0b1626"/>
    <stop offset=".56" stop-color="#060b14"/>
    <stop offset="1" stop-color="#03050a"/>
  </radialGradient>
  <radialGradient id="floorGrad" cx="50%" cy="50%" r="62%">
    <stop offset="0" stop-color="#111e31"/>
    <stop offset=".58" stop-color="#0a1422"/>
    <stop offset="1" stop-color="#060b13"/>
  </radialGradient>
  <radialGradient id="coreWarm" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffb454" stop-opacity=".22"/>
    <stop offset=".5" stop-color="#ff8a3d" stop-opacity=".07"/>
    <stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="platformHalo" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffc857" stop-opacity=".2"/>
    <stop offset=".6" stop-color="#ffc857" stop-opacity=".05"/>
    <stop offset="1" stop-color="#ffc857" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="towerHalo" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#9b7cff" stop-opacity=".28"/>
    <stop offset=".55" stop-color="#8f6bff" stop-opacity=".09"/>
    <stop offset="1" stop-color="#8f6bff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="padGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#39e58c" stop-opacity=".36"/>
    <stop offset=".6" stop-color="#39e58c" stop-opacity=".1"/>
    <stop offset="1" stop-color="#39e58c" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="ringStroke" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff8a5c"/>
    <stop offset=".5" stop-color="#ffc857"/>
    <stop offset="1" stop-color="#5eead4"/>
  </linearGradient>
  <linearGradient id="wallFillA" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#86311d"/>
    <stop offset=".5" stop-color="#4f1b10"/>
    <stop offset="1" stop-color="#250b07"/>
  </linearGradient>
  <linearGradient id="wallFillB" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7b2c1a"/>
    <stop offset=".5" stop-color="#471810"/>
    <stop offset="1" stop-color="#200a07"/>
  </linearGradient>
  <linearGradient id="wallFillC" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8d3620"/>
    <stop offset=".5" stop-color="#541d11"/>
    <stop offset="1" stop-color="#2a0c08"/>
  </linearGradient>
  <linearGradient id="plateFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7b4818"/>
    <stop offset=".52" stop-color="#4a2a0e"/>
    <stop offset="1" stop-color="#2b1708"/>
  </linearGradient>
  <linearGradient id="deckFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#154733"/>
    <stop offset="1" stop-color="#082016"/>
  </linearGradient>
  <linearGradient id="rampFill" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#2c1908"/>
    <stop offset=".55" stop-color="#7a4a12"/>
    <stop offset="1" stop-color="#e09a2c"/>
  </linearGradient>
  <linearGradient id="coverFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2d476a"/>
    <stop offset=".55" stop-color="#1a2c45"/>
    <stop offset="1" stop-color="#0d1828"/>
  </linearGradient>
  <linearGradient id="edgeFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#223752"/>
    <stop offset=".55" stop-color="#142238"/>
    <stop offset="1" stop-color="#0a1220"/>
  </linearGradient>
  <linearGradient id="towerFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#4a3485"/>
    <stop offset=".55" stop-color="#2a1e55"/>
    <stop offset="1" stop-color="#130e2b"/>
  </linearGradient>
  <linearGradient id="laneFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0e403c"/>
    <stop offset="1" stop-color="#061c1c"/>
  </linearGradient>
  <radialGradient id="vignette" cx="50%" cy="50%" r="72%">
    <stop offset=".58" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".46"/>
  </radialGradient>
  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="4" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="blur6" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="6"/>
  </filter>
  <pattern id="bgGrid" width="${len(512)}" height="${len(512)}" patternUnits="userSpaceOnUse" patternTransform="translate(${CX} ${CY})">
    <path d="M ${len(512)} 0 H 0 V ${len(512)}" fill="none" stroke="#7fa6ff" stroke-opacity=".055" stroke-width=".7"/>
  </pattern>
  <pattern id="floorTex" width="23.68" height="23.68" patternUnits="userSpaceOnUse" patternTransform="translate(${CX} ${CY})">
    <path d="M 23.68 0 H 0 V 23.68" fill="none" stroke="#9fbdf2" stroke-opacity=".055" stroke-width=".6"/>
    <circle cx="11.84" cy="11.84" r=".8" fill="#9fbdf2" fill-opacity=".14"/>
  </pattern>
  <pattern id="hazard" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="5" height="10" fill="#ffc857"/>
  </pattern>
  <clipPath id="floorClip"><polygon points="${octagon}"/></clipPath>
</defs>

<rect width="${W}" height="${W}" rx="28" fill="url(#bgGrad)"/>
<rect width="${W}" height="${W}" rx="28" fill="url(#bgGrid)"/>
<circle cx="${CX}" cy="${CY}" r="560" fill="none" stroke="#7fa6ff" stroke-opacity=".06" stroke-width="1" stroke-dasharray="2 11"/>
<circle cx="${CX}" cy="${CY}" r="520" fill="none" stroke="#ffc857" stroke-opacity=".07" stroke-width="1" stroke-dasharray="1 14"/>

<!-- arena floor -->
<polygon points="${octagon}" fill="#000" fill-opacity=".55" transform="translate(0 9)" filter="url(#blur6)"/>
<polygon points="${octagon}" fill="url(#floorGrad)" stroke="url(#ringStroke)" stroke-opacity=".55" stroke-width="2"/>
<g clip-path="url(#floorClip)">
  <rect x="${CX - 560}" y="${CY - 560}" width="1120" height="1120" fill="url(#floorTex)"/>
  <rect x="${CX - 560}" y="${CY - 560}" width="1120" height="1120" fill="url(#coreWarm)"/>
  <g stroke="#86a6df" stroke-opacity=".085" stroke-width="1">${gridLines.join("")}</g>
  <circle r="${len(1250)}" cx="${CX}" cy="${CY}" fill="none" stroke="#ffc857" stroke-opacity=".14" stroke-dasharray="2 8"/>
  <circle r="${len(1650)}" cx="${CX}" cy="${CY}" fill="none" stroke="#b09dff" stroke-opacity=".11" stroke-dasharray="2 9"/>
  <circle r="${len(1900)}" cx="${CX}" cy="${CY}" fill="none" stroke="#39e58c" stroke-opacity=".12" stroke-dasharray="2 9"/>
  <g stroke="#b7cdf6" stroke-opacity=".08" stroke-width="1" stroke-dasharray="3 10">
    <line x1="${CX}" y1="${CY}" x2="${px(0)}" y2="${py(2580)}"/>
    <line x1="${CX}" y1="${CY}" x2="${px(-2234)}" y2="${py(-1290)}"/>
    <line x1="${CX}" y1="${CY}" x2="${px(2234)}" y2="${py(-1290)}"/>
  </g>
  <g fill="#ffc857" fill-opacity=".4">
    <circle cx="${CX}" cy="${CY - len(1250)}" r="1.6"/>
    <circle cx="${CX}" cy="${CY + len(1250)}" r="1.6"/>
    <circle cx="${CX - len(1250)}" cy="${CY}" r="1.6"/>
    <circle cx="${CX + len(1250)}" cy="${CY}" r="1.6"/>
  </g>
</g>
<polygon points="${octagon}" fill="none" stroke="#ffb693" stroke-opacity=".1" stroke-width="7" filter="url(#glow)" pointer-events="none"/>

<!-- 40 wall containers -->
<g class="layer-walls">${wallRows.map(wall).join("")}</g>

<!-- 9 platform plates + high-ground dressing -->
<g class="layer-platform">
  <circle cx="${CX}" cy="${CY}" r="${len(1260)}" fill="url(#platformHalo)" pointer-events="none"/>
${platRows.map((r) => floorPlate(r, "platform")).join("")}
  <g pointer-events="none">
    <rect x="${CX - platHalf}" y="${CY - platHalf}" width="${platHalf * 2}" height="${platHalf * 2}" rx="10" fill="none" stroke="#ffc857" stroke-opacity=".62" stroke-width="1.6"/>
    <rect x="${CX - platHalf + 4}" y="${CY - platHalf + 4}" width="${platHalf * 2 - 8}" height="${platHalf * 2 - 8}" rx="7" fill="none" stroke="#ffe4ae" stroke-opacity=".2" stroke-width=".8" stroke-dasharray="2 5"/>
    ${corners(platHalf * 2, platHalf * 2, 8, 15, "#ffe4ae", ".8", 1.8)}
    <circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="#ffc857" stroke-opacity=".26" stroke-width="1" stroke-dasharray="2 7"/>
    <circle cx="${CX}" cy="${CY}" r="49" fill="none" stroke="#ffe4ae" stroke-opacity=".18" stroke-width=".8"/>
    <g stroke="#ffc857" stroke-opacity=".3" stroke-width="1">
      <path d="M ${CX - 72} ${CY} H ${CX - 64} M ${CX + 64} ${CY} H ${CX + 72}"/>
      <path d="M ${CX} ${CY - 72} V ${CY - 64} M ${CX} ${CY + 64} V ${CY + 72}"/>
    </g>
    <rect x="${CX - 92}" y="${CY - 20}" width="184" height="40" rx="10" fill="#140d05" fill-opacity=".9" stroke="#ffc857" stroke-opacity=".64" stroke-width="1"/>
    <text x="${CX}" y="${CY - 2.5}" text-anchor="middle" class="sy-display" font-size="16" letter-spacing="1.5" fill="#fff0cc">RELOAD PLATFORM</text>
    <text x="${CX}" y="${CY + 12.5}" text-anchor="middle" class="sy-mono" font-size="9.8" letter-spacing=".85" fill="#ffd071" fill-opacity=".92">+120 CM · 12.1 M</text>
    <g transform="translate(${CX} ${CY + 40})">
      <rect x="-59" y="-10.5" width="118" height="21" rx="10.5" fill="#1a0d04" fill-opacity=".9" stroke="#ff8a5c" stroke-opacity=".58" stroke-width="1"/>
      <path d="M -48 -6.5 C -43.5 -2 -41.5 0.5 -43.5 3.8 H -52.5 C -54.5 0.5 -51 -2 -48 -6.5 Z" fill="#ff9b6b" fill-opacity=".95"/>
      <text x="11" y="3.8" text-anchor="middle" class="sy-mono" font-size="10.2" font-weight="600" letter-spacing=".75" fill="#ffc6a8">HOT ZONE ×2</text>
    </g>
  </g>
</g>

<!-- 4 ramps -->
<g class="layer-ramps">
${rampRows.map(ramp).join("")}
  ${rampLabels.map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="middle" class="sy-mono sy-tag" font-size="11.8" font-weight="600" letter-spacing="1.1" fill="#ffd98a" fill-opacity=".94" pointer-events="none">${l.text}</text>`).join("")}
</g>

<!-- 9 cover containers, 6 edge covers -->
<g class="layer-cover">${coverRows.map((r) => cover(r, false)).join("")}</g>
<g class="layer-edge">${edgeRows.map((r) => cover(r, true)).join("")}</g>

<!-- 3 oil-rig towers -->
<g class="layer-towers">${towerRows.map(towerSvg).join("")}</g>

<!-- 6 lane guides + route glow -->
<g class="layer-lanes">${lanePaths}
${laneGuideRows.map(laneGuide).join("")}
</g>

<!-- 3 spawn decks + 6 pads -->
<g class="layer-spawns">
${deckRows.map((r) => floorPlate(r, "deck")).join("")}
${pads.map(padSvg).join("")}
${deckPill(CX, py(1900) - len(256) - 27, "DECK 90° · 2 PADS")}
${deckPill(px(-1645) + 20, py(-950) + 72, "DECK 210° · 2 PADS")}
${deckPill(px(1645) - 20, py(-950) + 72, "DECK 330° · 2 PADS")}
</g>

<rect width="${W}" height="${W}" rx="28" fill="url(#vignette)" pointer-events="none"/>

<!-- frame, title block, compass, scale and legend -->
<g pointer-events="none">
  <rect x="16" y="16" width="1168" height="1168" rx="22" fill="none" stroke="#7fa6ff" stroke-opacity=".12" stroke-width="1"/>
  <path d="M 30 54 V 30 H 54 M ${W - 54} 30 H ${W - 30} V 54 M 30 ${W - 54} V ${W - 30} H 54 M ${W - 54} ${W - 30} H ${W - 30} V ${W - 54}" fill="none" stroke="#9db8dc" stroke-opacity=".32" stroke-width="1.3" stroke-linecap="round"/>

  <g transform="translate(600 46)">
    <text x="0" y="0" text-anchor="middle" class="sy-display" font-size="28" letter-spacing="7" fill="#f3f8ff">SHATTER <tspan fill="#ffb35c">YARD</tspan></text>
    <text x="0" y="20" text-anchor="middle" class="sy-mono" font-size="12" letter-spacing="2.6" fill="#93a9cc" fill-opacity=".95">TACTICAL PLAN · 80 PROPS · 51 M OCTAGON</text>
  </g>

  <g transform="translate(80 82)">
    <circle r="25" fill="#060b14" fill-opacity=".78" stroke="#8aa0c4" stroke-opacity=".4" stroke-width="1"/>
    <circle r="29.5" fill="none" stroke="#8aa0c4" stroke-opacity=".16" stroke-width=".8" stroke-dasharray="1 5"/>
    <path d="M 0 -25 V -20.5 M 25 0 H 20.5 M 0 25 V 20.5 M -25 0 H -20.5" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1"/>
    <path d="M 0 -14 L 4.8 2.2 L 0 0 Z" fill="#ff8a5c"/>
    <path d="M 0 14 L -4.8 -2.2 L 0 0 Z" fill="#526a8f"/>
    <circle r="1.8" fill="#eef4fc"/>
    <text x="0" y="-36" text-anchor="middle" class="sy-mono" font-size="12.5" font-weight="600" letter-spacing="1" fill="#93a9cc">N</text>
  </g>

  <g transform="translate(1134 45)" text-anchor="end">
    <text x="0" y="0" class="sy-mono" font-size="10.5" letter-spacing="2" fill="#93a9cc" fill-opacity=".85">RR PLAN · BUILD 1.1</text>
    <text x="0" y="17" class="sy-mono" font-size="9.8" letter-spacing="1.4" fill="#7f93b3" fill-opacity=".85">GENERATED FROM rr_arena.verse</text>
  </g>

  <g transform="translate(58 1148)">
    <line x1="0" y1="0" x2="${len(1000)}" y2="0" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1.2"/>
    <path d="M 0 -5 V 5 M ${len(250)} -3 V 3 M ${len(500)} -5 V 5 M ${len(750)} -3 V 3 M ${len(1000)} -5 V 5" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1.1"/>
    <text x="0" y="18" class="sy-mono" font-size="10.8" letter-spacing="1.4" fill="#93a9cc" fill-opacity=".85">10 M</text>
    <text x="${len(1000)}" y="18" text-anchor="end" class="sy-mono" font-size="9" letter-spacing="1.1" fill="#7f93b3" fill-opacity=".8">PLAN SCALE</text>
  </g>

${legendSvg}

  <g transform="translate(1142 1148)" text-anchor="end">
    <text x="0" y="0" class="sy-mono" font-size="10" letter-spacing="1.5" fill="#93a9cc" fill-opacity=".75">ONE PLACEMENT TABLE</text>
    <text x="0" y="17" class="sy-mono" font-size="11" font-weight="600" letter-spacing="1.6" fill="#dbe8fa" fill-opacity=".92">80 PROPS · 51 M ACROSS</text>
  </g>
</g>
</svg>`;

const siteOut = join(repo, "site", "public", "arena-map.svg");
const assetOut = join(repo, "assets", "map_course.svg");
mkdirSync(join(repo, "assets"), { recursive: true });
writeFileSync(siteOut, svg);
writeFileSync(assetOut, svg);
console.log(`wrote ${siteOut}`);
console.log(`wrote ${assetOut}`);
console.log(`rows ${rows.length}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}`);
