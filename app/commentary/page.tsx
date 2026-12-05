import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Commentary — Khirka",
  description: "Popular debates and the unexpected corners of contemporary life.",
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
    title: "The Discourse Doesn't Care What You Actually Said",
    dek: "A short case for reading the whole thread before you respond to it, and why almost no one does.",
    by: "By Imran Coates",
    meta: "12 September 2026 · 7 min read",
    href: "/#commentary-discourse-machine",
    art: "bars" as const,
  },
  {
    title: "What “Between the Prayers” Gets Right About Faith in Modern Britain",
    dek: "A close listen to a podcast that talks to ordinary British Muslims about the unglamorous texture of daily practice.",
    by: "By Imran Coates",
    meta: "27 August 2026 · 8 min read",
    href: "/#podcast-between-the-prayers",
    art: "mic" as const,
  },
  {
    title: "Why Everyone Is Quoting the Same Six Philosophers Badly",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/commentary",
    art: "temple" as const,
  },
];

export default function CommentaryPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="commentary" />
          <div className="min-w-0">
            <p className={kicker}>Commentary</p>
            <h1
              aria-label="Sharp takes on the debates everyone's having"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="Sharp takes on the" />
              <HoverLine text="debates everyone's" />
              <HoverLine text="having" />
            </h1>
            <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Popular debates and the unexpected corners of contemporary life.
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
                  <p className={`${kicker} mt-4`}>Commentary</p>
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

function PieceArt({ kind, label }: { kind: "bars" | "mic" | "temple"; label: string }) {
  if (kind === "bars") return <BarsArt label={label} />;
  if (kind === "mic") return <MicArt label={label} />;
  return <TempleArt label={label} />;
}

function BarsArt({ label }: { label: string }) {
  const bars = [390, 310, 240, 170, 110, 210, 140, 70, 170, 260, 190, 300, 360, 410];
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cy-bars" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#F4EFE4" />
      <rect x="0" y="470" width="800" height="130" fill="#0E0E0E" />
      {bars.map((top, index) => (
        <rect
          key={index}
          x={120 + index * 41}
          y={top}
          width="26"
          height={470 - top}
          fill={index === 3 || index === 7 ? "#A6342A" : "#0E0E0E"}
        />
      ))}
      <rect width="800" height="600" fill="url(#cy-bars)" />
    </svg>
  );
}

function MicArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cy-mic" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="400" cy="300" r="210" fill="#A6342A" />
      <rect x="345" y="130" width="110" height="200" rx="55" fill="#0E0E0E" />
      <rect x="355" y="170" width="90" height="6" fill="#CFC4AE" />
      <rect x="355" y="194" width="90" height="6" fill="#CFC4AE" />
      <rect x="355" y="218" width="90" height="6" fill="#CFC4AE" />
      <rect x="355" y="242" width="90" height="6" fill="#CFC4AE" />
      <rect x="355" y="266" width="90" height="6" fill="#CFC4AE" />
      <path d="M305 270 v40 a95 95 0 0 0 190 0 v-40" fill="none" stroke="#0E0E0E" strokeWidth="16" />
      <rect x="392" y="405" width="16" height="70" fill="#0E0E0E" />
      <rect x="330" y="470" width="140" height="16" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#cy-mic)" />
    </svg>
  );
}

function TempleArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cy-temple" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#F4EFE4" />
      <path d="M120 170 L400 70 L680 170Z" fill="#0E0E0E" />
      <rect x="120" y="170" width="560" height="22" fill="#0E0E0E" />
      <rect x="100" y="470" width="600" height="30" fill="#0E0E0E" />
      {[150, 244, 338, 432, 526, 620].map((x, index) => (
        <rect key={x} x={x} y="200" width="44" height="262" fill={index === 2 ? "#A6342A" : "#0E0E0E"} />
      ))}
      <rect width="800" height="600" fill="url(#cy-temple)" />
    </svg>
  );
}
