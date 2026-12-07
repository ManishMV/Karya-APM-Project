import { useState } from "react";

const SEEN_KEY = "learnhub.introSeen.v1";

/** True until the intro has been closed once on this browser. */
export function introPending(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== "1";
  } catch {
    return true;
  }
}

export function markIntroSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* private mode: it simply shows again next time */
  }
}

const SECTIONS = [
  {
    heading: "Problem statement",
    body: "Before a new worker can do real transcription on Karya, she has to finish a training task. I wanted that training to be easy to get through, even for someone who's new to smartphones.",
  },
  {
    heading: "Solution",
    body: "So I built it around voice. She listens, practises on a few clips and gets instant feedback, then does 5 real clips that get checked within a day.",
  },
  {
    heading: "How I'd measure it",
    lines: [
      ["Primary metric", "how many of her first 5 real clips get accepted. Finishing training doesn't mean much if her first real work gets rejected."],
      ["Also tracking", "how many workers finish training, where they drop off, and how long it takes to reach the first real clip."],
      ["Guardrails", "faster training shouldn't cost quality. Accuracy should hold up in week 2, workers should still be active after 7 days, and clips should be reviewed within 24 hours."],
    ],
  },
] as { heading: string; body?: string; lines?: [string, string][] }[];

const TOOLS = [
  { name: "Claude Code", logo: "/logos/claude-code.svg" },
  { name: "ElevenLabs", logo: "/logos/elevenlabs.svg" },
  { name: "Sarvam", logo: "/logos/sarvam.svg" },
  { name: "Vercel", logo: "/logos/vercel.svg" },
];

/**
 * One overlapping logo circle. On hover or keyboard focus it lifts forward and shows its name.
 * If the logo file is missing, the circle shows the name's first letter instead.
 */
function Tool({ name, logo }: { name: string; logo: string }) {
  const [ok, setOk] = useState(true);
  return (
    <li
      tabIndex={0}
      aria-label={name}
      className="group relative -ml-3 outline-none first:ml-0 hover:z-10 focus-visible:z-10"
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-[0_2px_6px_rgba(9,17,32,.08),0_0_0_1px_rgba(9,17,32,.05)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.18] group-hover:shadow-[0_14px_24px_-6px_rgba(9,17,32,.28),0_0_0_1px_rgba(9,17,32,.06)] group-focus-visible:-translate-y-1.5 group-focus-visible:scale-[1.18] group-focus-visible:shadow-[0_0_0_3px_#175CD4]">
        {ok ? (
          <img src={logo} alt="" className="h-6 w-6" onError={() => setOk(false)} />
        ) : (
          <span className="text-[15px] font-semibold text-rv-ink">{name[0]}</span>
        )}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 -translate-y-1 whitespace-nowrap lg:bottom-full lg:top-auto lg:mb-3 lg:mt-0 lg:translate-y-1 rounded-md bg-rv-ink px-2 py-1 text-[12px] font-medium text-white opacity-0 transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        {name}
      </span>
    </li>
  );
}

const grid = {
  backgroundImage:
    "linear-gradient(#ECEDF0 1px, transparent 1px), linear-gradient(90deg, #ECEDF0 1px, transparent 1px)",
  backgroundSize: "48px 48px",
};

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-[100dvh] bg-rv-bg font-ui text-rv-ink" style={grid}>
      <header className="sticky top-0 z-20 h-[60px] border-b border-rv-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
          <span
            className="grid h-7 w-7 shrink-0 place-items-center bg-rv-ink text-white"
            aria-hidden
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
              <path d="M4 14h3v6H4zM17 14h3v6h-3z" fill="currentColor" />
            </svg>
          </span>
          <span className="text-[15px] text-rv-ink sm:text-[16px]">
            <span className="font-serif text-[19px] tracking-[-0.02em] sm:text-[21px]">
              Learn Hub
            </span>
            <span className="text-rv-mute"> · a concept for Karya</span>
          </span>
          <span className="ml-auto hidden text-[13px] text-rv-mute sm:inline">
            Not affiliated with Karya
          </span>
        </div>
      </header>

      <main className="px-0 py-0 sm:px-6 sm:py-10 lg:flex lg:min-h-[calc(100dvh-60px)] lg:items-center lg:py-[clamp(8px,1.5vh,24px)]">
        <article className="mx-auto w-full max-w-[1440px] border-rv-line bg-white px-5 py-8 sm:rounded-2xl sm:border sm:px-12 sm:py-12 lg:px-14 lg:py-[clamp(24px,5vh,48px)] sm:shadow-[0_1px_2px_rgba(9,17,32,.04),0_12px_32px_rgba(9,17,32,.06)]">
          {/* Desktop: title and button share the first row, so the whole intro fits one screen */}
          <div className="lg:flex lg:items-center lg:justify-between lg:gap-12">
          <h1 className="max-w-[860px] font-serif text-[32px] leading-[1.12] tracking-[-0.02em] sm:text-[40px] lg:max-w-[700px] lg:text-[38px]">
            Helping a new worker get through transcription training
          </h1>

          <div className="mt-6 flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5 lg:mt-0 lg:flex-col lg:items-end lg:gap-2">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[56px] items-center rounded-[10px] bg-brand px-7 text-[17px] font-semibold text-white transition-[transform,background] hover:bg-brand-dark active:scale-[.99] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              Start the walkthrough →
            </button>
            <span className="text-[13.5px] text-rv-mute">
              About 3 min · sound on
            </span>
          </div>
          </div>

          {/* Side by side on wide screens, so lines stay a comfortable length */}
          <div className="mt-10 border-t border-rv-line pt-2 lg:mt-[clamp(16px,3.5vh,32px)] lg:grid lg:grid-cols-[1fr_1fr_1.5fr] lg:gap-12 lg:pt-[clamp(16px,3.5vh,32px)]">
            {SECTIONS.map((s) => (
              <section key={s.heading} className="mt-8 lg:mt-0">
                <h2 className="text-[17px] font-semibold sm:text-[18px]">
                  {s.heading}
                </h2>
                {s.body && (
                  <p className="mt-2 text-[15.5px] leading-[1.65] text-rv-ink/80 sm:text-[16px] lg:text-[15px] lg:leading-[1.6]">
                    {s.body}
                  </p>
                )}
                {s.lines && (
                  <ul className="mt-2 space-y-2.5 lg:space-y-2">
                    {s.lines.map(([label, text]) => (
                      <li key={label} className="text-[15.5px] leading-[1.65] text-rv-ink/80 sm:text-[16px] lg:text-[15px] lg:leading-[1.6]">
                        <span className="font-medium text-rv-ink">{label}:</span> {text}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-rv-line pt-6 lg:mt-[clamp(16px,3vh,28px)] lg:flex lg:items-center lg:justify-between lg:gap-10 lg:pt-[clamp(14px,2.5vh,24px)]">
            <section className="lg:flex lg:items-center lg:gap-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-rv-mute">
                Built with
              </h2>
              <ul className="mt-4 flex items-center pl-1 lg:mt-0">
                {TOOLS.map((t) => (
                  <Tool key={t.name} {...t} />
                ))}
              </ul>
            </section>

            <footer className="mt-8 text-[13px] text-rv-mute lg:mt-0">
              Manish M V ·{" "}
              <a
                href="https://manishmv-portfolio.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-rv-line underline-offset-4 hover:text-rv-ink"
              >
                Portfolio
              </a>{" "}
              ·{" "}
              <a
                href="https://www.linkedin.com/in/manishmv"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-rv-line underline-offset-4 hover:text-rv-ink"
              >
                LinkedIn
              </a>
            </footer>
          </div>

          <p className="mt-6 text-[13px] text-rv-mute sm:hidden">
            Not affiliated with Karya
          </p>
        </article>
      </main>
    </div>
  );
}

/** "About this project" link for the top bar and the mobile notes sheet. */
export function AboutLink({
  onClick,
  className = "",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-[13px] font-medium text-rv-blue underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rv-blue ${className}`}
    >
      About this project
    </button>
  );
}
