import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { apply, toggleSavedOpportunity } from "@/app/actions";
export const dynamic = "force-dynamic";
export default async function Detail({ params, searchParams }: { params: { id: string }; searchParams: { error?: string } }) {
  const o = await db.opportunity.findUnique({ where: { id: params.id }, include: { category: true, skill: true, organization: true } });
  if (!o || o.status !== "PUBLISHED") notFound();
  const user = await getUser();
  const accepted = await db.application.count({ where: { opportunityId: o.id, status: "ACCEPTED" } });
  const existingApplication = user?.role === "VOLUNTEER" ? await db.application.findUnique({ where: { opportunityId_volunteerId: { opportunityId: o.id, volunteerId: user.id } } }) : null;
  const saved = user?.role === "VOLUNTEER" ? await db.savedOpportunity.findUnique({ where: { userId_opportunityId: { userId: user.id, opportunityId: o.id } } }) : null;
  const profile = user?.role === "VOLUNTEER" ? await db.volunteerProfile.findUnique({ where: { userId: user.id } }) : null;
  const specificLocation = o.location.trim();
  const opportunityLocation = [specificLocation && specificLocation.toLowerCase() !== o.city.trim().toLowerCase() ? specificLocation : "", o.city, o.state].filter(Boolean).join(", ");
  return (<main className="page-shell"><div className="grid gap-6 lg:grid-cols-[1fr_360px]"><article className="card p-6 md:p-8"><div className="flex flex-wrap gap-2"><span className="badge badge-lav">{o.category.name}</span>{o.isDemo && <span className="badge badge-peach">Demo opportunity</span>}</div><p className="mt-6 text-sm font-semibold text-plum"><Link href={`/organizations/${o.organization.id}`} className="underline">{o.organization.name}</Link> · {o.organization.type}</p><h1 className="mt-2 font-serif text-5xl">Volunteer Opportunity Details</h1><p className="mt-3 text-ink/65">Learn more about this opportunity and submit your application.</p><h2 className="mt-6 font-serif text-3xl">{o.title}</h2>
    <dl className="mt-6 grid gap-3 rounded-2xl bg-cloud p-5 text-sm md:grid-cols-2"><div><dt>Organization name</dt><dd className="font-semibold">{o.organization.name}</dd></div><div><dt>Organization type</dt><dd className="font-semibold">{o.organization.type}</dd></div><div><dt>Location</dt><dd className="font-semibold">{opportunityLocation}</dd></div><div><dt>Duration</dt><dd className="font-semibold">{o.duration}</dd></div><div><dt>Volunteering mode</dt><dd className="font-semibold">{o.mode}</dd></div><div><dt>Skill needed</dt><dd className="font-semibold">{o.skill?.name || o.category.name}</dd></div></dl>
    <h2 className="mt-8 font-serif text-3xl">About this opportunity</h2><p className="mt-3 whitespace-pre-line text-ink/75">{o.description}</p>
    <h2 className="mt-8 font-serif text-2xl">Requirements</h2><p className="mt-3 whitespace-pre-line text-ink/75">{o.requirements || "No specific qualifications listed."}</p>
    <p className="mt-5 text-sm"><b>Preferred availability:</b> {o.schedule || "Flexible"}</p></article>
    <aside className="card h-fit p-6"><h2 className="font-serif text-3xl">Submit Your Application</h2>
    {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-peach p-4 text-sm text-red-900">{searchParams.error}</p>}
    {user?.role === "VOLUNTEER" ? existingApplication ? (
      <div role="status" className="mt-5 rounded-xl bg-sage p-4 text-sm">
        <p className="font-semibold">Application Submitted</p>
        <p className="mt-1">Status: <b>{existingApplication.status}</b></p>
      </div>
    ) : (
      <form action={apply.bind(null, o.id)} className="mt-5 space-y-4">
        <div className="rounded-xl bg-cloud p-3 text-sm"><b>{user.name}</b>{profile?.education ? ` · ${profile.education}` : ""}<br />{profile?.city || o.city}</div>
        <label className="block text-sm">Why do you want to volunteer? <span className="text-ink/55">(optional)</span><textarea name="motivation" maxLength={2000} rows={5} placeholder="Tell the organization why you are interested." className="input mt-2" /></label>
        <div className="flex items-center justify-between"><Link href={`/organizations/${o.organization.id}`} className="text-sm underline">Cancel</Link><button className="btn btn-primary justify-center">Submit Application</button></div>
      </form>
    ) : !user ? (
      <div className="mt-5">
        <p className="mb-4 text-sm">Log in or register with a volunteer account before applying.</p>
        <Link href={`/login?next=/opportunities/${o.id}`} className="btn btn-primary w-full justify-center">Log in to Apply</Link>
        <Link href="/register" className="mt-3 block text-center text-sm underline">Create an account</Link>
      </div>
    ) : (
      <p role="status" className="mt-5 rounded-xl bg-cloud p-4 text-sm">
        {user.role === "ORG"
          ? "Organization accounts cannot apply for volunteer opportunities. Sign in with a volunteer account to apply."
          : "Admin accounts cannot apply for volunteer opportunities. Sign in with a volunteer account to apply."}
      </p>
    )}
      {user?.role === "VOLUNTEER" && <form action={toggleSavedOpportunity.bind(null, o.id)} className="mt-3"><button className="btn border border-line w-full justify-center">{saved ? "Remove from saved" : "Save opportunity"}</button></form>}
      <p className="mt-5 text-xs text-ink/55">{o.capacity - accepted} of {o.capacity} places currently available</p>
    </aside></div></main>);
}
