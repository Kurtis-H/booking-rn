// Fails on any high or critical npm advisory that is not listed in
// audit-exceptions.json. Listed ones expire, so they get looked at again.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { expires, advisories } = JSON.parse(readFileSync("audit-exceptions.json", "utf8"));

function npmAudit(args) {
  try {
    return execFileSync("npm", ["audit", "--json", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
  } catch (error) {
    return error.stdout; // npm audit exits 1 when it finds anything
  }
}

function serious(args) {
  const report = JSON.parse(npmAudit(args));
  if (!report.vulnerabilities) throw new Error("npm audit returned no report");
  const found = new Map();
  for (const { name, via } of Object.values(report.vulnerabilities)) {
    for (const advisory of via) {
      if (typeof advisory === "object" && ["high", "critical"].includes(advisory.severity)) {
        found.set(advisory.url.split("/").pop(), `${name}: ${advisory.title}`);
      }
    }
  }
  return found;
}

// Nothing that ships in the app may be excepted.
const shipped = serious(["--omit=dev"]);
const all = serious([]);
const expired = new Date() > new Date(expires);
const failures = [...all].filter(([id]) => expired || shipped.has(id) || !(id in advisories));

for (const [id, what] of all) console.log(`${failures.some(([f]) => f === id) ? "FAIL" : "excepted"} ${id} ${what}`);
for (const id of Object.keys(advisories)) if (!all.has(id)) console.log(`no longer reported, remove: ${id}`);
if (expired) console.log(`Exceptions expired on ${expires}.`);
process.exit(failures.length ? 1 : 0);
