import type { PrismaClient } from "@prisma/client";
import { SKILL_GROUPS } from "../lib/data";

export async function seedSkillCatalog(db: PrismaClient) {
  for (const [categoryName, skillNames] of SKILL_GROUPS) {
    const categorySlug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await db.category.upsert({
      where: { slug: categorySlug },
      update: { name: categoryName },
      create: { name: categoryName, slug: categorySlug },
    });
    const category = await db.category.findUniqueOrThrow({ where: { slug: categorySlug } });
    for (const skillName of skillNames) {
      const skillSlug = `${categorySlug}-${skillName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
      await db.skill.upsert({
        where: { slug: skillSlug },
        update: { name: skillName, categoryId: category.id },
        create: { name: skillName, slug: skillSlug, categoryId: category.id },
      });
    }
  }
}
