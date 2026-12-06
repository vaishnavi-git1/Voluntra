import Link from "next/link";
import { db } from "@/lib/db";
import { OppCard } from "@/components/OppCard";
import { LocationFields } from "@/components/LocationFields";
import { isCanonicalSkill, ORGANIZATION_TYPES, SKILL_GROUPS } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Explore({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const { q, category, skill, orgType, state, city, mode, duration, sort, posted } = searchParams;
  const [opps, cats, catalogSkills] = await Promise.all([
    db.opportunity.findMany({
      where: {
        status: "PUBLISHED",
        ...(q && { OR: [
          { title: { contains: q, mode: "insensitive" } },
          { organization: { name: { contains: q, mode: "insensitive" } } },
          { organization: { type: { contains: q, mode: "insensitive" } } },
          { skill: { name: { contains: q, mode: "insensitive" } } },
          { description: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
        ] }),
        ...(category && { category: { slug: category } }),
        ...(skill && { skillId: skill }),
        ...(orgType && { organization: { type: orgType } }),
        ...(state && { state: { equals: state, mode: "insensitive" } }),
        ...(city && { city: { contains: city, mode: "insensitive" } }),
        ...(mode && { mode }),
        ...(duration && { duration }),
      },
      orderBy: sort === "title" ? { title: "asc" } : { createdAt: "desc" },
      include: { category: true, skill: true, organization: true, _count: { select: { applications: true } } },
      take: 24,
    }),
    db.category.findMany({ where: { name: { in: SKILL_GROUPS.map(([name]) => name) } }, orderBy: { name: "asc" } }),
    db.skill.findMany({ where: { OR: [{ name: { in: SKILL_GROUPS.flatMap(([, skillNames]) => [...skillNames]) } }, { slug: { startsWith: "custom-" } }], category: { name: { in: SKILL_GROUPS.map(([name]) => name) } } }, include: { category: { select: { name: true } } }, orderBy: { name: "asc" } }),
  ]);
  const skills = catalogSkills.filter((skill) => isCanonicalSkill(skill.category.name, skill.name) || skill.slug.startsWith("custom-"));
  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Find your place to serve</p><h1>Explore opportunities</h1></div><span className="results-count">{opps.length} result{opps.length === 1 ? "" : "s"}</span></div>
      {posted === "success" && <p role="status" className="mt-5 rounded-xl bg-sage p-4">Volunteer requirement posted successfully. It is now visible to volunteers.</p>}
      <form className="filter-panel">
        <input name="q" defaultValue={q} placeholder="Search title, organization or skill" className="input search-input" />
        <select name="category" defaultValue={category ?? ""} className="input"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
        <select name="skill" defaultValue={skill ?? ""} className="input"><option value="">All skills</option>{skills.map((s) => <option key={s.id} value={s.id}>{s.category.name} — {s.name}</option>)}</select>
        <select name="orgType" defaultValue={orgType ?? ""} className="input"><option value="">All organization types</option>{ORGANIZATION_TYPES.map((x) => <option key={x}>{x}</option>)}</select>
        <LocationFields state={state} city={city} stateLabel="All states" cityLabel="City" />
        <select name="mode" defaultValue={mode ?? ""} className="input"><option value="">Any mode</option><option>Offline</option><option>Online</option><option>Hybrid</option></select>
        <select name="duration" defaultValue={duration ?? ""} className="input"><option value="">Any duration</option><option>One day</option><option>One week</option><option>One month</option><option>Ongoing</option><option>Flexible</option></select>
        <select name="sort" defaultValue={sort ?? "newest"} className="input"><option value="newest">Newest</option><option value="title">Title A-Z</option></select>
        <button className="btn btn-primary">Apply filters</button><Link href="/explore" className="btn border border-line text-center">Clear filters</Link>
      </form>
      {opps.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{opps.map((o) => <OppCard key={o.id} o={o} />)}</div> :
        <div className="empty-state mt-8"><h2>No opportunities match</h2><p>Try removing one or more filters.</p><Link href="/explore" className="btn btn-primary mt-4">Browse all opportunities</Link></div>}
    </main>
  );
}
