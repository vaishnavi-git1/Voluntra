import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateVolunteerProfile } from "../actions";
import { LocationFields } from "@/components/LocationFields";
import { SkillSelector } from "@/components/SkillSelector";

export default async function ProfilePage({ searchParams }: { searchParams: { error?: string } }) {
  const u = await requireUser("VOLUNTEER");
  const profile = await db.volunteerProfile.findUnique({ where: { userId: u.id }, include: { skills: { include: { skill: true } } } });
  const selectedSkills = profile?.skills.map((x) => x.skill.name) ?? [];
  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Volunteer profile</p><h1>Edit your profile</h1></div></div>
      <form action={updateVolunteerProfile} className="card grid gap-5 p-6 md:p-8">
        <div className="grid gap-4 md:grid-cols-2">
          <label>Full name<input name="name" defaultValue={u.name} required className="input mt-2" /></label>
          <label>Email<input value={u.email} readOnly className="input mt-2 bg-cloud" /></label>
          <label>Phone<input name="phone" defaultValue={profile?.phone ?? ""} className="input mt-2" /></label>
          <label>Education<input name="education" defaultValue={profile?.education ?? ""} className="input mt-2" /></label>
          <label>Institution<input name="institution" defaultValue={profile?.institution ?? ""} className="input mt-2" /></label>
          <label>Preferred mode<select name="preferredMode" defaultValue={profile?.preferredMode ?? "Hybrid"} className="input mt-2"><option>Hybrid</option><option>Online</option><option>Offline</option></select></label>
          <LocationFields state={profile?.state} city={profile?.city} />
          <label className="md:col-span-2">About<textarea name="biography" defaultValue={profile?.biography ?? ""} rows={4} className="input mt-2" /></label>
          <label className="md:col-span-2">Preferred location<input name="preferredLocation" defaultValue={profile?.preferredLocation ?? ""} className="input mt-2" /></label>
          <label className="md:col-span-2">Previous experience<textarea name="previousExperience" defaultValue={profile?.previousExperience ?? ""} rows={3} className="input mt-2" /></label>
        </div>
        <div><p className="field-label">Availability</p><div className="mt-2 flex flex-wrap gap-3">{["Weekdays","Weekends","Evenings","Flexible"].map((x) => <label key={x} className="chip"><input type="checkbox" name="availability" value={x} defaultChecked={profile?.availability.includes(x) ?? false} /> {x}</label>)}</div></div>
        <div><p className="field-label">Skills</p><div className="mt-3"><SkillSelector selectedSkills={selectedSkills} /></div></div>
        {searchParams.error && <p role="alert" className="text-sm text-red-700">{searchParams.error}</p>}
        <button className="btn btn-primary">Save profile</button>
      </form>
    </main>
  );
}
