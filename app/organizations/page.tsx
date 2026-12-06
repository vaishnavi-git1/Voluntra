import Link from "next/link";
import { db } from "@/lib/db";
import { LocationFields } from "@/components/LocationFields";
import { ORGANIZATION_TYPES } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Organizations({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const { q, type, state, city } = searchParams;
  const orgs = await db.organization.findMany({
    where: {
      verificationStatus: "APPROVED",
      ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
      ...(type && { type }),
      ...(state && { state: { equals: state, mode: "insensitive" } }),
      ...(city && { city: { contains: city, mode: "insensitive" } }),
    },
    include: { opportunities: { where: { status: "PUBLISHED" }, select: { id: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Community partners</p><h1>Explore organizations</h1></div><span className="results-count">{orgs.length} organizations</span></div>
      <form className="filter-panel"><input name="q" defaultValue={q} placeholder="Search organizations" className="input search-input" /><select name="type" defaultValue={type ?? ""} className="input"><option value="">All types</option>{ORGANIZATION_TYPES.map((x) => <option key={x}>{x}</option>)}</select><LocationFields state={state} city={city} stateLabel="All states" /><button className="btn btn-primary">Filter</button><Link href="/organizations" className="btn border border-line text-center">Clear filters</Link></form>
      {orgs.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{orgs.map((org) => <article key={org.id} className="opportunity-card"><div className="avatar">{org.logoUrl ? <img src={org.logoUrl} alt="" /> : org.name.charAt(0)}</div><span className="badge badge-lav mt-4">{org.type}</span><h2 className="mt-3 font-serif text-2xl">{org.name}</h2><p className="mt-2 text-sm text-ink/65">{org.city}{org.state ? `, ${org.state}` : ""}</p><p className="mt-3 line-clamp-3 text-sm">{org.description}</p><p className="mt-4 text-xs font-semibold">{org.opportunities.length} active opportunities</p><Link href={`/organizations/${org.id}`} className="btn btn-primary mt-5">View Organization</Link></article>)}</div> : <div className="empty-state mt-8"><h2>No organizations match</h2><p>Try changing your filters.</p></div>}
    </main>
  );
}
