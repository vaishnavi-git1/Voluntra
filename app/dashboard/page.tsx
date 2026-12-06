import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { withdraw, decide, setOppStatus, reviewOrg, setUserStatus } from "../actions";
export const dynamic = "force-dynamic";
export default async function Dashboard({ searchParams }: { searchParams: { application?: string; organization?: string; error?: string } }) {
  const u = await requireUser();
  if (u.role === "VOLUNTEER") {
    const [profile, apps, saved] = await Promise.all([
      db.volunteerProfile.findUnique({ where: { userId: u.id }, include: { skills: { include: { skill: true } } } }),
      db.application.findMany({ where: { volunteerId: u.id }, include: { opportunity: { include: { organization: true } } }, orderBy: { createdAt: "desc" } }),
      db.savedOpportunity.findMany({ where: { userId: u.id }, include: { opportunity: { include: { organization: true, category: true } } }, take: 6 }),
    ]);
    const counts = { pending: apps.filter((a) => a.status === "PENDING").length, accepted: apps.filter((a) => a.status === "ACCEPTED").length, completed: apps.filter((a) => a.status === "COMPLETED").length };
    const completion = [profile?.phone, profile?.education, profile?.city, profile?.biography, profile?.availability.length, profile?.skills.length].filter(Boolean).length;
    return (<main className="page-shell"><div className="page-heading"><div><p className="eyebrow">Volunteer dashboard</p><h1>Welcome, {u.name}</h1></div><Link href="/profile" className="btn border border-line">Edit profile</Link></div>
      {searchParams.application === "sent" && <p role="status" className="mt-5 rounded-xl bg-sage p-4">Your application was submitted successfully.</p>}
      {searchParams.error && <p role="alert" className="mt-5 rounded-xl bg-peach p-4">{searchParams.error}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="stat-card"><b>{apps.length}</b><span>Applications</span></div><div className="stat-card"><b>{counts.pending}</b><span>Pending</span></div><div className="stat-card"><b>{counts.accepted}</b><span>Accepted</span></div><div className="stat-card"><b>{Math.round(completion / 6 * 100)}%</b><span>Profile complete</span></div></div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]"><section><div className="section-heading"><h2>Application history</h2><Link href="/explore">Explore opportunities</Link></div>{!apps.length ? <div className="empty-state mt-4"><p>No applications yet.</p></div> : apps.map((a) => <div key={a.id} className="application-row"><div><h3>{a.opportunity.title}</h3><p>{a.opportunity.organization.name}</p></div><div className="text-right"><span className={`badge badge-${a.status === "ACCEPTED" ? "sage" : a.status === "REJECTED" ? "peach" : "lav"}`}>{a.status}</span>{(a.status === "PENDING" || a.status === "ACCEPTED") && <form action={withdraw.bind(null, a.id)} className="mt-2"><button className="text-xs underline">Withdraw</button></form>}</div></div>)}</section>
      <aside><div className="section-heading"><h2>Saved opportunities</h2></div>{saved.map((x) => <Link key={x.opportunityId} href={`/opportunities/${x.opportunityId}`} className="saved-row"><b>{x.opportunity.title}</b><span>{x.opportunity.organization.name}</span></Link>)}{!saved.length && <p className="mt-3 text-sm text-ink/60">No saved opportunities.</p>}</aside></div></main>);
  }
  if (u.role === "ORG") {
    if (!u.org) return <main className="page-shell"><div className="empty-state"><h1>Organization profile unavailable</h1><p>Contact support to restore your organization profile.</p></div></main>;
    const org = u.org;
    const opps = await db.opportunity.findMany({ where: { organizationId: org.id }, orderBy: { createdAt: "desc" }, include: { applications: { include: { volunteer: true }, orderBy: { createdAt: "asc" } } } });
    const applications = opps.flatMap((o) => o.applications.map((application) => ({ ...application, opportunityTitle: o.title })));
    return (
      <main className="page-shell">
        <div id="overview" className="page-heading">
          <div><p className="eyebrow">Organization dashboard</p><h1>{org.name}</h1></div>
          <div className="flex flex-wrap gap-2">
            {org.verificationStatus === "APPROVED" && <Link href={`/organizations/${org.id}`} className="btn border border-line">My Organization Profile</Link>}
            <Link href="/organization/profile" className="btn border border-line">Edit profile</Link>
            {org.verificationStatus === "APPROVED" && <Link href="/org/new" className="btn btn-primary">Post New Opportunity</Link>}
          </div>
        </div>
        {searchParams.organization === "created" && <p role="status" className="mt-4 rounded-xl bg-sage p-4">Your organization account was created. It is awaiting admin approval before opportunities can be published.</p>}
        {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-peach p-4">{searchParams.error}</p>}
        <p className="mt-3"><span className={`badge ${org.verificationStatus === "APPROVED" ? "badge-sage" : "badge-peach"}`}>{org.verificationStatus}</span></p>
        {org.verificationStatus !== "APPROVED" && <p className="mt-3 text-sm">An admin must approve your organization before you can publish.</p>}
        <nav className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <a href="#overview" className="underline">Overview</a>
          <Link href="/organization/profile" className="underline">My Organization Profile</Link>
          {org.verificationStatus === "APPROVED" && <Link href="/org/new" className="underline">Post New Opportunity</Link>}
          <a href="#opportunities" className="underline">Manage Opportunities</a>
          <a href="#applications" className="underline">Applications Received</a>
          <a href="#accepted" className="underline">Accepted Volunteers</a>
          <Link href="/organization/profile" className="underline">Settings</Link>
        </nav>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="stat-card"><b>{opps.length}</b><span>Total opportunities</span></div>
          <div className="stat-card"><b>{opps.filter((o) => o.status === "PUBLISHED").length}</b><span>Active opportunities</span></div>
          <div className="stat-card"><b>{applications.length}</b><span>Applications received</span></div>
          <div className="stat-card"><b>{applications.filter((a) => a.status === "PENDING").length}</b><span>Pending applications</span></div>
          <div className="stat-card"><b>{applications.filter((a) => a.status === "ACCEPTED").length}</b><span>Accepted volunteers</span></div>
        </div>
        <section id="opportunities" className="mt-8">
          <h2 className="font-serif text-3xl">Manage opportunities</h2>
          <h3 id="applications" className="mt-6 font-serif text-2xl">Applications received</h3>
          {opps.map((o) => {
            const acceptedCount = o.applications.filter((a) => a.status === "ACCEPTED").length;
            return (
              <article key={o.id} className="mt-6 rounded-2xl bg-lav p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-serif text-xl">{o.title} <span className="text-sm">({o.status})</span></h3><Link href={`/opportunities/${o.id}`} className="text-xs underline">View public opportunity</Link></div>
                  <div className="flex flex-wrap gap-4">
                    <Link href={`/org/${o.id}/edit`} className="text-sm underline">Edit</Link>
                    {o.status === "PUBLISHED" && <form action={setOppStatus.bind(null, o.id, "CLOSED")}><button className="text-sm underline">Close</button></form>}
                    {o.status === "DRAFT" && <form action={setOppStatus.bind(null, o.id, "PUBLISHED")}><button className="text-sm underline">Publish</button></form>}
                    {o.status !== "DRAFT" && o.status !== "COMPLETED" && <form action={setOppStatus.bind(null, o.id, "COMPLETED")}><button className="text-sm underline">Mark completed</button></form>}
                  </div>
                </div>
                <p className="mt-2 text-sm">{acceptedCount}/{o.capacity} accepted</p>
                {o.applications.map((application) => (
                  <div key={application.id} className="mt-2 rounded-lg bg-white p-3 text-sm">
                    <b>{application.volunteer.name}</b> ({application.status}){application.motivation ? `: ${application.motivation}` : ""}
                    {application.status === "PENDING" && <span className="ml-2 space-x-3"><form action={decide.bind(null, application.id, "ACCEPTED")} className="inline"><button className="underline">Accept</button></form><form action={decide.bind(null, application.id, "REJECTED")} className="inline"><button className="underline">Reject</button></form></span>}
                  </div>
                ))}
              </article>
            );
          })}
        </section>
        <section id="accepted" className="mt-10">
          <h2 className="font-serif text-3xl">Accepted volunteers</h2>
          {applications.filter((application) => application.status === "ACCEPTED").length ? applications.filter((application) => application.status === "ACCEPTED").map((application) => (
            <div key={application.id} className="application-row">
              <div><h3>{application.volunteer.name}</h3><p>{application.opportunityTitle}</p></div>
              <span className="badge badge-sage">Accepted</span>
            </div>
          )) : <p className="mt-4 text-sm text-ink/60">No volunteers have been accepted yet.</p>}
        </section>
      </main>
    );
  }
  const [pending, counts, users] = await Promise.all([db.organization.findMany({ where: { verificationStatus: "PENDING" }, include: { user: true } }),
    Promise.all([db.user.count({ where: { role: "VOLUNTEER" } }), db.organization.count(), db.opportunity.count({ where: { status: "PUBLISHED" } })]),
    db.user.findMany({ orderBy: { createdAt: "desc" }, take: 30 })]);
  return (<main className="page-shell"><div className="page-heading"><div><p className="eyebrow">Platform administration</p><h1>Admin dashboard</h1></div></div><div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="stat-card"><b>{counts[0]}</b><span>Volunteers</span></div><div className="stat-card"><b>{counts[1]}</b><span>Organizations</span></div><div className="stat-card"><b>{counts[2]}</b><span>Published opportunities</span></div></div>
    <h2 className="mt-8 font-serif text-2xl">Pending organizations</h2>{!pending.length && <p>None.</p>}
    {pending.map((o) => <div key={o.id} className="mt-3 rounded-xl bg-sage p-4"><b>{o.name}</b> ({o.type}, {o.city}) — {o.user.email}<p className="text-sm">{o.description}</p>
      <form action={reviewOrg.bind(null, o.id, "APPROVED")} className="inline"><button className="mr-4 underline">Approve</button></form><form action={reviewOrg.bind(null, o.id, "REJECTED")} className="inline"><button className="underline">Reject</button></form></div>)}
    <h2 className="mt-8 font-serif text-2xl">Registered accounts</h2>
    <div className="mt-3 space-y-2">{users.map((account) => <div key={account.id} className="application-row"><div><b>{account.name}</b><p>{account.email} · {account.role}</p></div>{account.role !== "ADMIN" && <form action={setUserStatus.bind(null, account.id, account.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE")}><button className="btn border border-line">{account.status === "ACTIVE" ? "Suspend" : "Reactivate"}</button></form>}</div>)}</div></main>);
}
