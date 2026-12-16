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

const wall = (r) => `
  <g class="map-part" data-tip="Wall container · 5.96 × 2.43 × 2.93 m · sealed ring">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <rect x="${-wallW / 2}" y="${-wallH / 2}" width="${wallW}" height="${wallH}" rx="3.5" fill="url(#wallFill)" stroke="#ff5a36" stroke-opacity=".62" stroke-width="1.1"/>
      <rect x="${-wallW / 2 + 5}" y="${-wallH / 2 + 5}" width="${wallW - 10}" height="${wallH - 10}" rx="1.5" fill="none" stroke="#ff8a63" stroke-opacity=".18" stroke-width=".8"/>
      <line x1="${-wallW / 2 + 8}" y1="0" x2="${wallW / 2 - 8}" y2="0" stroke="#ff8a63" stroke-opacity=".14" stroke-width=".8"/>
    </g>
  </g>`;

const plateSvg = (r, fill, stroke, tip) => `
  <g class="map-part" data-tip="${esc(tip)}">
    <g transform="translate(${px(r.x)} ${py(r.y + 256)}) rotate(${-r.yaw})">
      <rect x="${-plate / 2}" y="${-plate / 2}" width="${plate}" height="${plate}" rx="2" fill="${fill}" stroke="${stroke}" stroke-opacity=".5" stroke-width="1"/>
      <rect x="${-plate / 2 + 4}" y="${-plate / 2 + 4}" width="${plate - 8}" height="${plate - 8}" rx="1" fill="none" stroke="${stroke}" stroke-opacity=".14" stroke-width=".7"/>
    </g>
  </g>`;

// Lane guides are floor plates that connect the two lower decks to the side
// ramps. The plate pivot is the -Y edge, so the row Y is the origin. The
// chevron points along the path: left path 61 degrees, right path 119 degrees.
const laneGuide = (r) => {
  const angle = r.x < 0 ? -61 : -119;
  return `
  <g class="map-part" data-tip="Lane guide · 5.12 m plate · deck to ramp">
    <g transform="translate(${px(r.x)} ${py(r.y + 256)})">
      <rect x="${-plate / 2}" y="${-plate / 2}" width="${plate}" height="${plate}" rx="2" fill="url(#laneFill)" stroke="#5eead4" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="6 4"/>
      <g transform="rotate(${angle})">
        <path d="M -5 -7 L 5 0 L -5 7" fill="none" stroke="#5eead4" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
  </g>`;
};

const ramp = (r) => {
  const w = plate / 2;
  const d = plate;
  const chevrons = [-0.24, -0.5, -0.76]
    .map((f) => {
      const y = d * f;
      return `<path d="M ${-w * 0.34} ${y + 9} L 0 ${y} L ${w * 0.34} ${y + 9}" fill="none" stroke="#ffd98a" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join("");
  return `
  <g class="map-part" data-tip="Ramp · 5.12 m wide · rises to +120 cm">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <polygon points="${-w},0 ${w},0 ${w},${-d} ${-w},${-d}" fill="url(#rampFill)" stroke="#ffc857" stroke-opacity=".75" stroke-width="1.2"/>
      ${chevrons}
    </g>
  </g>`;
};

const cover = (r, edge) => `
  <g class="map-part" data-tip="${edge ? "Edge cover · 2.93 m tall · outer band 2100 cm" : "Cover container · 2.93 m tall · ring 1250 cm"}">
    <g transform="translate(${px(r.x)} ${py(r.y)}) rotate(${-r.yaw})">
      <rect x="${-wallW / 2}" y="${-wallH / 2}" width="${wallW}" height="${wallH}" rx="3" fill="${edge ? "url(#edgeFill)" : "url(#coverFill)"}" stroke="${edge ? "#7d93b3" : "#9db8dc"}" stroke-opacity="${edge ? ".42" : ".58"}" stroke-width="1"/>
      <line x1="${-wallW / 2 + 6}" y1="0" x2="${wallW / 2 - 6}" y2="0" stroke="${edge ? "#7d93b3" : "#9db8dc"}" stroke-opacity=".18" stroke-width=".8"/>
    </g>
  </g>`;

const towerSvg = (r) => `
  <g class="map-part" data-tip="Oil-rig tower · 7.71 m tall · sightline blocker">
    <g transform="translate(${px(r.x)} ${py(r.y)})">
      <rect x="${-tower / 2}" y="${-tower / 2}" width="${tower}" height="${tower}" rx="9" transform="rotate(45)" fill="url(#towerFill)" stroke="#8f7bff" stroke-opacity=".72" stroke-width="1.2"/>
      <circle r="${tower * 0.22}" fill="none" stroke="#b7a8ff" stroke-opacity=".5" stroke-width="1"/>
      <line x1="${-tower * 0.62}" y1="0" x2="${tower * 0.62}" y2="0" stroke="#b7a8ff" stroke-opacity=".28" stroke-width=".8"/>
      <line x1="0" y1="${-tower * 0.62}" x2="0" y2="${tower * 0.62}" stroke="#b7a8ff" stroke-opacity=".28" stroke-width=".8"/>
      <circle r="2" fill="#b7a8ff" fill-opacity=".8"/>
    </g>
  </g>`;

const pads = [
  { n: 1, x: -150, y: 1900 },
  { n: 2, x: 150, y: 1900 },
  { n: 3, x: -1570, y: -1080 },
  { n: 4, x: -1720, y: -820 },
  { n: 5, x: 1720, y: -820 },
  { n: 6, x: 1570, y: -1080 },
];

const padSvg = (p) => {
  const sx = px(p.x);
  const sy = py(p.y);
  const ang = (Math.atan2(CY - sy, CX - sx) * 180) / Math.PI;
  return `
  <g class="map-part" data-tip="Spawn pad ${p.n} · (${p.x}, ${p.y}) · faces the center">
    <circle cx="${sx}" cy="${sy}" r="10" fill="#39e58c" fill-opacity=".08" filter="url(#glow)"/>
    <circle cx="${sx}" cy="${sy}" r="5.4" fill="#0b2a1d" stroke="#39e58c" stroke-width="1.4"/>
    <g transform="translate(${sx} ${sy}) rotate(${ang})">
      <path d="M 8 0 L 16 -4.6 L 16 4.6 Z" fill="#39e58c" fill-opacity=".9"/>
    </g>
    <text x="${sx}" y="${sy - 12}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9" fill="#39e58c" fill-opacity=".85">${p.n}</text>
  </g>`;
};

const deckLabel = (x, y, text, dx, dy) => `
  <text x="${px(x) + dx}" y="${py(y) + dy}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" letter-spacing="1.4" fill="#39e58c" fill-opacity=".8" paint-order="stroke" stroke="#060a11" stroke-width="3">${text}</text>`;

const rampLabels = [
  { x: 0, y: 1118, text: "RAMP 90°", dx: 0, dy: -14 },
  { x: 0, y: -1118, text: "RAMP 270°", dx: 0, dy: 20 },
  { x: 1118, y: 0, text: "RAMP 0°", dx: 62, dy: 3 },
  { x: -1118, y: 0, text: "RAMP 180°", dx: -62, dy: 3 },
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

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-labelledby="mapTitle mapDesc">
<title id="mapTitle">Shatter Yard top-down plan</title>
<desc id="mapDesc">A 51 metre octagon arena. 40 shipping containers form a sealed wall ring, a 3 by 3 solid platform sits at the center with four ramps, three spawn decks sit 120 degrees apart, nine cover containers ring the platform, six edge covers sit near the wall, three oil-rig towers block the lanes, and six lane guides connect the two lower decks to the side ramps. 80 props in total, generated from the Placements table in rr_arena.verse.</desc>
<defs>
  <radialGradient id="floorGlow" cx="50%" cy="50%" r="58%">
    <stop offset="0" stop-color="#101b2c"/>
    <stop offset=".62" stop-color="#0a111c"/>
    <stop offset="1" stop-color="#060a11"/>
  </radialGradient>
  <linearGradient id="wallFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d140d"/>
    <stop offset="1" stop-color="#1b0806"/>
  </linearGradient>
  <linearGradient id="plateFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3a2a12"/>
    <stop offset="1" stop-color="#1e1509"/>
  </linearGradient>
  <linearGradient id="deckFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#123024"/>
    <stop offset="1" stop-color="#081a13"/>
  </linearGradient>
  <linearGradient id="rampFill" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#2a1c0a"/>
    <stop offset="1" stop-color="#5c3d12"/>
  </linearGradient>
  <linearGradient id="coverFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1d2a3d"/>
    <stop offset="1" stop-color="#101823"/>
  </linearGradient>
  <linearGradient id="edgeFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#17202e"/>
    <stop offset="1" stop-color="#0d131c"/>
  </linearGradient>
  <linearGradient id="towerFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#241b45"/>
    <stop offset="1" stop-color="#120e24"/>
  </linearGradient>
  <linearGradient id="laneFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0d2b2a"/>
    <stop offset="1" stop-color="#071a19"/>
  </linearGradient>
  <radialGradient id="vignette" cx="50%" cy="50%" r="72%">
    <stop offset=".55" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".55"/>
  </radialGradient>
  <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
    <feGaussianBlur stdDeviation="3.2" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="floorClip"><polygon points="${octagon}"/></clipPath>
</defs>

<rect width="${W}" height="${W}" rx="26" fill="#060a11"/>
<polygon points="${octagon}" fill="url(#floorGlow)" stroke="#7fa6ff" stroke-opacity=".16" stroke-width="1.2" stroke-dasharray="7 7"/>
<g clip-path="url(#floorClip)" stroke="#6f8fc9" stroke-opacity=".075" stroke-width="1">${gridLines.join("")}</g>
<circle r="${len(1250)}" cx="${CX}" cy="${CY}" fill="none" stroke="#7fa6ff" stroke-opacity=".1" stroke-dasharray="3 6"/>
<circle r="${len(1900)}" cx="${CX}" cy="${CY}" fill="none" stroke="#7fa6ff" stroke-opacity=".08" stroke-dasharray="3 6"/>

<g class="layer-walls">${rows.filter((r) => r.part === "Wall").map(wall).join("")}</g>

<g class="layer-platform">
  ${rows.filter((r) => r.part === "PlatformPlate").map((r) => plateSvg(r, "url(#plateFill)", "#ffc857", "Platform plate · solid barn-roof floor · +120 cm")).join("")}
  <rect x="${CX - len(606)}" y="${CY - len(606)}" width="${len(1212)}" height="${len(1212)}" rx="7" fill="none" stroke="#ffc857" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="6 5"/>
  <text x="${CX}" y="${CY - 2}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="500" letter-spacing="2" fill="#ffd98a" paint-order="stroke" stroke="#060a11" stroke-width="4">RELOAD PLATFORM</text>
  <text x="${CX}" y="${CY + 15}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" letter-spacing="2" fill="#ffc857" fill-opacity=".7" paint-order="stroke" stroke="#060a11" stroke-width="3">+120 CM · 12.1 M</text>
</g>

<g class="layer-ramps">
  ${rows.filter((r) => r.part === "Ramp").map(ramp).join("")}
  ${rampLabels.map((l) => `<text x="${px(l.x) + l.dx}" y="${py(l.y) + l.dy}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="11" letter-spacing="1.3" fill="#ffc857" fill-opacity=".8" paint-order="stroke" stroke="#060a11" stroke-width="3">${l.text}</text>`).join("")}
</g>

<g class="layer-cover">${rows.filter((r) => r.part === "Cover").map((r) => cover(r, false)).join("")}</g>
<g class="layer-edge">${rows.filter((r) => r.part === "EdgeCover").map((r) => cover(r, true)).join("")}</g>
<g class="layer-towers">${rows.filter((r) => r.part === "Tower").map(towerSvg).join("")}</g>
<g class="layer-lanes">${rows.filter((r) => r.part === "LaneGuide").map(laneGuide).join("")}</g>

<g class="layer-spawns">
  ${rows.filter((r) => r.part === "Deck").map((r) => plateSvg(r, "url(#deckFill)", "#39e58c", "Spawn deck · 5.12 m plate · 2 pads")).join("")}
  ${pads.map(padSvg).join("")}
  ${deckLabel(0, 1900, "DECK 90° · 2 PADS", 0, -len(256) - 10)}
  ${deckLabel(-1645, -950, "DECK 210°", -len(256) * 0.5 - 18, len(256) * 0.87 + 12)}
  ${deckLabel(1645, -950, "DECK 330°", len(256) * 0.5 + 18, len(256) * 0.87 + 12)}
</g>

<g class="layer-labels">
  <text x="${CX}" y="38" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="12" letter-spacing="3" fill="#8aa0c4" fill-opacity=".8">SHATTER YARD · TOP-DOWN PLAN</text>
  <g transform="translate(62 62)">
    <circle r="19" fill="none" stroke="#8aa0c4" stroke-opacity=".35" stroke-width="1"/>
    <path d="M 0 10 L 0 -8 M -4 -3 L 0 -9 L 4 -3" fill="none" stroke="#8aa0c4" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="0" y="-25" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" fill="#8aa0c4" fill-opacity=".8">N</text>
  </g>
  <g transform="translate(62 1122)">
    <line x1="0" y1="0" x2="${len(1000)}" y2="0" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1.2"/>
    <line x1="0" y1="-4" x2="0" y2="4" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1.2"/>
    <line x1="${len(1000)}" y1="-4" x2="${len(1000)}" y2="4" stroke="#8aa0c4" stroke-opacity=".55" stroke-width="1.2"/>
    <text x="0" y="18" font-family="'JetBrains Mono', monospace" font-size="10.5" letter-spacing="1.5" fill="#8aa0c4" fill-opacity=".75">10 M</text>
  </g>
  <text x="${W - 62}" y="1122" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10.5" letter-spacing="1.5" fill="#8aa0c4" fill-opacity=".7">80 PROPS · 51 M ACROSS</text>
</g>

<rect width="${W}" height="${W}" rx="26" fill="url(#vignette)" pointer-events="none"/>
</svg>`;

const siteOut = join(repo, "site", "public", "arena-map.svg");
const assetOut = join(repo, "assets", "map_course.svg");
mkdirSync(join(repo, "assets"), { recursive: true });
writeFileSync(siteOut, svg);
writeFileSync(assetOut, svg);
console.log(`wrote ${siteOut}`);
console.log(`wrote ${assetOut}`);
console.log(`rows ${rows.length}: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ")}`);
