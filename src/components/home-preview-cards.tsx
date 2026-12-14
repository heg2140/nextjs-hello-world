"use client";

import { useRouter } from "next/navigation";
import { VoteControl } from "@/components/vote-control";
import { castVote } from "@/lib/votes";

export type HomePreviewCard = {
  // null for the built-in example cards, which can't be voted on.
  id: number | null;
  icon: string;
  title: string;
  neighborhood: string;
  transit: string;
  score: number;
  myVote: number;
};

// Staggered on wide screens, stacked flush on narrow ones.
const OFFSETS = ["lg:mr-16", "lg:ml-8 lg:mr-8", "lg:ml-16"];

export function HomePreviewCards({
  cards,
  signedIn,
}: {
  cards: HomePreviewCard[];
  signedIn: boolean;
}) {
  const router = useRouter();

  const handleVote = async (card: HomePreviewCard, value: 1 | -1) => {
    if (card.id === null) return;
    if (!signedIn) {
      router.push("/login");
      return;
    }
    if (await castVote(card.id, value, card.myVote)) {
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {cards.map((card, i) => (
        <div
          key={card.id ?? card.title}
          className={`flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 ${
            OFFSETS[i] ?? ""
          }`}
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-xl dark:bg-zinc-800"
          >
            {card.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">{card.title}</p>
            {card.neighborhood && (
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {card.neighborhood}
              </p>
            )}
            {card.transit && (
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">🚇 {card.transit}</p>
            )}
          </div>
          {card.id === null ? (
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              ▲ {card.score}
            </span>
          ) : (
            <VoteControl
              score={card.score}
              myVote={card.myVote}
              onVote={(value) => handleVote(card, value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
