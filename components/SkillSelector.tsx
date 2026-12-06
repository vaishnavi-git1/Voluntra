"use client";

import { useMemo, useState } from "react";
import { OTHER_SKILL_OPTION, SKILL_GROUPS } from "@/lib/data";

export function SkillSelector({ selectedSkills = [] }: { selectedSkills?: string[] }) {
  const canonicalSkills: string[] = SKILL_GROUPS.flatMap(([, skills]) => [...skills]);
  const initialCustomSkill = selectedSkills.find((skill) => !canonicalSkills.includes(skill));
  const [selected, setSelected] = useState(() => new Set(initialCustomSkill ? [...selectedSkills, OTHER_SKILL_OPTION] : selectedSkills));
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase();
  const groups = useMemo(() => SKILL_GROUPS.map(([category, skills]) => ({
    category,
    skills: skills.filter((skill) => !query || skill.toLocaleLowerCase().includes(query)),
  })).filter((group) => group.skills.length), [query]);

  function toggle(value: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  return (
    <div>
      <label className="block">
        Search skills
        <input value={search} onChange={(event) => setSearch(event.target.value)} className="input mt-2" placeholder="Type to find a skill" />
      </label>
      <p className="mt-2 text-sm text-ink/60">Select all that apply.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {groups.map(({ category, skills }) => (
          <fieldset key={category} className="rounded-xl border border-line p-4">
            <legend className="px-2 text-sm font-semibold">{category}</legend>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <label key={skill} className="chip">
                  <input type="checkbox" name="skills" value={skill} checked={selected.has(skill)} onChange={() => toggle(skill)} />
                  {skill}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-2 text-sm font-semibold">Additional skill</legend>
          <label className="chip">
            <input type="checkbox" name="skills" value={OTHER_SKILL_OPTION} checked={selected.has(OTHER_SKILL_OPTION)} onChange={() => toggle(OTHER_SKILL_OPTION)} />
            {OTHER_SKILL_OPTION}
          </label>
          {selected.has(OTHER_SKILL_OPTION) && (
            <label className="mt-4 block">
              Enter your skill
              <input name="otherSkill" defaultValue={initialCustomSkill} maxLength={80} required className="input mt-2" placeholder="Describe another skill" />
            </label>
          )}
        </fieldset>
      </div>
    </div>
  );
}
