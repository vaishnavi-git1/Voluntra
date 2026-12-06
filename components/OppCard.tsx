import Link from "next/link";
export function OppCard({ o }: { o: any }) {
  const accepted = o.applications?.filter((a: any) => a.status === "ACCEPTED").length ?? 0;
  const left = o.capacity - accepted;
  const specificLocation = o.location?.trim();
  const city = o.city?.trim();
  const location = [specificLocation && specificLocation.toLowerCase() !== city?.toLowerCase() ? specificLocation : "", city, o.state?.trim()].filter(Boolean).join(", ");
  return (
    <article className="opportunity-card">
      <div className="flex items-start justify-between gap-3"><span className="badge badge-lav">{o.category.name}</span>{o.isDemo && <span className="badge badge-peach">Demo</span>}</div>
      <h3 className="mt-4 font-serif text-2xl leading-tight"><Link href={`/opportunities/${o.id}`}>{o.title}</Link></h3>
      <p className="mt-2 text-sm font-semibold text-plum">{o.organization.name}</p>
      <p className="mt-1 text-sm text-ink/60">{o.organization.type}</p>
      <p className="mt-4 text-sm"><span className="meta-dot"></span>{location}</p>
      {o.skill && <p className="mt-2 text-sm"><b>Skill:</b> {o.skill.name}</p>}
      <p className="mt-2 line-clamp-2 text-sm text-ink/70">{o.description}</p>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <div className="text-xs text-ink/60"><b>{o.duration || "Flexible"}</b><br />{o.mode} · {left} places</div>
        <Link href={`/opportunities/${o.id}`} className="btn btn-primary">Offer to help</Link>
      </div>
    </article>
  );
}
