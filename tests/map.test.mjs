import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import {
  CX,
  CY,
  W,
  arcPath,
  counts,
  expected,
  len,
  octagonAt,
  px,
  py,
  rows,
  seeded,
  svg,
} from "../site/tools/build_map.mjs";

const root = join(import.meta.dir, "..");
const sitePath = join(root, "site/public/arena-map.svg");
const repoPath = join(root, "assets/map_course.svg");
const siteMap = readFileSync(sitePath, "utf8");
const repoMap = readFileSync(repoPath, "utf8");
const count = (re) => (svg.match(re) || []).length;

describe("Shatter Yard map data", () => {
  test("parses the 80-row placement table", () => {
    expect(rows).toHaveLength(80);
    expect(counts).toEqual(expected);
  });

  test("maps centimetres onto the 1200 px plan", () => {
    expect(W).toBe(1200);
    expect(CX).toBe(600);
    expect(CY).toBe(600);
    expect(px(0)).toBe(600);
    expect(py(0)).toBe(600);
    expect(px(1000)).toBe(785);
    expect(py(1000)).toBe(415);
    expect(len(512)).toBe(94.72);
  });

  test("octagons, arcs and seeds are deterministic", () => {
    expect(octagonAt(2800).split(" ")).toHaveLength(8);
    expect(arcPath(2290, 38, 52).startsWith("M ")).toBe(true);
    expect(seeded(7)).toBe(seeded(7));
    expect(seeded(7)).toBeGreaterThanOrEqual(0);
    expect(seeded(7)).toBeLessThan(1);
  });
});

describe("generated map SVG", () => {
  test("site and repo maps match the generator output", () => {
    const norm = (s) => s.replace(/\r\n/g, "\n");
    expect(norm(siteMap)).toBe(svg);
    expect(norm(repoMap)).toBe(svg);
    const check = execFileSync(process.execPath, ["site/tools/build_map.mjs", "--check"], {
      cwd: root,
      encoding: "utf8",
    });
    expect(check).toContain("map check passed");
  });

  test("stays inside the size and node budgets", () => {
    expect(statSync(sitePath).size).toBeLessThanOrEqual(200_000);
    expect(gzipSync(Buffer.from(siteMap), { level: 9 }).length).toBeLessThanOrEqual(16_000);
    expect(count(/<[a-zA-Z][^>]*>/g)).toBeLessThanOrEqual(2100);
  });

  test("reuses symbols and resolves every <use> target", () => {
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const uses = [...svg.matchAll(/<use\b[^>]*\bhref="#([^"]+)"/g)].map((m) => m[1]);
    expect(uses).toHaveLength(173);
    for (const href of uses) expect(ids).toContain(href);
    for (const id of ["ribsSym", "doorSym", "ventSym", "rustSym", "drainSym", "manholeSym", "backdropSym"]) {
      expect(ids).toContain(id);
    }
  });

  test("keeps the environment dressing counts", () => {
    const c = (cls) => count(new RegExp(`class="${cls}"`, "g"));
    expect(c("door")).toBe(55);
    expect(c("vent")).toBe(19);
    expect(c("rust")).toBe(28);
    expect(c("ribs")).toBe(55);
    expect(c("drain")).toBe(8);
    expect(c("manhole")).toBe(4);
    expect(c("backdrop")).toBe(4);
    expect(c("flood")).toBe(8);
    expect(c("puddle")).toBe(18);
    expect(c("oil")).toBe(6);
    expect(c("skid")).toBe(4);
    expect(c("layer-dressing")).toBe(2);
    expect(c("layer-route")).toBe(1);
    expect(count(/class="dressing" aria-hidden="true"/g)).toBe(63);
  });

  test("keeps the layer order", () => {
    const at = (cls) => svg.indexOf(`class="${cls}"`);
    expect(at("layer-lanes")).toBeLessThan(at("layer-cover"));
    expect(at("layer-cover")).toBeLessThan(at("layer-route"));
    for (const layer of ["walls", "platform", "ramps", "cover", "edge", "towers", "lanes", "spawns"]) {
      expect(at(`layer-${layer}`)).toBeGreaterThan(-1);
    }
  });

  test("has no scripts or external links", () => {
    const withoutNamespace = svg.replace('xmlns="http://www.w3.org/2000/svg"', "");
    expect(svg).not.toContain("<script");
    expect(withoutNamespace).not.toMatch(/https?:\/\//);
    expect(svg).not.toMatch(/xlink:href=/);
    expect(count(/data-tip="Wall container/g)).toBe(40);
    expect(count(/data-tip="Oil-rig tower/g)).toBe(3);
  });
});
