"use client";

import { useId, useState } from "react";
import { CITIES_BY_STATE, INDIAN_STATES } from "@/lib/data";

export function LocationFields({
  stateName = "state",
  cityName = "city",
  state,
  city,
  stateLabel = "State",
  cityLabel = "City",
  required = false,
}: {
  stateName?: string;
  cityName?: string;
  state?: string;
  city?: string;
  stateLabel?: string;
  cityLabel?: string;
  required?: boolean;
}) {
  const listId = useId();
  const [selectedState, setSelectedState] = useState(state ?? "");
  const cities = CITIES_BY_STATE[selectedState] ?? [];

  return (
    <>
      <label>
        {stateLabel}
        <select
          name={stateName}
          value={selectedState}
          required={required}
          onChange={(event) => setSelectedState(event.target.value)}
          className="input mt-2"
        >
          <option value="">Select state or union territory</option>
          {INDIAN_STATES.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label>
        {cityLabel}
        <input
          name={cityName}
          defaultValue={city}
          list={listId}
          required={required}
          placeholder="Choose a suggestion or enter a city"
          className="input mt-2"
        />
        <datalist id={listId}>
          {cities.map((item) => <option key={item} value={item} />)}
        </datalist>
      </label>
    </>
  );
}
