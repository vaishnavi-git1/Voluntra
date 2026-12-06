import { login } from "../actions";
import Link from "next/link";
export default function Login({ searchParams }: { searchParams: { error?: string; next?: string } }) {
  return (<main className="mx-auto max-w-md px-6 py-16"><h1 className="font-serif text-4xl">Log in</h1>
    {searchParams.error && <p className="mt-3 text-red-700">{searchParams.error}</p>}
    <form action={login} className="mt-6 space-y-4"><input type="hidden" name="next" value={searchParams.next || ""} /><input name="email" type="email" required placeholder="Email" className="input" /><input name="password" type="password" required placeholder="Password" className="input" /><button className="btn bg-forest text-white">Log in</button></form><p className="mt-5 text-sm">New to Voluntra? <Link href="/register" className="underline">Create a volunteer account</Link></p><p className="mt-2 text-sm">Represent an organization? <Link href="/register/organization" className="underline">Register your organization</Link></p></main>);
}
