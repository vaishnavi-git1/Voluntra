import Link from "next/link";
import { notFound } from "next/navigation";
import { OppCard } from "@/components/OppCard";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OrganizationPublicProfile({ params }: { params: { id: string } }) {
  const [organization, user] = await Promise.all([
    db.organization.findFirst({
      where: { id: params.id, verificationStatus: "APPROVED" },
      include: {
        opportunities: {
          where: { status: { in: ["PUBLISHED", "COMPLETED"] } },
          include: { category: true, skill: true, organization: true, _count: { select: { applications: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    getUser(),
  ]);
  if (!organization) notFound();

  const active = organization.opportunities.filter((opportunity) => opportunity.status === "PUBLISHED");
  const completed = organization.opportunities.filter((opportunity) => opportunity.status === "COMPLETED");
  const isOwner = user?.role === "ORG" && user.org?.id === organization.id;

  return (
    <main className="page-shell">
      <section className="card overflow-hidden">
        <div className="bg-lav px-6 py-10 md:px-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="avatar h-20 w-20 text-3xl">
                {organization.logoUrl ? <img src={organization.logoUrl} alt={`${organization.name} logo`} /> : organization.name.charAt(0)}
              </div>
              <div>
                <p className="eyebrow">Organization profile</p>
                <h1 className="mt-2 font-serif text-4xl md:text-5xl">{organization.name}</h1>
                <p className="mt-2 text-sm text-ink/65">{organization.type} · {organization.city}{organization.state ? `, ${organization.state}` : ""}</p>
              </div>
            </div>
            {isOwner && <Link href="/organization/profile" className="btn border border-line bg-white">Edit profile</Link>}
          </div>
        </div>
        <div className="grid gap-8 p-6 md:grid-cols-[1fr_300px] md:p-10">
          <section>
            <h2 className="font-serif text-3xl">About the organization</h2>
            <p className="mt-3 whitespace-pre-line text-ink/75">{organization.description}</p>
            {organization.mission && <><h3 className="mt-7 font-serif text-2xl">Mission and objectives</h3><p className="mt-3 whitespace-pre-line text-ink/75">{organization.mission}</p></>}
          </section>
          <aside className="rounded-2xl bg-cloud p-5">
            <h2 className="font-serif text-2xl">Contact and location</h2>
            <p className="mt-4 text-sm">{organization.address}</p>
            <p className="mt-2 text-sm">{organization.city}{organization.state ? `, ${organization.state}` : ""}{organization.postalCode ? ` ${organization.postalCode}` : ""}</p>
            {organization.website && <p className="mt-3 text-sm"><a className="underline" href={organization.website} target="_blank" rel="noreferrer">Organization website</a></p>}
            {organization.contactEmail && <p className="mt-3 text-sm"><a className="underline" href={`mailto:${organization.contactEmail}`}>Contact by email</a></p>}
            {organization.contactPhone && <p className="mt-2 text-sm"><a className="underline" href={`tel:${organization.contactPhone}`}>{organization.contactPhone}</a></p>}
          </aside>
        </div>
      </section>

      <section className="mt-12">
        <div className="section-heading"><h2>Active opportunities</h2><span className="results-count">{active.length}</span></div>
        {active.length ? <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{active.map((opportunity) => <OppCard key={opportunity.id} o={opportunity} />)}</div> : <div className="empty-state mt-5"><p>No active opportunities right now.</p></div>}
      </section>

      <section className="mt-12">
        <div className="section-heading"><h2>Completed opportunities</h2><span className="results-count">{completed.length}</span></div>
        {completed.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{completed.map((opportunity) => (
          <article key={opportunity.id} className="opportunity-card">
            <span className="badge badge-sage">Completed</span>
            <h3 className="mt-3 font-serif text-2xl">{opportunity.title}</h3>
            <p className="mt-2 text-sm text-ink/65">{opportunity.city}{opportunity.state ? `, ${opportunity.state}` : ""} · {opportunity.duration}</p>
            <p className="mt-3 line-clamp-3 text-sm">{opportunity.description}</p>
          </article>
        ))}</div> : <p className="mt-5 text-sm text-ink/60">Completed opportunities will appear here.</p>}
      </section>
    </main>
  );
}
