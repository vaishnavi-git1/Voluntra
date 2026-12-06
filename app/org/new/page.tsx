import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { createOpportunity } from "@/app/actions";
import { OpportunityForm } from "@/components/OpportunityForm";
import { isCanonicalSkill, SKILL_GROUPS } from "@/lib/data";
import { redirect } from "next/navigation";

export default async function NewOpportunity({ searchParams }: { searchParams: { error?: string } }) {
  const user = await requireUser("ORG");
  if (!user.org) redirect("/dashboard");
  if (user.org.verificationStatus !== "APPROVED") redirect("/dashboard");
  const categories = await db.category.findMany({
    where: { name: { in: SKILL_GROUPS.map(([name]) => name) } },
    include: { skills: { where: { OR: [{ name: { in: SKILL_GROUPS.flatMap(([, skills]) => [...skills]) } }, { slug: { startsWith: "custom-" } }] }, orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
  const cleanCategories = categories.map((category) => ({
    ...category,
    skills: category.skills.filter((skill) => isCanonicalSkill(category.name, skill.name) || skill.slug.startsWith("custom-")),
  }));
  const organization = { ...user.org, contactName: user.org.contactName || user.name, contactEmail: user.org.contactEmail || user.email };
  return <OpportunityForm action={createOpportunity} categories={cleanCategories} organization={organization} submitLabel="Post Volunteer Requirement" error={searchParams.error} />;
}
