import "./globals.css";
import Link from "next/link";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";
const serif = DM_Serif_Display({ weight: "400", subsets: ["latin"], variable: "--font-serif" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
export const metadata = { title: "Voluntra", description: "Your Skills. Someone's Opportunity." };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <nav className="nav-bar">
          <Link href="/" className="brand">voluntra<span>.</span></Link>
          <div className="nav-links">
            <Link href="/explore">Opportunities</Link>
            <Link href="/organizations">Organizations</Link>
            {user ? (<><Link href="/dashboard">Dashboard</Link><form action={logout}><button className="nav-login">Log out</button></form></>) : (<><Link href="/login">Log in</Link><Link href="/register" className="nav-cta">Get started</Link></>)}
          </div>
        </nav>
        {children}
        <footer className="footer">
          <div><Link href="/" className="brand footer-brand">voluntra<span>.</span></Link><p>Meaningful volunteering, thoughtfully connected.</p></div>
          <div className="footer-links"><Link href="/explore">Opportunities</Link><Link href="/organizations">Organizations</Link><Link href="/register">Join Voluntra</Link></div>
          <p className="footer-note">Organization verification is not a substitute for background screening.</p>
        </footer>
      </body>
    </html>
  );
}
