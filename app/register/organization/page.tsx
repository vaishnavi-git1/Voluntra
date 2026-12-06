import Link from "next/link";
import { registerOrganization } from "@/app/actions";
import { LocationFields } from "@/components/LocationFields";
import { ORGANIZATION_TYPES } from "@/lib/data";

export default function OrganizationRegistration({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="page-shell">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Organization onboarding</p>
        <h1 className="mt-2 font-serif text-5xl">Create your organization account</h1>
        <p className="mt-4 max-w-2xl text-ink/65">Build your profile first. Once approved, you can publish opportunities and connect with volunteers.</p>
        {searchParams.error && <p role="alert" className="mt-5 rounded-xl bg-peach p-4 text-sm text-red-900">{searchParams.error}</p>}
        <form action={registerOrganization} className="card mt-8 grid gap-8 p-6 md:p-8">
          <section>
            <h2 className="font-serif text-2xl">Account information</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label>Official email address<input name="email" type="email" autoComplete="email" required className="input mt-2" /></label>
              <label>Account holder name<input name="name" autoComplete="name" required minLength={2} className="input mt-2" /></label>
              <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} className="input mt-2" /></label>
              <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} className="input mt-2" /></label>
            </div>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Organization information</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label>Organization name<input name="orgName" required minLength={2} className="input mt-2" /></label>
              <label>Organization type<select name="orgType" required defaultValue="" className="input mt-2"><option value="" disabled>Select a type</option>{ORGANIZATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
              <label className="md:col-span-2">Organization logo URL <span className="font-normal text-ink/55">(optional)</span><input name="logoUrl" type="url" placeholder="https://..." className="input mt-2" /></label>
              <label className="md:col-span-2">About the organization<textarea name="description" required minLength={10} rows={4} className="input mt-2" /></label>
              <label className="md:col-span-2">Mission and objectives<textarea name="mission" required minLength={10} rows={4} className="input mt-2" /></label>
              <label className="md:col-span-2">Website <span className="font-normal text-ink/55">(optional)</span><input name="website" type="url" placeholder="https://..." className="input mt-2" /></label>
            </div>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Contact information</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label>Contact person name<input name="contactName" required minLength={2} className="input mt-2" /></label>
              <label>Contact phone number<input name="contactPhone" type="tel" required minLength={7} className="input mt-2" /></label>
              <label className="md:col-span-2">Contact email<input name="contactEmail" type="email" required className="input mt-2" /></label>
            </div>
          </section>
          <section>
            <h2 className="font-serif text-2xl">Location</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <LocationFields required />
              <label className="md:col-span-2">Full address<input name="address" required minLength={5} className="input mt-2" /></label>
              <label>PIN code<input name="postalCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="input mt-2" /></label>
            </div>
          </section>
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn btn-primary justify-center">Create Organization Account</button>
            <Link href="/login" className="text-sm underline">Already registered? Log in</Link>
          </div>
        </form>
      </div>
    </main>
  );
}
