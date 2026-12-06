import { describe, expect, it } from "vitest";
import {
  createSession,
  deleteSession,
  findSession,
  hashToken,
} from "./session";
import { getPool } from "@/db/client";

describe.skipIf(!process.env.TEST_DATABASE_URL)(
  "Postgres demo sessions",
  () => {
    it("persists a hashed token, isolates another token, expires, and deletes", async () => {
      process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
      const made = await createSession();
      try {
        expect(await findSession(made.token)).toMatchObject({ id: made.id });
        expect(await findSession("a".repeat(43))).toBeNull();
        const row = await getPool().query(
          "select token_hash from demo_sessions where id=$1",
          [made.id],
        );
        expect(row.rows[0].token_hash).toBe(hashToken(made.token));
        expect(row.rows[0].token_hash).not.toBe(made.token);
        await getPool().query(
          "update demo_sessions set expires_at=now()-interval '1 minute' where id=$1",
          [made.id],
        );
        expect(await findSession(made.token)).toBeNull();
      } finally {
        await getPool().query("delete from demo_sessions where id=$1", [
          made.id,
        ]);
      }
    });
    it("reset deletes the session and its private rows", async () => {
      process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
      const made = await createSession();
      const other = await createSession();
      await getPool().query(
        "insert into private_notes(session_id,content) values($1,$2)",
        [made.id, "private"],
      );
      await getPool().query(
        "insert into private_notes(session_id,content) values($1,$2)",
        [other.id, "other private"],
      );
      try {
        expect(await deleteSession(made.token)).toBe(true);
        expect(await findSession(made.token)).toBeNull();
        expect(await findSession(other.token)).toMatchObject({ id: other.id });
        const removed = await getPool().query(
          "select 1 from private_notes where session_id=$1",
          [made.id],
        );
        const retained = await getPool().query(
          "select content from private_notes where session_id=$1",
          [other.id],
        );
        expect(removed.rowCount).toBe(0);
        expect(retained.rows).toEqual([{ content: "other private" }]);
      } finally {
        await getPool().query("delete from demo_sessions where id=$1", [
          other.id,
        ]);
      }
    });
  },
);
