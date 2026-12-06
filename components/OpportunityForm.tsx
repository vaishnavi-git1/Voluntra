import { LocationFields } from "@/components/LocationFields";
import { OpportunitySkillFields } from "@/components/OpportunitySkillFields";
import { ORGANIZATION_TYPES } from "@/lib/data";

type CategoryOption = { id: string; name: string; skills: { id: string; name: string }[] };
type OpportunityValues = {
  title?: string;
  description?: string;
  categoryId?: string;
  skillId?: string | null;
  state?: string;
  city?: string;
  location?: string;
  mode?: string;
  duration?: string;
  schedule?: string;
  requirements?: string;
  capacity?: number;
  startAt?: Date;
  endAt?: Date;
};

export function OpportunityForm({
  action,
  categories,
  organization,
  opportunity,
  submitLabel,
  error,
}: {
  action: (formData: FormData) => void | Promise<void>;
  categories: CategoryOption[];
  organization: {
    name: string;
    type: string;
    state: string;
    city: string;
    address: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
  };
  opportunity?: OpportunityValues;
  submitLabel: string;
  error?: string;
}) {
  const dateValue = (value?: Date) => value ? new Date(value.getTime() - value.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";

  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Organization workspace</p><h1>{opportunity ? "Edit opportunity" : "Post Volunteer Requirement"}</h1></div></div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-peach p-4 text-red-900">{error}</p>}
      {!categories.length && <p role="alert" className="mt-4 rounded-xl bg-peach p-4">The skill catalog is not initialized yet. Run <code>npm run db:seed</code> to add the canonical categories.</p>}
      <form action={action} className="card mt-6 grid gap-6 p-6 md:p-8">
        <section>
          <h2 className="font-serif text-2xl">Organization information</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {opportunity ? (
              <>
                <label>Organization<input value={organization.name} readOnly className="input mt-2 bg-cloud" /></label>
                <label>Organization type<input value={organization.type} readOnly className="input mt-2 bg-cloud" /></label>
              </>
            ) : (
              <>
                <label>Organization Name<input name="organizationName" defaultValue={organization.name} required minLength={2} maxLength={120} className="input mt-2" /></label>
                <label>Organization Type<select name="organizationType" defaultValue={organization.type} required className="input mt-2">{ORGANIZATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
                <label>Contact Person Name<input name="contactName" defaultValue={organization.contactName} required minLength={2} maxLength={80} className="input mt-2" /></label>
                <label>Contact Phone Number<input name="contactPhone" type="tel" defaultValue={organization.contactPhone} required minLength={7} maxLength={30} className="input mt-2" /></label>
                <label className="md:col-span-2">Contact Email Address<input name="contactEmail" type="email" defaultValue={organization.contactEmail} required className="input mt-2" /></label>
              </>
            )}
          </div>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Volunteer Requirement</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="md:col-span-2">Skill / Subject Needed<input name="title" defaultValue={opportunity?.title} required minLength={3} maxLength={120} className="input mt-2" /></label>
            <OpportunitySkillFields categories={categories} categoryId={opportunity?.categoryId} skillId={opportunity?.skillId} required={!opportunity} />
            <label>Duration / Time Commitment<input name="duration" defaultValue={opportunity?.duration || "Flexible"} required maxLength={100} className="input mt-2" /></label>
            <label>Number of volunteers<input name="capacity" type="number" min={1} max={500} defaultValue={opportunity?.capacity ?? 5} required className="input mt-2" /></label>
            <label>Volunteering mode<select name="mode" defaultValue={opportunity?.mode || "Offline"} className="input mt-2"><option>Online</option><option>Offline</option><option>Hybrid</option></select></label>
            <label>Preferred schedule<input name="schedule" defaultValue={opportunity?.schedule} className="input mt-2" placeholder="e.g. Weekends, 2 hours per week" /></label>
            <label className="md:col-span-2">Detailed Description<textarea name="description" defaultValue={opportunity?.description} required minLength={10} rows={5} className="input mt-2" /></label>
            <label className="md:col-span-2">Requirements<textarea name="requirements" defaultValue={opportunity?.requirements} rows={3} className="input mt-2" /></label>
          </div>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Location</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <LocationFields state={opportunity?.state || organization.state} city={opportunity?.city || organization.city} required />
            <label className="md:col-span-2">Specific Location / Area<input name="location" defaultValue={opportunity?.location || organization.address} required={!opportunity} minLength={opportunity ? undefined : 2} maxLength={200} className="input mt-2" /></label>
          </div>
        </section>
        <div className="grid gap-4 md:grid-cols-2">
          <label>Start date<input name="startAt" type="datetime-local" defaultValue={dateValue(opportunity?.startAt)} required className="input mt-2" /></label>
          <label>End date<input name="endAt" type="datetime-local" defaultValue={dateValue(opportunity?.endAt)} required className="input mt-2" /></label>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {!opportunity && <button name="draft" value="1" className="btn border border-forest">Save draft</button>}
          <button disabled={!categories.length} className="btn btn-primary justify-center">{submitLabel}</button>
        </div>
      </form>
    </main>
  );
}
