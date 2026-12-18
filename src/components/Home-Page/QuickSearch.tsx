"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, Siren } from "lucide-react";

// Blood groups in the same order as the Figma quick-search dropdown.
const BLOOD_GROUPS = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"];

// All 64 districts of Bangladesh for the public donor search entry point.
export const BD_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria",
  "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla",
  "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokathi", "Jhenaidah", "Joypurhat",
  "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi",
  "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh",
  "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet",
  "Tangail", "Thakurgaon",
];

const selectClass =
  "h-11 w-full rounded-lg border border-outline-variant bg-surface-lowest px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

// What: quick emergency donor search shown under the home hero.
// Why: lets visitors jump directly into donor search with blood group + district.
// How: submits validated HTML selects as query params to `/search-donors`;
// results are only fetched on the search page, never on home load.
export function QuickSearch() {
  const router = useRouter();
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("Dhaka");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams({
      bloodGroup,
      district,
    }).toString();
    router.push(`/search-donors?${query}`);
  }

  return (
    <section
      aria-label="Quick donor search"
      className="border-b border-outline-variant bg-surface-low"
    >
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-end gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4 shadow-sm md:grid-cols-12 md:p-5"
        >
          <div className="flex flex-col gap-1 md:col-span-4">
            <p className="flex items-center gap-1.5 font-heading text-sm font-semibold text-foreground">
              <Siren className="size-4 text-primary" aria-hidden="true" />
              Need blood urgently?
            </p>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              Pick a blood group and district to find nearby donors.
            </p>
          </div>

          <label className="flex flex-col gap-1.5 md:col-span-3">
            <span className="text-xs font-semibold text-foreground">
              Blood Group
            </span>
            <select
              value={bloodGroup}
              onChange={(event) => setBloodGroup(event.target.value)}
              className={`${selectClass} font-mono`}
            >
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 md:col-span-3">
            <span className="text-xs font-semibold text-foreground">
              District
            </span>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
              <select
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className={`${selectClass} pl-9`}
              >
                {BD_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="pulse-btn inline-flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
            >
              <Search className="size-4" aria-hidden="true" />
              Find Now
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
