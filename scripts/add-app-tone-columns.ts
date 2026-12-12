/**
 * Adds apps_catalog.tone (colour read from the icon, or "none") and
 * apps_catalog.tone_override (colour picked in the admin). Additive.
 *
 *   npx tsx --env-file=.env scripts/add-app-tone-columns.ts
 */
import pg from "pg";

async function main() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query(
      "ALTER TABLE apps_catalog ADD COLUMN IF NOT EXISTS tone varchar(7)",
    );
    await client.query(
      "ALTER TABLE apps_catalog ADD COLUMN IF NOT EXISTS tone_override varchar(7)",
    );
    const { rows } = await client.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'apps_catalog' AND column_name IN ('tone', 'tone_override') ORDER BY 1",
    );
    console.log("columns:", rows.map((r) => r.column_name).join(", "));
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
