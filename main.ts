// Starlane sponsor entry: hands our sponsored bounty list to the house.
// The house reads the bounties themselves in make.fun's database; this
// program only copies BOUNTY.json from the repository to the output dir.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "BOUNTY.json"), "utf8");

// Validate the shape the house expects before handing it over: a JSON
// object naming 1-100 bounties, never both "bounties" and "url".
const parsed = JSON.parse(raw);
if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  throw new Error("BOUNTY.json must be a JSON object");
}
if ("bounties" in parsed && "url" in parsed) {
  throw new Error("BOUNTY.json must not name both bounties and url");
}
const list = parsed.bounties ?? (parsed.url ? [parsed.url] : []);
if (!Array.isArray(list) || list.length < 1 || list.length > 100) {
  throw new Error("BOUNTY.json must name 1 to 100 bounties");
}
for (const item of list) {
  if (typeof item !== "string" || item.length === 0 || item.length > 2048) {
    throw new Error("each bounty item must be a string of at most 2048 characters");
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "BOUNTY.json"), raw);
