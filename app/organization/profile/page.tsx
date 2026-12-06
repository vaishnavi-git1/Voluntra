import { requireUser } from "@/lib/auth";
import { ORGANIZATION_TYPES } from "@/lib/data";
import { updateOrganizationProfile } from "@/app/actions";
import { LocationFields } from "@/components/LocationFields";
import { redirect } from "next/navigation";

export default async function OrganizationProfilePage({ searchParams }: { searchParams: { error?: string } }) {
  const u = await requireUser("ORG");
  if (!u.org) redirect("/dashboard");
  const org = u.org;
  return (
    <main className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Organization profile</p><h1>{org.name}</h1></div><span className={`badge ${org.verificationStatus === "APPROVED" ? "badge-sage" : "badge-peach"}`}>{org.verificationStatus}</span></div>
      {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-peach p-4">{searchParams.error}</p>}
      <form action={updateOrganizationProfile} className="card grid gap-4 p-6 md:p-8">
        <div className="grid gap-4 md:grid-cols-2">
          <label>Organization name<input name="name" defaultValue={org.name} required className="input mt-2" /></label>
          <label>Organization type<select name="type" defaultValue={org.type} className="input mt-2">{ORGANIZATION_TYPES.map((x) => <option key={x}>{x}</option>)}</select></label>
          <label>Contact person<input name="contactName" defaultValue={org.contactName} className="input mt-2" /></label>
          <label>Contact email<input name="contactEmail" type="email" defaultValue={org.contactEmail || u.email} className="input mt-2" /></label>
          <label>Contact phone<input name="contactPhone" defaultValue={org.contactPhone} className="input mt-2" /></label>
          <label>Website<input name="website" defaultValue={org.website} className="input mt-2" /></label>
          <LocationFields state={org.state} city={org.city} />
          <label className="md:col-span-2">Address<input name="address" defaultValue={org.address} className="input mt-2" /></label>
          <label>PIN code<input name="postalCode" defaultValue={org.postalCode} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className="input mt-2" /></label>
          <label className="md:col-span-2">Logo URL<input name="logoUrl" defaultValue={org.logoUrl} className="input mt-2" /></label>
          <label>Registration number<input name="registrationNumber" defaultValue={org.registrationNumber} className="input mt-2" /></label>
          <label className="md:col-span-2">Description<textarea name="description" defaultValue={org.description} rows={5} className="input mt-2" /></label>
          <label className="md:col-span-2">Mission and objectives<textarea name="mission" defaultValue={org.mission} rows={4} className="input mt-2" /></label>
          <label className="md:col-span-2">Volunteer requirements<textarea name="volunteerRequirements" defaultValue={org.volunteerRequirements} rows={4} className="input mt-2" /></label>
        </div>
        <button className="btn btn-primary">Save organization</button>
      </form>
    </main>
  );
}
