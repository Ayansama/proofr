import { Pool } from "pg";
import { describe, expect, it } from "vitest";

describe("seeded test directory", () => {
  it("has one founder per company, without repeat-seed duplicates", async () => {
    const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 1, connectionTimeoutMillis: 10000 });
    try {
      const result = await pool.query(`select count(distinct c.id)::int as companies, count(f.id)::int as founders,
        count(*) filter (where f.company_id is null)::int as missing
        from companies c left join founders f on f.company_id = c.id`);
      expect(result.rows[0]).toEqual({ companies: 50, founders: 50, missing: 0 });
      const email = await pool.query(`select email, email_source_url, email_status from founders where email is not null`);
      expect(email.rows.length).toBeGreaterThan(0);
      expect(email.rows.every((row) => row.email_source_url?.startsWith("https://") && row.email_status === "public_unverified")).toBe(true);
      const whatfix = await pool.query(`select f.name from founders f join companies c on c.id=f.company_id where c.slug='whatfix'`);
      expect(whatfix.rows.map((row) => row.name)).toEqual(["Vara Kumar"]);
      const background = await pool.query(`select count(*)::int as total from founders where background is not null`);
      expect(background.rows[0].total).toBe(16);
    } finally { await pool.end(); }
  }, 30000);
});
