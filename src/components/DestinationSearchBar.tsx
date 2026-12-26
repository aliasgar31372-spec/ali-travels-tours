"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";

interface DestinationOption {
  slug: string;
  name: string;
}

export function DestinationSearchBar({
  destinations,
}: {
  destinations: DestinationOption[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState("");
  const [interest, setInterest] = useState("all");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (selected) {
      router.push(`/destinations/${encodeURIComponent(selected)}`);
      return;
    }
    if (interest !== "all") {
      router.push(`/packages?category=${encodeURIComponent(interest)}`);
      return;
    }
    router.push("/destinations");
  }

  return (
    <form
      onSubmit={handleSearch}
      className="mx-auto grid w-full max-w-4xl gap-3 rounded-3xl border border-white/25 bg-white/95 p-3 shadow-editorial backdrop-blur-md sm:grid-cols-12 sm:items-center sm:rounded-full sm:p-2"
      aria-label="Search destinations and holiday styles"
    >
      <div className="flex items-center gap-2.5 px-4 py-2 sm:col-span-5">
        <MapPin className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
        <select
          aria-label="Select destination"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full bg-transparent text-sm font-medium text-navy focus:outline-none"
        >
          <option value="">Where would you like to go?</option>
          {destinations.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="border-t border-navy/10 px-4 py-2 sm:col-span-4 sm:border-l sm:border-t-0">
        <select
          aria-label="Select holiday category"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          className="w-full bg-transparent text-sm text-navy/85 focus:outline-none"
        >
          <option value="all">All holiday styles</option>
          <option value="family">Family Holidays</option>
          <option value="honeymoon">Honeymoon Holidays</option>
          <option value="luxury">Luxury Escapes</option>
          <option value="adventure">Adventure Travel</option>
          <option value="group">Group Tours</option>
          <option value="cultural">Cultural Tours</option>
          <option value="customized">Customized Vacations</option>
        </select>
      </div>

      <div className="sm:col-span-3">
        <button
          type="submit"
          className="btn-gold w-full justify-center py-3 text-xs font-semibold uppercase tracking-wider"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          Explore
        </button>
      </div>
    </form>
  );
}
