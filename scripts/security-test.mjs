import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
let fail = 0;
const ok = (m) => console.log("  PASS:", m);
const bad = (m) => { console.log("  FAIL:", m); fail++; };

function walk(dir, exts) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/node_modules|dist|\.git/.test(e.name)) out.push(...walk(p, exts)); }
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}
const read = (p) => fs.readFileSync(p, "utf8");

console.log("\n== 1) Dangerous client-side sinks ==");
const srcFiles = walk(path.join(root, "src"), [".js", ".jsx"]);
const danger = /dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|new Function|\beval\s*\(/;
let hits = 0;
for (const f of srcFiles) if (danger.test(read(f))) { bad(`${path.basename(f)} uses dangerous sink`); hits++; }
if (!hits) ok(`no dangerous sinks in ${srcFiles.length} src files`);

console.log("== 2) Server-side command injection ==");
const serverFiles = walk(path.join(root, "server"), [".js"]);
const cmd = /child_process|\bexec\s*\(|\bspawn\s*\(/;
let chits = 0;
for (const f of serverFiles) if (cmd.test(read(f))) { bad(`${path.basename(f)} uses child_process/exec`); chits++; }
if (!chits) ok("no child_process/exec/spawn");

console.log("== 3) SQL injection (parameterized queries) ==");
const db = read(path.join(root, "server", "db.js"));
const m = db.match(/query\(\s*`[^`]*\$\{/g) || [];
if (m.length === 0) ok("no interpolated SQL in db.js");
else bad(`db.js has ${m.length} interpolated query template(s)`);

console.log("== 4) Helmet CSP + headers ==");
const idx = read(path.join(root, "server", "index.js"));
if (/contentSecurityPolicy:\s*false/.test(idx)) bad("CSP disabled");
else ok("CSP enabled");
if (/disable\("x-powered-by"\)/.test(idx)) ok("x-powered-by disabled");
else bad("x-powered-by not disabled");
if (/rateLimit\(/.test(idx)) ok("rate limiting present");
else bad("no rate limiting");

console.log("== 5) Admin route guard ==");
if (/requireElghashimAdmin/.test(idx) && /uname\s*!==\s*"elghashim"/.test(idx)) ok("admin guarded to elghashim");
else bad("admin guard missing/weak");
if (/app\.use\("\/api\/admin",\s*requireElghashimAdmin\)/.test(idx)) ok("/api/admin protected");
else bad("/api/admin not protected");

console.log("== 6) Session cookie hardening ==");
if (/sameSite/.test(idx) && /secure:\s*isProd/.test(idx)) ok("cookie sameSite/secure configured");
else bad("cookie hardening missing");

console.log("== 7) Curriculum integrity ==");
const cur = await import(pathToFileURL(path.join(root, "server", "curriculum.js")).href);
if (cur.totalLessons === 200) ok("200 lessons"); else bad(`lessons=${cur.totalLessons}`);
if (cur.totalQuestions === 2000) ok("2000 questions"); else bad(`questions=${cur.totalQuestions}`);
if (cur.chapters.length === 50) ok("50 chapters"); else bad(`chapters=${cur.chapters.length}`);
const perChapter = cur.chapters.every((c) => c.lessonIds.length >= 3 && c.lessonIds.length <= 5);
if (perChapter) ok("each chapter has 3-5 lessons"); else bad("chapter lesson count out of range");

console.log("== 8) No placeholder text ==");
let ph = 0;
for (const f of srcFiles) if (/قريباً|Coming Soon|coming soon/i.test(read(f))) { bad(`${path.basename(f)} has placeholder`); ph++; }
if (!ph) ok("no coming-soon placeholders");

console.log("== 9) Account + registration hardening ==");
const dbSrc = read(path.join(root, "server", "db.js"));
if (/countUsersByRegIp/.test(dbSrc) && /reg_ip/.test(dbSrc)) ok("one-account-per-IP enforced (reg_ip)");
else bad("reg_ip / countUsersByRegIp missing");
if (/last_profile_change/.test(dbSrc) && /60/.test(dbSrc)) ok("2-month profile change cooldown");
else bad("profile change cooldown missing");
if (/app\.post\("\/api\/account\/update",\s*requireAuth/.test(idx)) ok("/api/account/update protected");
else bad("/api/account/update not protected");
if (/SimulatorPage/.test(idx)) bad("simulator still referenced");
else ok("simulator removed");

console.log("== 10) CORS + IP spoofing ==");
if (/origin:\s*isProd\s*\?\s*true/.test(idx)) bad("CORS reflects any origin with credentials");
else ok("CORS does not reflect arbitrary origins");
const ipFn = (idx.match(/function getClientIp[\s\S]*?\n}/) || [""])[0];
if (/headers\[\s*["']x-forwarded-for/i.test(ipFn)) bad("getClientIp reads raw X-Forwarded-For header");
else ok("client IP is proxy-aware (not raw XFF header)");

console.log(`\nRESULT: ${fail === 0 ? "ALL PASS" : fail + " FAILURE(S)"}`);
process.exit(fail === 0 ? 0 : 1);