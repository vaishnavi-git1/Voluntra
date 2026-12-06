import { register } from "../actions";
import Link from "next/link";
import { LocationFields } from "@/components/LocationFields";
export default function Register({ searchParams }: { searchParams: { error?: string } }) {
  return (<main className="mx-auto max-w-4xl px-6 py-12"><div className="mb-8 max-w-xl"><p className="eyebrow">Create an account</p><h1 className="font-serif text-5xl">Join Voluntra</h1><p className="mt-3 text-ink/65">Choose the role that fits how you want to contribute or organize impact.</p></div>
    {searchParams.error && <p className="mt-3 text-red-700">{searchParams.error}</p>}
    <form action={register} className="card grid gap-6 p-6 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <label>Full / contact name<input name="name" required placeholder="Your name" className="input mt-2" /></label>
        <label>Email<input name="email" type="email" required placeholder="you@example.com" className="input mt-2" /></label>
        <label>Password<input name="password" type="password" required minLength={8} placeholder="Minimum 8 characters" className="input mt-2" /></label>
        <label>Phone number<input name="phone" placeholder="+91..." className="input mt-2" /></label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <LocationFields />
      </div>
      <fieldset><legend className="font-semibold">Volunteer details</legend><div className="mt-3 grid gap-4 md:grid-cols-2">
        <label>Education qualification<input name="education" className="input mt-2" /></label>
        <label>College / institution<input name="institution" className="input mt-2" /></label>
        <label className="md:col-span-2">Short biography<textarea name="biography" rows={3} className="input mt-2" /></label>
        <label>Preferred mode<select name="preferredMode" className="input mt-2"><option>Hybrid</option><option>Online</option><option>Offline</option></select></label>
        <label>Preferred location<input name="preferredLocation" className="input mt-2" /></label>
        <label className="md:col-span-2">Previous volunteering experience<textarea name="previousExperience" rows={2} className="input mt-2" /></label>
      </div><div className="mt-4"><p className="text-sm font-semibold">Availability</p><div className="mt-2 flex flex-wrap gap-3">{["Weekdays","Weekends","Evenings","Flexible"].map((x) => <label key={x} className="chip"><input type="checkbox" name="availability" value={x} /> {x}</label>)}</div></div></fieldset>
      <button className="btn btn-primary justify-center">Create volunteer account</button>
      <p className="text-center text-sm">Registering an organization? <Link href="/register/organization" className="font-semibold underline">Create an organization account</Link></p>
    </form></main>);
}
