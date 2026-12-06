import { Prisma, PrismaClient } from "@prisma/client";
import { SKILL_GROUPS } from "../lib/data";

const db = new PrismaClient();
const apply = process.argv.includes("--apply");
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function consolidate() {
  const operation = async (tx: Prisma.TransactionClient) => {
    let mergedRows = 0;
    let volunteerLinksMoved = 0;
    let organizationLinksMoved = 0;
    let opportunitiesRepointed = 0;
    const planned: string[] = [];

    for (const [categoryName, skillNames] of SKILL_GROUPS) {
      const category = await tx.category.findUnique({ where: { slug: slugify(categoryName) } });
      if (!category) throw new Error(`Missing canonical skill category: ${categoryName}`);

      for (const skillName of skillNames) {
        const target = await tx.skill.findFirst({
          where: { categoryId: category.id, name: { equals: skillName, mode: "insensitive" } },
        });
        if (!target) throw new Error(`Missing canonical skill: ${categoryName} / ${skillName}`);

        const duplicates = await tx.skill.findMany({
          where: { id: { not: target.id }, name: { equals: skillName, mode: "insensitive" } },
          select: { id: true, category: { select: { name: true } } },
        });

        for (const duplicate of duplicates) {
          planned.push(`${skillName} (${duplicate.category.name} -> ${categoryName})`);
          if (!apply) continue;

          const volunteerLinks = await tx.volunteerSkill.findMany({
            where: { skillId: duplicate.id },
            select: { volunteerId: true },
          });
          const volunteerResult = await tx.volunteerSkill.createMany({
            data: volunteerLinks.map(({ volunteerId }) => ({ volunteerId, skillId: target.id })),
            skipDuplicates: true,
          });
          volunteerLinksMoved += volunteerResult.count;
          await tx.volunteerSkill.deleteMany({ where: { skillId: duplicate.id } });

          const organizationLinks = await tx.organizationSkill.findMany({
            where: { skillId: duplicate.id },
            select: { organizationId: true },
          });
          const organizationResult = await tx.organizationSkill.createMany({
            data: organizationLinks.map(({ organizationId }) => ({ organizationId, skillId: target.id })),
            skipDuplicates: true,
          });
          organizationLinksMoved += organizationResult.count;
          await tx.organizationSkill.deleteMany({ where: { skillId: duplicate.id } });

          const opportunityResult = await tx.opportunity.updateMany({
            where: { skillId: duplicate.id },
            data: { skillId: target.id },
          });
          opportunitiesRepointed += opportunityResult.count;
          await tx.skill.delete({ where: { id: duplicate.id } });
          mergedRows += 1;
        }
      }
    }

    if (!apply) {
      console.log(planned.length ? `Dry run: ${planned.length} duplicate skill rows would be merged:` : "Dry run: no duplicate canonical skill rows found.");
      for (const row of planned) console.log(`- ${row}`);
      console.log("No database changes were made. Pass --apply to perform this merge.");
    } else {
      console.log(`Merged ${mergedRows} duplicate skill rows.`);
      console.log(`Volunteer skill links moved: ${volunteerLinksMoved}.`);
      console.log(`Organization skill links moved: ${organizationLinksMoved}.`);
      console.log(`Opportunity skill links repointed: ${opportunitiesRepointed}.`);
    }
  };

  if (apply) await db.$transaction(operation, { maxWait: 10_000, timeout: 60_000 });
  else await operation(db);
}

consolidate().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => db.$disconnect());
