import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { readResearchFile, validateResearchRows } from "./founder-research.mjs";

const fileArg = process.argv.find((arg) => arg.startsWith("--file="))?.slice("--file=".length) ?? process.argv[2];
if (!fileArg) throw new Error("Usage: npm run research:validate -- --file=data/research/batch.json");
const filePath = fileURLToPath(new URL(`../${fileArg.replaceAll("\\", "/")}`, import.meta.url));
const existing = JSON.parse(await readFile(new URL("../data/startups.json", import.meta.url), "utf8"));
const rows = await readResearchFile(filePath);
validateResearchRows(rows, existing);
console.log(`Validated ${rows.length} founder research rows against the existing directory.`);
