"use client";

import { useState } from "react";

type CategoryOption = { id: string; name: string; skills: { id: string; name: string }[] };

export function OpportunitySkillFields({
  categories,
  categoryId,
  skillId,
  required = false,
}: {
  categories: CategoryOption[];
  categoryId?: string;
  skillId?: string | null;
  required?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState(categoryId || categories[0]?.id || "");
  const [selectedSkill, setSelectedSkill] = useState(skillId ?? "");
  const category = categories.find((item) => item.id === selectedCategory);

  return (
    <>
      <label>
        Skill category
        <select name="categoryId" value={selectedCategory} required         onChange={(event) => {
          setSelectedCategory(event.target.value);
          setSelectedSkill("");
        }} className="input mt-2">
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label>
        Specific skill
        <select name="skillId" value={selectedSkill} required={required} onChange={(event) => setSelectedSkill(event.target.value)} className="input mt-2">
          <option value="" disabled={required}>Select a skill</option>
          {category?.skills.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          <option value="OTHER">Other</option>
        </select>
      </label>
      {selectedSkill === "OTHER" && (
        <label className="md:col-span-2">
          Describe the skill
          <input name="otherSkill" required minLength={2} maxLength={80} className="input mt-2" />
        </label>
      )}
    </>
  );
}
