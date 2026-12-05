import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Interviews — Khirka",
  description:
    "Thinkers, writers, artists, academics and Sufi teachers in conversation on faith, belonging, and public life.",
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
    title: "The Heart Before the Argument",
    dek: "A British-born imam on raising a congregation that argues less and listens more: to its own young people, and to its neighbours.",
    by: "Interview by Layla Marsh",
    meta: "2 September 2026 · 13 min read",
    href: "/#interview-shaykh-ridwan",
    art: "heart" as const,
  },
  {
    title: "A Conversation with a Prison Chaplain on Deradicalisation",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/interviews",
    art: "arch" as const,
  },
  {
    title: "Talking Interfaith Work with a Vicar and an Imam, Together",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/interviews",
    art: "domes" as const,
  },
];

export default function InterviewsPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="interviews" />
          <div className="min-w-0">
            <p className={kicker}>Interviews</p>
            <h1
              aria-label="Conversations with people worth listening to"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="Conversations" />
              <HoverLine text="with people worth" />
              <HoverLine text="listening to" />
            </h1>
            <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Thinkers, writers, artists, academics and Sufi teachers in
              conversation on faith, belonging, and public life.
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
                  <p className={`${kicker} mt-4`}>Interviews</p>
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

function PieceArt({ kind, label }: { kind: "heart" | "arch" | "domes"; label: string }) {
  if (kind === "heart") return <HeartArt label={label} />;
  if (kind === "arch") return <ArchArt label={label} />;
  return <DomesArt label={label} />;
}

function HeartArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="iv-heart" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="330" cy="290" r="150" fill="#0E0E0E" />
      <circle cx="470" cy="290" r="150" fill="#A6342A" style={{ mixBlendMode: "multiply" }} />
      <rect x="250" y="250" width="60" height="8" fill="#F4EFE4" />
      <rect x="250" y="276" width="50" height="8" fill="#F4EFE4" />
      <rect x="250" y="302" width="40" height="8" fill="#F4EFE4" />
      <rect x="490" y="276" width="60" height="8" fill="#F4EFE4" />
      <rect x="500" y="302" width="50" height="8" fill="#F4EFE4" />
      <rect x="510" y="328" width="40" height="8" fill="#F4EFE4" />
      <rect width="800" height="600" fill="url(#iv-heart)" />
    </svg>
  );
}

function ArchArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="iv-arch" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#F4EFE4" opacity="0.08" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#0E0E0E" />
      <path d="M300 520 V250 A100 100 0 0 1 500 250 V520Z" fill="#C9A15B" />
      <path d="M300 520 L500 520 L760 600 L40 600Z" fill="#C9A15B" opacity="0.55" />
      <path d="M382 520 v-70 a18 18 0 0 1 36 0 v70Z" fill="#0E0E0E" />
      <circle cx="400" cy="430" r="14" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#iv-arch)" />
    </svg>
  );
}

function DomesArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="iv-domes" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <rect x="0" y="470" width="800" height="130" fill="#0E0E0E" />
      <path d="M180 470 V260 Q180 120 300 90 Q420 120 420 260 V470Z" fill="#0E0E0E" />
      <path d="M380 470 V280 A140 140 0 0 1 660 280 V470Z" fill="#A6342A" style={{ mixBlendMode: "multiply" }} />
      <rect x="292" y="40" width="16" height="60" fill="#0E0E0E" />
      <rect x="276" y="56" width="48" height="12" fill="#0E0E0E" />
      <circle cx="520" cy="118" r="14" fill="#A6342A" />
      <circle cx="526" cy="113" r="11" fill="#E6DDCB" />
      <rect width="800" height="600" fill="url(#iv-domes)" />
    </svg>
  );
}
