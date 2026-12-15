import { ensureDb } from "./db";
import { INITIAL_PROJECTS } from "./seed-data";

async function main() {
  const db = await ensureDb();
  const now = new Date().toISOString();

  for (const item of INITIAL_PROJECTS) {
    await db.execute({
      sql: `
        INSERT OR IGNORE INTO projects (
          id, slug, title, subtitle, category, tier, status, location,
          area_m2, bedrooms, suites, bathrooms, parking, floors,
          has_pool, has_double_height, financing_eligible, image_url,
          is_illustrative, model_3d, description, highlights_json,
          featured, display_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        item.id,
        item.slug,
        item.title,
        item.subtitle,
        item.category,
        item.tier,
        item.status,
        item.location,
        item.area_m2,
        item.bedrooms,
        item.suites,
        item.bathrooms,
        item.parking,
        item.floors,
        item.has_pool ? 1 : 0,
        item.has_double_height ? 1 : 0,
        item.financing_eligible ? 1 : 0,
        item.image_url,
        item.is_illustrative ? 1 : 0,
        item.model_3d,
        item.description,
        JSON.stringify(item.highlights),
        item.featured ? 1 : 0,
        item.display_order,
        now,
        now,
      ],
    });
  }

  console.log("Seed concluído com sucesso.");
}

main().catch((err) => {
  console.error("Erro ao rodar seed:", err);
  process.exit(1);
});
