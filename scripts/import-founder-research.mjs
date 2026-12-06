import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { config } from "dotenv";
import { readResearchFile, validateResearchRows } from "./founder-research.mjs";

config({ path: ".env.local", quiet: true });
const fileArg = process.argv.find((arg) => arg.startsWith("--file="))?.slice("--file=".length) ?? process.argv[2];
const apply = process.argv.includes("--apply");
if (!fileArg) throw new Error("Usage: npm run research:import -- --file=data/research/batch.json [--apply]");
if (!process.env.DATABASE_DIRECT_URL) throw new Error("DATABASE_DIRECT_URL is required");
const filePath = fileURLToPath(new URL(`../${fileArg.replaceAll("\\", "/")}`, import.meta.url));
const existing = JSON.parse(await readFile(new URL("../data/startups.json", import.meta.url), "utf8"));
const rows = validateResearchRows(await readResearchFile(filePath), existing);

if (!apply) {
  console.log(`Dry run: ${rows.length} founder research updates validated. Use --apply to write to Neon.`);
  for (const row of rows) console.log(`${row.slug}: ${row.founderName}`);
  process.exit(0);
}

const pool = new Pool({ connectionString: process.env.DATABASE_DIRECT_URL, max: 1 });
const client = await pool.connect();
try {
  await client.query("begin");
  const changes = [];
  for (const row of rows) {
    const found = await client.query(
      `select f.id, f.name, f.role, f.background, f.source_url, f.checked_at, f.email, f.email_source_url, f.email_status
       from founders f join companies c on c.id=f.company_id where c.slug=$1 and f.name=$2`,
      [row.slug, row.founderName],
    );
    if (found.rowCount !== 1) throw new Error(`Expected one database founder for ${row.slug}; found ${found.rowCount}`);
    const current = found.rows[0];
    changes.push({ slug: row.slug, founderName: row.founderName, from: current, to: row });
    if (apply) {
      await client.query(
        `update founders set role=coalesce($1, role), background=coalesce($2, background),
         source_url=coalesce($3, source_url), checked_at=$4,
         email=coalesce($5, email), email_source_url=coalesce($6, email_source_url),
         email_status=case when $5 is null then email_status else $7 end where id=$8`,
        [row.founderRole, row.founderBackground, row.founderSource, row.checkedAt, row.email, row.emailSource, row.emailStatus, current.id],
      );
    }
  }
  await client.query("commit");
  console.log(`Applied: ${changes.length} founder research updates.`);
  for (const change of changes) console.log(`${change.slug}: ${change.founderName}`);
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  client.release();
  await pool.end();
}
