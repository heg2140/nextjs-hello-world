"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NeighborhoodFilter } from "@/components/neighborhood-filter";
import {
  ACTIVITY_TYPES,
  SEARCHABLE_NEIGHBORHOODS,
  TIMES_OF_DAY,
} from "@/lib/explore-constants";

const SELECT_CLASS =
  "w-full rounded-lg border border-black/[.08] bg-white px-3 py-2 text-zinc-900 outline-none focus:border-zinc-800 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-200";
const LABEL_CLASS = "mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

// Filters live in the URL (?neighborhood=&type=&time=) so the server can
// filter, and a filtered view can be shared or bookmarked.
export function ExploreFilters({
  neighborhood,
  activityType,
  timeOfDay,
}: {
  neighborhood: string | null;
  activityType: string | null;
  timeOfDay: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const hasFilters = Boolean(neighborhood || activityType || timeOfDay);

  return (
    <div className="-mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={LABEL_CLASS}>Neighborhood</label>
          <NeighborhoodFilter
            options={SEARCHABLE_NEIGHBORHOODS}
            value={neighborhood}
            onChange={(value) => setParam("neighborhood", value)}
          />
        </div>

        <div>
          <label className={LABEL_CLASS} htmlFor="explore-type">
            Activity type
          </label>
          <select
            id="explore-type"
            value={activityType ?? ""}
            onChange={(e) => setParam("type", e.target.value || null)}
            className={SELECT_CLASS}
          >
            <option value="">All activity types</option>
            {ACTIVITY_TYPES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL_CLASS} htmlFor="explore-time">
            Time of day
          </label>
          <select
            id="explore-time"
            value={timeOfDay ?? ""}
            onChange={(e) => setParam("time", e.target.value || null)}
            className={SELECT_CLASS}
          >
            <option value="">Any time</option>
            {TIMES_OF_DAY.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => router.replace(pathname, { scroll: false })}
          className="mt-4 text-sm font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
