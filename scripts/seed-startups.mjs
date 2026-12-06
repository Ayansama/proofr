import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import { config } from "dotenv";
import { validateStartups } from "./startup-data.mjs";

config({ path: ".env.local", quiet: true });
if (!process.env.DATABASE_DIRECT_URL) throw new Error("DATABASE_DIRECT_URL is required");
const rows = validateStartups(JSON.parse(await readFile(new URL("../data/startups.json", import.meta.url), "utf8")));
const pool = new Pool({ connectionString: process.env.DATABASE_DIRECT_URL, max: 1 });
const client = await pool.connect();
try {
  await client.query("begin");
  for (const row of rows) {
    const company = await client.query(
      `insert into companies (slug,name,website,sector,city,description,reason,source_url,checked_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (slug) do update set name=excluded.name,website=excluded.website,sector=excluded.sector,
       city=excluded.city,description=excluded.description,reason=excluded.reason,source_url=excluded.source_url,
       checked_at=excluded.checked_at returning id`,
      [row.slug,row.name,row.website,row.sector,row.city,row.description,row.reason,row.companySource,row.checkedAt],
    );
    await client.query(
      `insert into founders (company_id,name,role,background,source_url,checked_at,email,email_source_url,email_status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (company_id,name) do update set role=excluded.role,background=excluded.background,source_url=excluded.source_url,
       checked_at=excluded.checked_at,email=excluded.email,email_source_url=excluded.email_source_url,
       email_status=excluded.email_status`,
      [company.rows[0].id,row.founderName,row.founderRole,row.founderBackground,row.founderSource,row.checkedAt,row.email,row.emailSource,row.emailStatus],
    );
    if (row.slug === "whatfix") {
      await client.query("delete from founders where company_id=$1 and name='Khadim Batti'", [company.rows[0].id]);
    }
  }
  await client.query("commit");
  console.log(`Upserted ${rows.length} sourced startups.`);
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  client.release();
  await pool.end();
}
