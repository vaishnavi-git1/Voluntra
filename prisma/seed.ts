// DEMO DATA ONLY - not real impact. Demo password for all accounts: Password123!
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedSkillCatalog } from "./catalog";
const db = new PrismaClient();
async function main() {
  await seedSkillCatalog(db);
  const passwordHash = await bcrypt.hash("Password123!", 10);
  await db.user.upsert({ where: { email: "admin@voluntra.test" }, update: {}, create: { name: "Demo Admin", email: "admin@voluntra.test", passwordHash, role: "ADMIN" } });
  await db.user.upsert({ where: { email: "volunteer@voluntra.test" }, update: {}, create: { name: "Demo Volunteer", email: "volunteer@voluntra.test", passwordHash, role: "VOLUNTEER" } });
  const cats = ["Teaching","Digital Literacy","Career Guidance","STEM","Creative Workshops","Language Learning"];
  for (const name of cats) await db.category.upsert({ where: { slug: name.toLowerCase().replace(/ /g, "-") }, update: {}, create: { name, slug: name.toLowerCase().replace(/ /g, "-") } });
  const orgUser = await db.user.upsert({ where: { email: "org@voluntra.test" }, update: {}, create: { name: "Demo Org Contact", email: "org@voluntra.test", passwordHash, role: "ORG",
    org: { create: { name: "Demo Hope Trust (example)", type: "NGO", city: "Hyderabad", description: "Example organization for local demo.", verificationStatus: "APPROVED" } } }, include: { org: true } });
  const org = orgUser.org!;
  if ((await db.opportunity.count({ where: { organizationId: org.id } })) === 0) {
    const all = await db.category.findMany();
    const c = (s: string) => all.find((x) => x.slug === s)!.id;
    const day = 86400000;
    const mk = (title: string, slug: string, d: number, cap: number) => ({ organizationId: org.id, categoryId: c(slug), title: "[DEMO] " + title, description: "Example opportunity created by the seed script.", state: "Telangana", city: "Hyderabad", location: "Hyderabad, Telangana", mode: "Hybrid", duration: "One month", schedule: "Flexible", requirements: "Enthusiasm and a willingness to support learners.", isDemo: true, startAt: new Date(Date.now() + d * day), endAt: new Date(Date.now() + d * day + 7200000), capacity: cap, status: "PUBLISHED" as const });
    await db.opportunity.createMany({ data: [mk("Basic computer skills for students", "digital-literacy", 7, 3), mk("Science experiments workshop", "stem", 10, 2), mk("Spoken English practice", "language-learning", 14, 4)] });
  }
  const demos = [
    { email: "government.school@voluntra.test", name: "Zilla Parishad High School Hyderabad", type: "Government School", city: "Hyderabad", state: "Telangana", description: "[DEMO] Government school seeking support for academic tutoring and career guidance." },
    { email: "rural.center@voluntra.test", name: "Nallamala Rural Learning Center", type: "Rural Education Center", city: "Nalgonda", state: "Telangana", description: "[DEMO] Community center supporting rural learners with digital and language skills." },
    { email: "college@voluntra.test", name: "Nizam College Community Lab", type: "College", city: "Hyderabad", state: "Telangana", description: "[DEMO] College-led community program for coding, art, sports and mentorship." },
  ];
  for (const demo of demos) {
    const demoUser = await db.user.upsert({
      where: { email: demo.email },
      update: {},
      create: { name: "Demo Organization Contact", email: demo.email, passwordHash, role: "ORG", org: { create: { name: demo.name, type: demo.type, city: demo.city, state: demo.state, description: demo.description, verificationStatus: "APPROVED", contactEmail: demo.email } } },
      include: { org: true },
    });
    if (demoUser.org && await db.opportunity.count({ where: { organizationId: demoUser.org.id } }) === 0) {
      const all = await db.category.findMany();
      const category = all.find((x) => ["teaching","digital-literacy","creative-workshops","career-guidance"].includes(x.slug)) ?? all[0];
      await db.opportunity.create({ data: { organizationId: demoUser.org.id, categoryId: category.id, title: `[DEMO] ${demo.type === "Government School" ? "Math tutoring" : demo.type === "College" ? "Coding and career guidance" : "Community computer literacy"}`, description: demo.description + " Volunteers should bring patience, communication skills and a collaborative mindset.", state: demo.state, city: demo.city, location: demo.city, mode: "Hybrid", duration: "One month", schedule: "Weekends", requirements: "Relevant subject knowledge is welcome.", isDemo: true, startAt: new Date(Date.now() + 7 * 86400000), endAt: new Date(Date.now() + 37 * 86400000), capacity: 5, status: "PUBLISHED" } });
    }
  }
}
main().finally(() => db.$disconnect());
