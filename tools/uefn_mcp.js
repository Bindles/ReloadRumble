#!/usr/bin/env bun
// ReloadRumble UEFN MCP client.
//
// Plain Bun/Node JavaScript, no dependencies. It talks to the local UEFN MCP
// server over JSON-RPC (HTTP POST) and never prints credentials.
//
// Usage:
//   bun tools/uefn_mcp.js info
//   bun tools/uefn_mcp.js devices [nameFilter]
//   bun tools/uefn_mcp.js write
//   bun tools/uefn_mcp.js build
//   bun tools/uefn_mcp.js validate
//   bun tools/uefn_mcp.js session [start|status|log|stop] [--all]
//   bun tools/uefn_mcp.js verse [--all]
//   bun tools/uefn_mcp.js setprops <refPath> <json|@file>
//   bun tools/uefn_mcp.js place <assetPath> <name> <x> <y> <z> [yaw]
//
// Environment:
//   UEFN_PROJECT_ROOT  project folder (default below)
//   MCP_URL            MCP endpoint (default http://127.0.0.1:8000/mcp)

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, "..");
const DEFAULT_PROJECT_ROOT =
  "C:/Users/B1NDL/OneDrive/Documents/ChatGPT/Rapid 1v1 ZB Endless/ReloadRumble_Built";
const PROJECT_ROOT = resolve(process.env.UEFN_PROJECT_ROOT || DEFAULT_PROJECT_ROOT);
const MCP_URL = process.env.MCP_URL || "http://127.0.0.1:8000/mcp";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fail(message) {
  console.error("error: " + message);
  process.exitCode = 1;
}

function parseMcpBody(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  const data = trimmed
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  if (data.length) return JSON.parse(data[data.length - 1]);
  throw new Error("unexpected MCP response: " + trimmed.slice(0, 200));
}

class Mcp {
  constructor(url) {
    this.url = url;
    this.sessionId = null;
    this.nextId = 1;
  }

  async rpc(body) {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (this.sessionId) headers["Mcp-Session-Id"] = this.sessionId;
    const res = await fetch(this.url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const sid = res.headers.get("mcp-session-id");
    if (sid) this.sessionId = sid;
    const text = await res.text();
    if (!res.ok) throw new Error("MCP HTTP " + res.status + ": " + text.slice(0, 200));
    return parseMcpBody(text);
  }

  async connect() {
    const init = await this.rpc({
      jsonrpc: "2.0",
      id: this.nextId++,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "reload-rumble-uefn-mcp", version: "1.0" },
      },
    });
    if (init && init.error) throw new Error("initialize: " + JSON.stringify(init.error));
    await this.rpc({ jsonrpc: "2.0", method: "notifications/initialized" });
    return this;
  }

  async top(name, args = {}) {
    const msg = await this.rpc({
      jsonrpc: "2.0",
      id: this.nextId++,
      method: "tools/call",
      params: { name: "call_tool", arguments: { tool_name: name, arguments: args } },
    });
    return unwrap(msg);
  }

  async tool(toolset, name, args = {}) {
    const msg = await this.rpc({
      jsonrpc: "2.0",
      id: this.nextId++,
      method: "tools/call",
      params: {
        name: "call_tool",
        arguments: { toolset_name: toolset, tool_name: name, arguments: args },
      },
    });
    return unwrap(msg);
  }
}

function unwrap(msg) {
  if (!msg) throw new Error("empty MCP response");
  if (msg.error) throw new Error("MCP error: " + JSON.stringify(msg.error));
  const content = msg.result && msg.result.content;
  if (!content || !content.length) return msg.result;
  const text = content[0].text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function valueOf(result) {
  if (result && Object.prototype.hasOwnProperty.call(result, "returnValue")) return result.returnValue;
  return result;
}

function samePath(a, b) {
  const norm = (p) => String(p || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  return norm(a) === norm(b);
}

function readProjectFiles(root) {
  if (!existsSync(root)) {
    throw new Error("project folder not found: " + root);
  }
  const files = readdirSync(root);
  const uefnFile = files.find((f) => f.endsWith(".uefnproject"));
  const pluginFile = files.find((f) => f.endsWith(".uplugin"));
  const projectName = uefnFile ? basename(uefnFile, ".uefnproject") : basename(root);
  const contentRoot = pluginFile ? basename(pluginFile, ".uplugin") : "";
  const contentDir = join(root, "Content");
  const maps = existsSync(contentDir)
    ? readdirSync(contentDir).filter((f) => f.endsWith(".umap"))
    : [];
  const mapName = maps.includes(projectName + ".umap")
    ? projectName
    : maps.length
      ? basename(maps[0], ".umap")
      : projectName;
  return { root, projectName, contentRoot, mapName, uefnFile, pluginFile };
}

async function findLiveProject(mcp, local) {
  const all = await mcp.tool("ValkyrieEditor.ValkyrieProjectManager", "GetAllProjects", {});
  const refs = valueOf(all);
  if (!Array.isArray(refs)) return null;
  for (const ref of refs) {
    const refPath = ref && ref.refPath ? ref.refPath : ref;
    if (!refPath) continue;
    try {
      const info = await mcp.tool("ValkyrieEditor.ValkyrieProject", "GetInfo", {
        instance: { refPath },
      });
      const v = valueOf(info);
      if (v && v.projectDirectory && samePath(v.projectDirectory, local.root)) return v;
    } catch {
      // A project that cannot be read is not the one we want.
    }
  }
  return null;
}

async function withMcp(fn) {
  const mcp = await new Mcp(MCP_URL).connect();
  return fn(mcp);
}

function printJson(value) {
  console.log(JSON.stringify(value, null, 2));
}

async function cmdInfo() {
  const local = readProjectFiles(PROJECT_ROOT);
  let live = null;
  let mcpNote = "unreachable (offline mode)";
  try {
    live = await withMcp((mcp) => findLiveProject(mcp, local));
    mcpNote = live ? "connected" : "connected, project not listed";
  } catch (err) {
    mcpNote = "unreachable (" + err.message + ")";
  }
  const contentRoot = (live && live.contentRoot) || local.contentRoot;
  const projectName = (live && live.projectName) || local.projectName;
  const projectPath = (live && live.projectFilePath) || join(local.root, local.uefnFile || projectName + ".uefnproject");
  const mapName = local.mapName;
  console.log("Project: " + projectName);
  console.log("Project path: " + projectPath);
  console.log("Project folder: " + ((live && live.projectDirectory) || local.root));
  console.log("Content root: " + contentRoot);
  console.log("Map: /" + contentRoot + "/" + mapName);
  console.log("GameFeatureData: /" + contentRoot + "/GameFeatureData");
  console.log("MCP: " + mcpNote);
  if (live) console.log("Open: " + (live.bIsOpen ? "yes" : "no") + (live.bIsMainProject ? " (main)" : ""));
}

async function cmdDevices(filter) {
  const result = await withMcp((mcp) =>
    mcp.tool("CreativeDeviceTools.CreativeDeviceSubsystem", "ListDeviceAssets", {
      nameFilter: filter || "",
    }),
  );
  const arr = valueOf(result);
  if (!Array.isArray(arr)) {
    printJson(result);
    return;
  }
  const limit = filter ? 100 : 40;
  console.log("Devices: " + arr.length + (arr.length > limit ? " (showing " + limit + ")" : ""));
  for (const d of arr.slice(0, limit)) {
    const path = d.assetPath && d.assetPath.refPath ? d.assetPath.refPath : "";
    console.log(
      [d.displayName || "", path, d.contentBrowserPath || "", d.bIsVerseDevice ? "verse" : ""]
        .filter(Boolean)
        .join(" | "),
    );
  }
}

function cmdWrite() {
  const local = readProjectFiles(PROJECT_ROOT);
  const sourceDir = join(REPO_ROOT, "Verse", "ReloadRumble");
  const targetDir = join(local.root, "Content", "Verse", "ReloadRumble");
  if (!existsSync(sourceDir)) throw new Error("repo Verse folder not found: " + sourceDir);
  mkdirSync(targetDir, { recursive: true });
  const files = readdirSync(sourceDir).filter((f) => f.endsWith(".verse"));
  if (!files.length) throw new Error("no .verse files in " + sourceDir);
  let wrote = 0;
  let same = 0;
  for (const file of files) {
    const src = join(sourceDir, file);
    const dst = join(targetDir, file);
    const next = readFileSync(src, "utf8");
    const prev = existsSync(dst) ? readFileSync(dst, "utf8") : null;
    if (prev !== null && prev.replace(/\r\n/g, "\n") === next.replace(/\r\n/g, "\n")) {
      console.log("unchanged " + file);
      same++;
    } else {
      writeFileSync(dst, next, "utf8");
      console.log("wrote     " + file);
      wrote++;
    }
  }
  console.log("Synced " + files.length + " file(s): " + wrote + " written, " + same + " unchanged.");
  console.log("Target: " + targetDir);
  console.log("Next: bun tools/uefn_mcp.js build");
}

async function cmdBuild() {
  const result = await withMcp(async (mcp) => {
    const build = await mcp.tool("SolarisEditor.VerseSourceEditorSubsystem", "BuildAll", {});
    console.log("BuildAll: " + JSON.stringify(valueOf(build)));
    await sleep(5000);
    const diag = await mcp.tool("SolarisEditor.VerseSourceEditorSubsystem", "GetLastBuildDiagnostics", {});
    return valueOf(diag);
  });
  const list = Array.isArray(result) ? result : [];
  if (!list.length) {
    console.log("Diagnostics: none (empty list).");
  } else {
    console.log("Diagnostics: " + list.length);
    for (const d of list) console.log("  " + JSON.stringify(d));
  }
}

async function cmdValidate() {
  const local = readProjectFiles(PROJECT_ROOT);
  const root = local.contentRoot;
  const paths = [
    "/" + root + "/GameFeatureData.GameFeatureData",
    "/" + root + "/" + local.mapName + "." + local.mapName,
  ];
  const result = await withMcp((mcp) =>
    mcp.tool("EditorToolset.AssetToolset", "ValidateAssets", { assetPaths: paths }),
  );
  const v = valueOf(result);
  if (!v || typeof v !== "object") {
    printJson(result);
    return;
  }
  console.log(
    "Checked " + v.numChecked + ": " + v.numValid + " valid, " + v.numInvalid + " invalid, " + v.numWarnings + " warning(s).",
  );
  for (const e of v.errors || []) console.log("ERROR " + (e.assetPath || "") + " " + (e.message || JSON.stringify(e)));
  for (const w of v.warnings || []) console.log("WARN  " + (w.assetPath || "") + " " + (w.message || JSON.stringify(w)));
  if (v.numInvalid > 0) process.exitCode = 1;
}

async function cmdSession(action, flags) {
  const verb = (action || "status").toLowerCase();
  if (!["start", "status", "stop", "log", "verse"].includes(verb)) {
    throw new Error("unknown session verb: " + action + " (use start|status|stop|log|verse)");
  }
  const result = await withMcp(async (mcp) => {
    if (verb === "start") return mcp.tool("ValkyrieFortniteToolset.SessionToolset", "StartSession", {});
    if (verb === "stop") return mcp.tool("ValkyrieFortniteToolset.SessionToolset", "StopSession", {});
    if (verb === "log" || verb === "verse") {
      return mcp.tool("ValkyrieFortniteToolset.SessionToolset", "GetVerseOutput", {});
    }
    return mcp.tool("ValkyrieFortniteToolset.SessionToolset", "GetSessionStatus", {});
  });
  const v = valueOf(result);
  if (verb === "log" || verb === "verse") {
    const all = v && Array.isArray(v.entries) ? v.entries : [];
    const showAll = (flags || []).includes("--all");
    let entries = all;
    let sliced = false;
    if (!showAll) {
      let start = -1;
      for (let i = all.length - 1; i >= 0; i--) {
        const m = String((all[i] && all[i].message) || "");
        if (m.startsWith("RR ARENA:") && m.includes("props placed")) {
          start = i;
          break;
        }
      }
      if (start < 0) {
        for (let i = all.length - 1; i >= 0; i--) {
          const m = String((all[i] && all[i].message) || "");
          if (m.startsWith("RELOAD RUMBLE started.")) {
            start = i;
            break;
          }
        }
      }
      if (start >= 0) {
        entries = all.slice(start);
        sliced = true;
      }
    }
    const noun = entries.length === 1 ? "entry" : "entries";
    let note = "";
    if (showAll) note = " (all history, " + all.length + " total)";
    else if (sliced) note = " (latest run; " + (all.length - entries.length) + " earlier hidden, use --all)";
    else note = " (" + all.length + " total; no run start marker found)";
    console.log("Verse output: " + entries.length + " " + noun + note);
    for (const e of entries) {
      console.log("  " + (e.timestamp || "") + " | " + (e.message || JSON.stringify(e)));
    }
    return;
  }
  printJson(v);
}

async function cmdSetProps(refPath, jsonArg) {
  if (!refPath || !jsonArg) throw new Error("usage: setprops <refPath> <json|@file>");
  let text = jsonArg;
  if (text.startsWith("@")) text = readFileSync(text.slice(1), "utf8");
  else if (existsSync(text) && statSync(text).isFile()) text = readFileSync(text, "utf8");
  JSON.parse(text); // fail early on bad JSON
  const result = await withMcp((mcp) =>
    mcp.tool("EditorToolset.ObjectToolset", "SetProperties", {
      instance: { refPath },
      values: text,
    }),
  );
  printJson(valueOf(result));
}

async function cmdPlace(assetPath, name, x, y, z, yaw) {
  if (!assetPath || !name) {
    throw new Error("usage: place <assetPath> <name> <x> <y> <z> [yaw]");
  }
  const nums = [x, y, z, yaw || "0"].map((n) => Number(n));
  if (nums.some((n) => !Number.isFinite(n))) throw new Error("x, y, z and yaw must be numbers");
  const [px, py, pz, pyaw] = nums;
  const result = await withMcp((mcp) =>
    mcp.tool("EditorToolset.LevelToolset", "AddToSceneFromAsset", {
      assetPath,
      name,
      xform: {
        translation: { x: px, y: py, z: pz },
        rotation: { pitch: 0, yaw: pyaw, roll: 0 },
        scale3D: { x: 1, y: 1, z: 1 },
      },
      bAllowSingletonDuplicate: true,
    }),
  );
  printJson(valueOf(result));
}

function usage() {
  console.log(`ReloadRumble UEFN MCP client

  bun tools/uefn_mcp.js info
  bun tools/uefn_mcp.js devices [nameFilter]
  bun tools/uefn_mcp.js write
  bun tools/uefn_mcp.js build
  bun tools/uefn_mcp.js validate
  bun tools/uefn_mcp.js session [start|status|log|stop] [--all]
  bun tools/uefn_mcp.js verse [--all]
    (log/verse print the latest run; add --all for full history)
  bun tools/uefn_mcp.js setprops <refPath> <json|@file>
  bun tools/uefn_mcp.js place <assetPath> <name> <x> <y> <z> [yaw]

Environment: UEFN_PROJECT_ROOT, MCP_URL`);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "-h" || command === "--help" || command === "help") {
    usage();
    return;
  }
  switch (command) {
    case "info":
      return cmdInfo();
    case "devices":
      return cmdDevices(args[0]);
    case "write":
      return cmdWrite();
    case "build":
      return cmdBuild();
    case "validate":
      return cmdValidate();
    case "session":
      return cmdSession(args[0], args.slice(1));
    case "verse":
      return cmdSession("log", args);
    case "setprops":
      return cmdSetProps(args[0], args[1]);
    case "place":
      return cmdPlace(args[0], args[1], args[2], args[3], args[4], args[5]);
    default:
      usage();
      throw new Error("unknown command: " + command);
  }
}

main().catch((err) => fail(err && err.message ? err.message : String(err)));
