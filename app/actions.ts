"use server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { createSession, requireUser } from "@/lib/auth";
import { INDIAN_STATES, ORGANIZATION_TYPES, OTHER_SKILL_OPTION, SKILL_GROUPS } from "@/lib/data";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

type SkillStore = Pick<Prisma.TransactionClient, "category" | "skill">;

async function resolveOpportunitySkill(client: SkillStore, categoryId: string, selectedId: string, customName: string, errorPath: string) {
  if (selectedId === "OTHER") {
    const parsedName = z.string().trim().min(2).max(80).safeParse(customName);
    if (!parsedName.success) redirect(`${errorPath}?error=Enter+a+valid+skill+name`);
    const category = await client.category.findUnique({ where: { id: categoryId } });
    if (!category) redirect(`${errorPath}?error=Choose+a+valid+skill+category`);
    const existing = await client.skill.findFirst({
      where: { categoryId, name: { equals: parsedName.data, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) return existing.id;
    const slug = parsedName.data.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "custom";
    const created = await client.skill.create({
      data: { name: parsedName.data, slug: `custom-${category.slug}-${slug}-${randomUUID()}`, categoryId },
      select: { id: true },
    });
    return created.id;
  }
  if (!selectedId) return null;
  const skill = await client.skill.findFirst({ where: { id: selectedId, categoryId }, select: { id: true } });
  if (!skill) redirect(`${errorPath}?error=Choose+a+skill+from+the+selected+category`);
  return skill.id;
}

export async function register(f: FormData) {
  if (s(f, "role") === "ORG") redirect("/register/organization");
  if (s(f, "role") === "ADMIN") redirect("/register?error=Admin+accounts+must+be+created+by+the+platform");
  const base = z.object({ name: z.string().min(2).max(80), email: z.string().email(), password: z.string().min(8).max(100) });
  const p = base.safeParse({ name: s(f, "name"), email: s(f, "email").toLowerCase(), password: s(f, "password") });
  if (!p.success) redirect("/register?error=Check+your+details+(password+min+8+chars)");
  if (await db.user.findUnique({ where: { email: p.data.email } })) redirect("/register?error=Email+already+registered");
  const passwordHash = await bcrypt.hash(p.data.password, 10);
  const u = await db.user.create({ data: { name: p.data.name, email: p.data.email, passwordHash, role: "VOLUNTEER", volunteerProfile: { create: { phone: s(f, "phone"), state: s(f, "state"), city: s(f, "city"), education: s(f, "education"), institution: s(f, "institution"), biography: s(f, "biography"), preferredMode: s(f, "preferredMode") || "Hybrid", preferredLocation: s(f, "preferredLocation"), previousExperience: s(f, "previousExperience"), availability: f.getAll("availability").map(String), areasOfInterest: f.getAll("areasOfInterest").map(String), languages: f.getAll("languages").map(String) } } } });
  await createSession(u.id);
  redirect("/dashboard");
}

export async function registerOrganization(f: FormData) {
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(100),
    confirmPassword: z.string(),
    orgName: z.string().trim().min(2).max(120),
    orgType: z.enum(ORGANIZATION_TYPES),
    logoUrl: z.union([z.literal(""), z.string().url()]),
    description: z.string().trim().min(10).max(5000),
    mission: z.string().trim().min(10).max(3000),
    website: z.union([z.literal(""), z.string().url()]),
    contactName: z.string().trim().min(2).max(80),
    contactPhone: z.string().trim().min(7).max(30),
    contactEmail: z.string().trim().email().transform((value) => value.toLowerCase()),
    state: z.enum(INDIAN_STATES),
    city: z.string().trim().min(2).max(100),
    address: z.string().trim().min(5).max(300),
    postalCode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code"),
  }).refine((value) => value.password === value.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] })
    .safeParse({
      name: s(f, "name"), email: s(f, "email"), password: s(f, "password"), confirmPassword: s(f, "confirmPassword"),
      orgName: s(f, "orgName"), orgType: s(f, "orgType"), logoUrl: s(f, "logoUrl"), description: s(f, "description"),
      mission: s(f, "mission"), website: s(f, "website"), contactName: s(f, "contactName"), contactPhone: s(f, "contactPhone"),
      contactEmail: s(f, "contactEmail"), state: s(f, "state"), city: s(f, "city"), address: s(f, "address"), postalCode: s(f, "postalCode"),
    });
  if (!parsed.success) redirect(`/register/organization?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Check your details")}`);
  const values = parsed.data;
  const passwordHash = await bcrypt.hash(values.password, 10);
  try {
    const user = await db.user.create({
      data: {
        name: values.name,
        email: values.email,
        passwordHash,
        role: "ORG",
        org: {
          create: {
            name: values.orgName, type: values.orgType, logoUrl: values.logoUrl, description: values.description,
            mission: values.mission, website: values.website, contactName: values.contactName, contactPhone: values.contactPhone,
            contactEmail: values.contactEmail, state: values.state, city: values.city, address: values.address,
            postalCode: values.postalCode,
          },
        },
      },
    });
    await createSession(user.id);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect("/register/organization?error=That+email+is+already+registered");
    }
    throw error;
  }
  redirect("/dashboard?organization=created");
}
export async function login(f: FormData) {
  const u = await db.user.findUnique({ where: { email: s(f, "email").toLowerCase() } });
  if (!u || u.status !== "ACTIVE" || !(await bcrypt.compare(s(f, "password"), u.passwordHash))) redirect("/login?error=Invalid+email+or+password");
  await createSession(u.id);
  const next = s(f, "next");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}
export async function logout() { cookies().delete("session"); redirect("/"); }

export async function updateVolunteerProfile(f: FormData) {
  const u = await requireUser("VOLUNTEER");
  await db.user.update({ where: { id: u.id }, data: { name: s(f, "name") } });
  await db.volunteerProfile.upsert({
    where: { userId: u.id },
    create: { userId: u.id, phone: s(f, "phone"), state: s(f, "state"), city: s(f, "city"), education: s(f, "education"), institution: s(f, "institution"), biography: s(f, "biography"), preferredMode: s(f, "preferredMode"), preferredLocation: s(f, "preferredLocation"), previousExperience: s(f, "previousExperience"), availability: f.getAll("availability").map(String), areasOfInterest: f.getAll("areasOfInterest").map(String), languages: f.getAll("languages").map(String) },
    update: { phone: s(f, "phone"), state: s(f, "state"), city: s(f, "city"), education: s(f, "education"), institution: s(f, "institution"), biography: s(f, "biography"), preferredMode: s(f, "preferredMode"), preferredLocation: s(f, "preferredLocation"), previousExperience: s(f, "previousExperience"), availability: f.getAll("availability").map(String), areasOfInterest: f.getAll("areasOfInterest").map(String), languages: f.getAll("languages").map(String) },
  });
  const submittedSkills = f.getAll("skills").map(String);
  const wantsOther = submittedSkills.includes(OTHER_SKILL_OPTION);
  const otherSkill = s(f, "otherSkill").slice(0, 80);
  if (wantsOther && otherSkill.length < 2) redirect("/profile?error=Enter+the+other+skill");
  const canonicalSkills = new Set<string>(SKILL_GROUPS.flatMap(([, skills]) => [...skills]));
  const canonicalOtherSkill = [...canonicalSkills].find((skill) => skill.toLocaleLowerCase() === otherSkill.toLocaleLowerCase());
  const selectedNames = new Set(submittedSkills.filter((name) => canonicalSkills.has(name)));
  if (canonicalOtherSkill) selectedNames.add(canonicalOtherSkill);
  const filters: Prisma.SkillWhereInput[] = [];
  for (const [categoryName, categorySkills] of SKILL_GROUPS) {
    const names = categorySkills.filter((name) => selectedNames.has(name));
    if (names.length) filters.push({ name: { in: [...names] }, category: { name: categoryName } });
  }
  const profile = await db.volunteerProfile.findUniqueOrThrow({ where: { userId: u.id } });
  const selection = { id: true, name: true, category: { select: { name: true } } } as const;
  const skills = filters.length ? await db.skill.findMany({ where: { OR: filters }, select: selection }) : [];
  if (wantsOther && !canonicalOtherSkill) {
    const category = await db.category.findUnique({ where: { slug: "community-and-social-activities" } });
    if (!category) redirect("/profile?error=Skill+catalog+is+not+initialized");
    const existing = await db.skill.findFirst({ where: { categoryId: category.id, name: { equals: otherSkill, mode: "insensitive" } } });
    if (existing) skills.push({ id: existing.id, name: existing.name, category: { name: category.name } });
    else {
      const slugBase = otherSkill.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "custom";
      const customSkill = await db.skill.create({
        data: { name: otherSkill, slug: `custom-${slugBase}-${randomUUID()}`, categoryId: category.id },
      });
      skills.push({ id: customSkill.id, name: customSkill.name, category: { name: category.name } });
    }
  }
  await db.$transaction([
    db.volunteerSkill.deleteMany({ where: { volunteerId: profile.id } }),
    ...(skills.length ? [db.volunteerSkill.createMany({ data: skills.map((skill) => ({ volunteerId: profile.id, skillId: skill.id })), skipDuplicates: true })] : []),
  ]);
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  redirect("/profile");
}

export async function updateOrganizationProfile(f: FormData) {
  const u = await requireUser("ORG");
  if (!u.org) redirect("/dashboard");
  const parsed = z.object({
    name: z.string().trim().min(2).max(120),
    type: z.enum(ORGANIZATION_TYPES),
    contactName: z.string().trim().max(80),
    contactEmail: z.union([z.literal(""), z.string().email()]),
    contactPhone: z.string().trim().max(30),
    state: z.union([z.literal(""), z.enum(INDIAN_STATES)]),
    city: z.string().trim().min(2).max(100),
    address: z.string().trim().max(300),
    postalCode: z.union([z.literal(""), z.string().regex(/^\d{6}$/)]),
    description: z.string().trim().min(1).max(5000),
    mission: z.string().trim().max(3000),
    website: z.union([z.literal(""), z.string().url()]),
    logoUrl: z.union([z.literal(""), z.string().url()]),
    registrationNumber: z.string().max(100),
    volunteerRequirements: z.string().max(3000),
  }).safeParse({
    name: s(f, "name"), type: s(f, "type"), contactName: s(f, "contactName"), contactEmail: s(f, "contactEmail"),
    contactPhone: s(f, "contactPhone"), state: s(f, "state"), city: s(f, "city"), address: s(f, "address"),
    postalCode: s(f, "postalCode"), description: s(f, "description"), mission: s(f, "mission"), website: s(f, "website"),
    logoUrl: s(f, "logoUrl"), registrationNumber: s(f, "registrationNumber"), volunteerRequirements: s(f, "volunteerRequirements"),
  });
  if (!parsed.success) redirect("/organization/profile?error=Check+the+profile+fields");
  await db.organization.update({ where: { id: u.org.id }, data: {
    ...parsed.data,
    areasOfWork: f.getAll("areasOfWork").map(String),
  } });
  revalidatePath("/dashboard");
  revalidatePath("/organization/profile");
  revalidatePath("/organizations");
  revalidatePath(`/organizations/${u.org.id}`);
  redirect("/organization/profile");
}

export async function apply(oppId: string, f: FormData) {
  const u = await requireUser("VOLUNTEER");
  const parsed = z.string().max(2000).safeParse(s(f, "motivation"));
  if (!parsed.success) redirect(`/opportunities/${oppId}?error=Application+message+is+too+long`);
  const motivation = parsed.data;
  let result: "saved" | "duplicate" | "unavailable" = "unavailable";
  try {
    const opp = await db.opportunity.findUnique({ where: { id: oppId } });
    if (opp && opp.status === "PUBLISHED" && opp.startAt >= new Date()) {
      const existing = await db.application.findUnique({ where: { opportunityId_volunteerId: { opportunityId: oppId, volunteerId: u.id } } });
      if (existing) {
        result = "duplicate";
      } else {
        await db.application.create({ data: { opportunityId: oppId, volunteerId: u.id, motivation } });
        result = "saved";
      }
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect(`/opportunities/${oppId}?error=You+already+applied`);
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.error("Unable to persist volunteer application.", { code: error.code });
      redirect(`/opportunities/${oppId}?error=${encodeURIComponent("We couldn't save your application. Please try again.")}`);
    }
    if (error instanceof Error && ["PrismaClientInitializationError", "PrismaClientUnknownRequestError", "PrismaClientRustPanicError"].includes(error.name)) {
      console.error("Unable to persist volunteer application.", { type: error.name });
      redirect(`/opportunities/${oppId}?error=${encodeURIComponent("The application service is temporarily unavailable. Please try again shortly.")}`);
    }
    throw error;
  }
  if (result === "duplicate") redirect(`/opportunities/${oppId}?error=You+already+applied`);
  if (result === "unavailable") redirect(`/opportunities/${oppId}?error=Not+open+for+applications`);
  revalidatePath("/dashboard");
  revalidatePath(`/opportunities/${oppId}`);
  redirect("/dashboard?application=sent");
}
export async function withdraw(appId: string) {
  const u = await requireUser("VOLUNTEER");
  await db.application.updateMany({ where: { id: appId, volunteerId: u.id, status: { in: ["PENDING", "ACCEPTED"] } }, data: { status: "WITHDRAWN" } });
  revalidatePath("/dashboard");
}
export async function toggleSavedOpportunity(opportunityId: string) {
  const u = await requireUser("VOLUNTEER");
  const existing = await db.savedOpportunity.findUnique({ where: { userId_opportunityId: { userId: u.id, opportunityId } } });
  if (existing) await db.savedOpportunity.delete({ where: { userId_opportunityId: { userId: u.id, opportunityId } } });
  else await db.savedOpportunity.create({ data: { userId: u.id, opportunityId } });
  revalidatePath("/dashboard");
  revalidatePath(`/opportunities/${opportunityId}`);
}
export async function createOpportunity(f: FormData) {
  const u = await requireUser("ORG");
  if (!u.org || u.org.verificationStatus !== "APPROVED") redirect("/dashboard");
  const organizationId = u.org.id;
  const organization = z.object({
    name: z.string().trim().min(2).max(120),
    type: z.enum(ORGANIZATION_TYPES),
    contactName: z.string().trim().min(2).max(80),
    contactPhone: z.string().trim().min(7).max(30),
    contactEmail: z.string().trim().email().transform((value) => value.toLowerCase()),
  }).safeParse({
    name: s(f, "organizationName"),
    type: s(f, "organizationType"),
    contactName: s(f, "contactName"),
    contactPhone: s(f, "contactPhone"),
    contactEmail: s(f, "contactEmail"),
  });
  if (!organization.success) redirect("/org/new?error=Check+the+organization+and+contact+details");
  const opportunityValues = Object.fromEntries(["title","description","categoryId","state","city","location","mode","duration","schedule","requirements","capacity","startAt","endAt"].map((k) => [k, s(f, k)]));
  const selectedSkill = s(f, "skillId");
  if (selectedSkill && selectedSkill !== "OTHER") Object.assign(opportunityValues, { skillId: selectedSkill });
  const p = z.object({ title: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(5000), categoryId: z.string().min(1), skillId: z.string().optional(), state: z.enum(INDIAN_STATES), city: z.string().trim().min(2).max(100), location: z.string().trim().min(2).max(200), mode: z.enum(["Online", "Offline", "Hybrid"]), duration: z.string().trim().min(1).max(100), schedule: z.string().max(200).optional(), requirements: z.string().max(3000).optional(), capacity: z.coerce.number().int().min(1).max(500), startAt: z.coerce.date(), endAt: z.coerce.date() })
    .safeParse(opportunityValues);
  if (!p.success || p.data.endAt <= p.data.startAt) redirect("/org/new?error=Invalid+form+data");
  const category = await db.category.findFirst({ where: { id: p.data.categoryId, name: { in: SKILL_GROUPS.map(([name]) => name) } } });
  if (!category) redirect("/org/new?error=Choose+a+valid+skill+category");
  if (!selectedSkill) redirect("/org/new?error=Choose+a+skill+or+subject");
  const isDraft = f.get("draft") === "1";
  const opportunity = await db.$transaction(async (tx) => {
    const skillId = await resolveOpportunitySkill(tx, p.data.categoryId, selectedSkill, s(f, "otherSkill"), "/org/new");
    await tx.organization.update({ where: { id: organizationId }, data: organization.data });
    return tx.opportunity.create({ data: { ...p.data, skillId, organizationId, status: isDraft ? "DRAFT" : "PUBLISHED" } });
  });
  revalidatePath("/dashboard");
  revalidatePath("/organizations");
  revalidatePath("/explore");
  revalidatePath(`/opportunities/${opportunity.id}`);
  if (isDraft) redirect("/dashboard");
  redirect("/explore?posted=success");
}
export async function updateOpportunity(id: string, f: FormData) {
  const u = await requireUser("ORG");
  const existingOpportunity = await db.opportunity.findFirst({ where: { id, organizationId: u.org?.id }, select: { id: true } });
  if (!existingOpportunity) redirect("/dashboard?error=Opportunity+not+found");
  const opportunityValues = Object.fromEntries(["title", "description", "categoryId", "state", "city", "location", "mode", "duration", "schedule", "requirements", "capacity", "startAt", "endAt"].map((key) => [key, s(f, key)]));
  const selectedSkill = s(f, "skillId");
  if (selectedSkill && selectedSkill !== "OTHER") Object.assign(opportunityValues, { skillId: selectedSkill });
  const p = z.object({
    title: z.string().min(3).max(120), description: z.string().min(10), categoryId: z.string(),
    skillId: z.string().optional(), state: z.enum(INDIAN_STATES), city: z.string().min(2), location: z.string().optional(),
    mode: z.enum(["Online", "Offline", "Hybrid"]), duration: z.string().min(1).max(100),
    schedule: z.string().optional(), requirements: z.string().optional(),
    capacity: z.coerce.number().int().min(1).max(500), startAt: z.coerce.date(), endAt: z.coerce.date(),
  }).safeParse(opportunityValues);
  if (!p.success || p.data.endAt <= p.data.startAt) redirect(`/org/${id}/edit?error=Check+the+opportunity+details`);
  const skillId = await resolveOpportunitySkill(db, p.data.categoryId, selectedSkill, s(f, "otherSkill"), `/org/${id}/edit`);
  const updated = await db.opportunity.updateMany({ where: { id, organizationId: u.org!.id }, data: { ...p.data, skillId } });
  if (!updated.count) redirect("/dashboard?error=Opportunity+not+found");
  revalidatePath("/dashboard");
  revalidatePath("/organizations");
  revalidatePath(`/opportunities/${id}`);
  redirect("/dashboard");
}
export async function setOppStatus(id: string, status: "PUBLISHED" | "CLOSED" | "COMPLETED") {
  const u = await requireUser("ORG");
  if (!u.org) redirect("/dashboard");
  if (status === "PUBLISHED" && u.org?.verificationStatus !== "APPROVED") redirect("/dashboard");
  await db.opportunity.updateMany({ where: { id, organizationId: u.org.id }, data: { status } });
  revalidatePath("/dashboard");
  revalidatePath("/organizations");
  revalidatePath(`/opportunities/${id}`);
}
export async function decide(appId: string, status: "ACCEPTED" | "REJECTED") {
  const u = await requireUser("ORG");
  await db.$transaction(async (tx) => {
    const a = await tx.application.findUnique({ where: { id: appId }, include: { opportunity: true } });
    if (!a || a.opportunity.organizationId !== u.org?.id || a.status !== "PENDING") return;
    if (status === "ACCEPTED") {
      const taken = await tx.application.count({ where: { opportunityId: a.opportunityId, status: "ACCEPTED" } });
      if (taken >= a.opportunity.capacity) return;
    }
    await tx.application.update({ where: { id: appId }, data: { status } });
  }, { isolationLevel: "Serializable" });
  revalidatePath("/dashboard");
}
export async function reviewOrg(orgId: string, status: "APPROVED" | "REJECTED") {
  await requireUser("ADMIN");
  await db.organization.update({ where: { id: orgId }, data: { verificationStatus: status } });
  revalidatePath("/dashboard");
}
export async function setUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
  await requireUser("ADMIN");
  await db.user.update({ where: { id: userId }, data: { status } });
  revalidatePath("/dashboard");
}
