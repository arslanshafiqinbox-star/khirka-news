import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Stewardship — Khirka",
  description:
    "Civic responsibility, community, the environment and charitable work, considered through contemporary British and Sufi perspectives.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";
const kicker =
  "text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase";
const byline =
  "text-[12px] font-semibold tracking-[0.12em] text-[#A6342A] uppercase";
const underline =
  "bg-[linear-gradient(#A6342A,#A6342A)] bg-size-[0%_4px] bg-bottom-left bg-no-repeat pb-[0.12em] transition-[background-size] duration-500 ease-[cubic-bezier(0.65,0,0.2,1)] hover:bg-size-[100%_4px] focus-visible:bg-size-[100%_4px]";

const PIECES = [
  {
    title: "Amanah: What We Owe the Places We Live",
    dek: "On the Islamic concept of trusteeship, and what it might ask of British Muslims (and everyone else) as neighbours, citizens, and custodians of a shared country.",
    by: "By Naomi Castellan",
    meta: "10 September 2026 · 10 min read",
    href: "/#stewardship-common-good",
    art: "land" as const,
  },
  {
    title: "The Mosques Running Britain's Quietest Food Banks",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/stewardship",
    art: "bowl" as const,
  },
  {
    title: "What Ramadan Teaches About Waste",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/stewardship",
    art: "bowl" as const,
  },
];

export default function StewardshipPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="stewardship" />
          <div className="min-w-0">
            <p className={kicker}>Stewardship</p>
            <h1
              aria-label="What we are responsible for"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="What we are" />
              <HoverLine text="responsible for" />
            </h1>
            <p className="mt-5 max-w-[52ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Civic responsibility, community, the environment and charitable work, considered through
              contemporary British and Sufi perspectives.
            </p>

            <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {PIECES.map((piece) => (
                <article key={piece.title}>
                  <Link
                    href={piece.href}
                    className="block overflow-hidden bg-[#E6DDCB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E0E0E]"
                  >
                    <PieceArt kind={piece.art} label={piece.title} />
                  </Link>
                  <p className={`${kicker} mt-4`}>Stewardship</p>
                  <h2 className="mt-2">
                    <Link
                      href={piece.href}
                      className={`${display} ${underline} inline text-[21px] leading-[1.25]`}
                    >
                      {piece.title}
                    </Link>
                  </h2>
                  <p className="mt-2 max-w-[36ch] text-[15px] leading-snug text-[#0E0E0E]/80">
                    {piece.dek}
                  </p>
                  <p className={`${byline} mt-3`}>{piece.by}</p>
                  {piece.meta ? (
                    <p className="mt-1.5 text-[12px] text-[#0E0E0E]/50">{piece.meta}</p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function HoverLine({ text }: { text: string }) {
  return (
    <span className="block">
      {text.split("").map((letter, index) =>
        letter === " " ? (
          <span key={index}> </span>
        ) : (
          <span
            key={index}
            className="inline-block transition-colors duration-200 hover:text-[#A6342A]"
          >
            {letter}
          </span>
        ),
      )}
    </span>
  );
}

function PieceArt({ kind, label }: { kind: "land" | "bowl"; label: string }) {
  if (kind === "land") return <LandArt label={label} />;
  return <BowlArt label={label} patternId={label} />;
}

function LandArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="st-land" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="400" cy="220" r="120" fill="#C9A15B" />
      <path d="M0 330 Q400 270 800 330 V600 H0Z" fill="#CFC4AE" />
      <path d="M0 378 Q400 318 800 378 V600 H0Z" fill="#A6342A" />
      <path d="M0 426 Q400 366 800 426 V600 H0Z" fill="#0E0E0E" />
      <path d="M0 474 Q400 414 800 474 V600 H0Z" fill="#F4EFE4" />
      <path d="M0 522 Q400 462 800 522 V600 H0Z" fill="#0E0E0E" />
      <rect x="586" y="200" width="14" height="110" fill="#0E0E0E" />
      <circle cx="593" cy="190" r="48" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#st-land)" />
    </svg>
  );
}

function BowlArt({ label, patternId }: { label: string; patternId: string }) {
  const id = `st-bowl-${patternId.replace(/\W/g, "")}`;
  const dates = [
    { cx: 300, cy: 306, rotate: -18 },
    { cx: 348, cy: 294, rotate: -9 },
    { cx: 396, cy: 306, rotate: 0 },
    { cx: 444, cy: 294, rotate: 9 },
    { cx: 492, cy: 306, rotate: 18 },
  ];

  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id={id} width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="400" cy="230" r="120" fill="#A6342A" />
      <circle cx="450" cy="200" r="104" fill="#E6DDCB" />
      <path d="M210 330 H590 A190 150 0 0 1 210 330Z" fill="#0E0E0E" />
      <rect x="190" y="316" width="420" height="20" fill="#0E0E0E" />
      {dates.map((date) => (
        <ellipse
          key={date.cx}
          cx={date.cx}
          cy={date.cy}
          rx="26"
          ry="15"
          fill="#C9A15B"
          transform={`rotate(${date.rotate} ${date.cx} 306)`}
        />
      ))}
      <rect width="800" height="600" fill={`url(#${id})`} />
    </svg>
  );
}
