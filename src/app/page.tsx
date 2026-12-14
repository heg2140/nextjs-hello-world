import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { activityIcon } from "@/lib/explore-constants";
import { parseTransit } from "@/lib/transit";
import { dedupeSuggestions } from "@/lib/dedupe";
import { HomePreviewCards, type HomePreviewCard } from "@/components/home-preview-cards";

export const dynamic = "force-dynamic";

// Shown only if the top-voted suggestions can't be loaded (for example before
// supabase/top-suggestions.sql has been run).
const FALLBACK_PREVIEW: HomePreviewCard[] = [
  {
    id: null,
    myVote: 0,
    icon: "🌳",
    title: "Walk the Little Island piers",
    neighborhood: "Chelsea",
    transit: "1 train to 14 St, walk west",
    score: 24,
  },
  {
    id: null,
    myVote: 0,
    icon: "🎨",
    title: "Free evening hours at a museum",
    neighborhood: "Upper East Side",
    transit: "Q train to 86 St",
    score: 18,
  },
  {
    id: null,
    myVote: 0,
    icon: "📸",
    title: "Sunset from the Brooklyn Bridge",
    neighborhood: "DUMBO",
    transit: "F train to York St",
    score: 31,
  },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Ask for extra rows so the top 3 are still distinct after removing copies
  // of the same place.
  const { data: topRows } = await supabase.rpc("top_suggestions", { max_count: 10 });
  const top = dedupeSuggestions(
    ((topRows ?? []) as {
      id: number;
      title: string;
      activity_type: string | null;
      neighborhood: string | null;
      transit_directions: string | null;
      score: number;
    }[]).map((s) => ({ ...s, score: Number(s.score) }))
  ).slice(0, 3);

  const myVotes = new Map<number, number>();
  if (user && top.length > 0) {
    const { data: votes } = await supabase
      .from("votes")
      .select("suggestion_id, value")
      .eq("user_id", user.id)
      .in(
        "suggestion_id",
        top.map((s) => s.id)
      );
    for (const vote of votes ?? []) myVotes.set(vote.suggestion_id, vote.value);
  }

  const preview: HomePreviewCard[] =
    top.length > 0
      ? top.map((s) => {
            const { steps } = parseTransit(s.transit_directions ?? "");
            const ride = steps.find((step) => step.kind === "subway" || step.kind === "bus" || step.kind === "ferry");
            return {
              id: s.id,
              myVote: myVotes.get(s.id) ?? 0,
              icon: activityIcon(s.activity_type),
              title: s.title,
              neighborhood: s.neighborhood ?? "",
              transit: (ride ?? steps[0])?.text ?? "",
              score: s.score,
            };
          })
      : FALLBACK_PREVIEW;

  return (
    <main className="flex flex-1 flex-col">
      <section className="bg-dots flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-5xl font-semibold tracking-tight text-zinc-900 sm:text-6xl lg:text-7xl dark:text-zinc-50">
              Free NYC
            </h1>
            <p className="mt-6 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
              AI-curated, student-voted free things to do around the city.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  <Link
                    href="/explore/new"
                    className="rounded-full bg-zinc-900 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-zinc-700 hover:shadow-md dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                  >
                    Find something to do
                  </Link>
                  <Link
                    href="/explore"
                    className="rounded-full border border-zinc-300 bg-white px-7 py-3.5 text-base font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Explore top picks
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-zinc-900 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-zinc-700 hover:shadow-md dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>

          <HomePreviewCards cards={preview} signedIn={!!user} />
        </div>
      </section>

    </main>
  );
}
