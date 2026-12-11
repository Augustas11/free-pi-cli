// Repro for #36: compare lstat() vs FileHandle.stat() dev/ino on this OS, then run the real loadCredentials().
import { lstat, open, stat, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = await mkdtemp(join(tmpdir(), "repro36-"));
const p = join(dir, "credentials.json");
await writeFile(p, JSON.stringify({ token: "t" }));
const l = await lstat(p);
const s2 = await stat(p);
const h = await open(p, "r");
const f = await h.stat();
await h.close();
console.log(JSON.stringify({ node: process.version, platform: process.platform, O_NOFOLLOW: (await import("node:fs")).constants.O_NOFOLLOW ?? null,
  lstat: { dev: l.dev, ino: l.ino }, fstat: { dev: f.dev, ino: f.ino }, devEqual: l.dev === f.dev, statDev: s2.dev, statVsFstatDevEqual: s2.dev === f.dev, inoEqual: l.ino === f.ino }));
const { loadCredentials } = await import("../src/credentials.ts");
try { console.log("loadCredentials:", JSON.stringify(await loadCredentials(p))); }
catch (e) { console.log("loadCredentials THREW:", e.message.replace(dir, "<tmp>")); process.exitCode = 1; }
