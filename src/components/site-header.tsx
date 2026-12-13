import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HeaderNav, HeaderSignIn } from "@/components/header-nav";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let avatarUrl: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .single();
    avatarUrl = profile?.avatar_url ?? null;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-6 px-6 py-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            className="h-8 w-8 shrink-0 transition-transform group-hover:scale-105"
          >
            <clipPath id="free-nyc-logo-clip">
              <circle cx="16" cy="16" r="16" />
            </clipPath>
            <circle cx="16" cy="16" r="16" className="fill-zinc-900 dark:fill-zinc-100" />
            <g clipPath="url(#free-nyc-logo-clip)" className="fill-white dark:fill-zinc-900">
              <rect x="3" y="19" width="4" height="14" />
              <rect x="8" y="15" width="3.5" height="18" />
              <path d="M12.5 33V12.5h1V10.5h1V8.5h.8L15.5 4l.2 4.5h.8v2h1v2h1V33z" />
              <rect x="19.5" y="14" width="3.5" height="19" />
              <rect x="24" y="18" width="5" height="15" />
            </g>
            <circle cx="24" cy="8.5" r="1.8" className="fill-yellow-400" />
          </svg>
          <span className="hidden text-base font-semibold tracking-tight text-zinc-900 sm:inline dark:text-zinc-50">
            Free NYC
          </span>
        </Link>

        {user && <HeaderNav />}

        <div className="ml-auto">
          {user ? (
            <Link href="/profile" aria-label="Profile" className="block shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  avatarUrl ??
                  `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                    user.email ?? "U"
                  )}`
                }
                alt="Your profile"
                className="h-9 w-9 rounded-full border border-zinc-200 object-cover transition-shadow hover:ring-2 hover:ring-zinc-300 dark:border-zinc-700 dark:hover:ring-zinc-600"
              />
            </Link>
          ) : (
            <HeaderSignIn />
          )}
        </div>
      </div>
    </header>
  );
}
