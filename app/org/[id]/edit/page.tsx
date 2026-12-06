import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateOpportunity } from "@/app/actions";
import { OpportunityForm } from "@/components/OpportunityForm";
import { isCanonicalSkill, SKILL_GROUPS } from "@/lib/data";

export default async function EditOpportunity({ params, searchParams }: { params: { id: string }; searchParams: { error?: string } }) {
  const user = await requireUser("ORG");
  const opportunity = await db.opportunity.findFirst({
    where: { id: params.id, organizationId: user.org?.id },
  });
  if (!opportunity || !user.org) notFound();
  const categories = await db.category.findMany({
    where: { OR: [{ name: { in: SKILL_GROUPS.map(([name]) => name) } }, { id: opportunity.categoryId }] },
    include: { skills: { where: { OR: [{ name: { in: SKILL_GROUPS.flatMap(([, skills]) => [...skills]) } }, { slug: { startsWith: "custom-" } }, { id: opportunity.skillId ?? "" }] }, orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
  const cleanCategories = categories.map((category) => ({
    ...category,
    skills: category.skills.filter((skill) => isCanonicalSkill(category.name, skill.name) || skill.slug.startsWith("custom-") || skill.id === opportunity.skillId),
  }));
  return <OpportunityForm action={updateOpportunity.bind(null, opportunity.id)} categories={cleanCategories} organization={user.org} opportunity={opportunity} submitLabel="Save changes" error={searchParams.error} />;
}
