import Link from "next/link";
import { db } from "@/lib/db";
import { OppCard } from "@/components/OppCard";
import { SKILL_GROUPS } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function Home() {
  const [opps, orgs, vols, accepted] = await Promise.all([
    db.opportunity.findMany({ where: { status: "PUBLISHED", startAt: { gte: new Date() } }, orderBy: { startAt: "asc" }, take: 3, include: { category: true, organization: true, _count: { select: { applications: true } } } }),
    db.organization.count({ where: { verificationStatus: "APPROVED" } }),
    db.user.count({ where: { role: "VOLUNTEER" } }),
    db.application.count({ where: { status: "ACCEPTED" } }),
  ]);
  return (<main>
    <section className="bg-forest px-6 py-24 text-white md:px-12">
      <p className="text-lime">Your Skills. Someone&apos;s Opportunity.</p>
      <h1 className="mt-4 max-w-3xl font-serif text-5xl md:text-7xl">Your knowledge can change someone&apos;s world.</h1>
      <p className="mt-6 max-w-xl text-white/80">Discover meaningful opportunities to share your skills, support communities, and make learning more accessible.</p>
      <div className="mt-8 flex gap-3"><Link href="/explore" className="btn bg-lime text-forest">Explore Opportunities</Link><Link href="/register" className="btn border border-white/40">Become a Volunteer</Link></div>
    </section>
    <section className="bg-peach px-6 py-20 md:px-12"><h2 className="max-w-2xl font-serif text-4xl md:text-6xl">A little knowledge can go a long way.</h2>
      <p className="mt-6 max-w-xl">Voluntra connects people who want to share what they know with schools, NGOs and community organizations that need educational support.</p></section>
    <section className="bg-lav px-6 py-20 md:px-12"><h2 className="font-serif text-4xl">Find your kind of impact.</h2>
      <div className="mt-4 flex flex-wrap gap-2">{SKILL_GROUPS.map(([name]) => {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        return <Link key={name} href={`/explore?category=${slug}`} className="rounded-full bg-white px-4 py-2 text-sm">{name}</Link>;
      })}</div>
      {opps.length ? <div className="mt-8 grid gap-6 md:grid-cols-3">{opps.map((o) => <OppCard key={o.id} o={o} />)}</div> : <p className="mt-8">No opportunities published yet.</p>}
      <Link href="/explore" className="btn mt-8 bg-plum text-white">Explore all</Link></section>
    <section className="bg-sage px-6 py-20 md:px-12"><h2 className="font-serif text-4xl">Three steps. Endless possibilities.</h2>
      <ol className="mt-8 grid gap-6 md:grid-cols-3 font-serif text-2xl"><li>1. Discover opportunities.</li><li>2. Apply and connect.</li><li>3. Volunteer and create impact.</li></ol></section>
    <section className="grid gap-6 bg-lav px-6 py-16 md:grid-cols-[1fr_auto] md:items-center md:px-12">
      <div><h2 className="font-serif text-4xl">Represent an Organization?</h2><p className="mt-4 max-w-2xl text-ink/70">Create your organization&apos;s profile, share volunteering opportunities, and connect with skilled volunteers who want to make a difference.</p></div>
      <div className="flex flex-wrap gap-3"><Link href="/register/organization" className="btn btn-primary">Register Your Organization</Link><Link href="/organizations" className="btn border border-line bg-white">Explore Organizations</Link></div>
    </section>
    <section className="px-6 py-20 md:px-12"><h2 className="font-serif text-4xl">Community impact</h2>
      {orgs + vols + accepted === 0 ? <p className="mt-4">Impact numbers will appear here as real activity happens.</p> :
        <div className="mt-6 grid grid-cols-3 gap-6 text-center">{[["Active organizations", orgs], ["Volunteers", vols], ["Accepted volunteers", accepted]].map(([l, n]) => <div key={String(l)} className="rounded-2xl bg-lime p-6"><p className="font-serif text-5xl">{n}</p><p className="text-sm">{l}</p></div>)}</div>}</section>
    <section className="bg-plum px-6 py-20 text-white md:px-12"><h2 className="font-serif text-4xl md:text-6xl">The world needs what you know.</h2>
      <div className="mt-8 flex gap-3"><Link href="/register" className="btn bg-blush text-plum">Join Voluntra</Link><Link href="/explore" className="btn border border-white/40">Explore Opportunities</Link></div></section>
  </main>);
}
