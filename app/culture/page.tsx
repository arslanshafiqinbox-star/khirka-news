import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Culture — Khirka",
  description: "Poetry, art, architecture, music, food and film, and the space where traditions meet.",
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
    title: "Rumi in Translation: What We Gain, and What We Lose",
    dek: "English readers have never had more Rumi to choose from. What gets carried across, and what quietly disappears in the crossing.",
    by: "By Farah Whitcombe",
    meta: "30 August 2026 · 9 min read",
    href: "/#culture-rumi-in-translation",
    art: "rings" as const,
  },
  {
    title: "The Calligraphers Keeping a Dying Craft Alive in Birmingham",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/culture",
    art: "print" as const,
  },
  {
    title: "What British Qawwali Nights Owe to the Mosque Next Door",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/culture",
    art: "arches" as const,
  },
];

export default function CulturePage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="culture" />
          <div className="min-w-0">
            <p className={kicker}>Culture</p>
            <h1
              aria-label="Art, literature and contemporary life"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="Art, literature and" />
              <HoverLine text="contemporary life" />
            </h1>
            <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Poetry, art, architecture, music, food and film, and the space where traditions meet.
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
                  <p className={`${kicker} mt-4`}>Culture</p>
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

function PieceArt({ kind, label }: { kind: "rings" | "print" | "arches"; label: string }) {
  if (kind === "rings") return <RingsArt label={label} />;
  if (kind === "print") return <PrintArt label={label} />;
  return <ArchesArt label={label} />;
}

function RingsArt({ label }: { label: string }) {
  const rings = [250, 216, 182, 148, 114, 80, 46];
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cu-rings" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#F4EFE4" />
      {rings.map((radius, index) => (
        <circle
          key={radius}
          cx="400"
          cy="300"
          r={radius}
          fill="none"
          stroke={index % 2 === 0 ? "#0E0E0E" : "#A6342A"}
          strokeWidth="16"
        />
      ))}
      <circle cx="400" cy="300" r="16" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#cu-rings)" />
    </svg>
  );
}

function PrintArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cu-print" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <rect x="250" y="90" width="300" height="420" fill="#0E0E0E" />
      <rect x="272" y="112" width="256" height="376" fill="#F4EFE4" />
      <text
        x="400"
        y="345"
        textAnchor="middle"
        fontFamily="var(--font-arabic), sans-serif"
        fontSize="150"
        fontWeight="600"
        fill="#A6342A"
      >
        نور
      </text>
      <rect x="340" y="420" width="120" height="3" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#cu-print)" />
    </svg>
  );
}

function ArchesArt({ label }: { label: string }) {
  const arcs = Array.from({ length: 10 }, (_, index) => ({
    radius: 60 + index * 46,
    color: index % 3 === 0 ? "#A6342A" : "#C9A15B",
    opacity: 1 - index * 0.07,
  }));

  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="cu-arches" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#F4EFE4" opacity="0.07" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#0E0E0E" />
      {arcs.map((arc) => (
        <path
          key={arc.radius}
          d={`M${400 - arc.radius} 470 A${arc.radius} ${arc.radius} 0 0 1 ${400 + arc.radius} 470`}
          fill="none"
          stroke={arc.color}
          strokeWidth="14"
          opacity={arc.opacity}
        />
      ))}
      <circle cx="400" cy="470" r="34" fill="#A6342A" />
      <rect x="0" y="470" width="800" height="130" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#cu-arches)" />
    </svg>
  );
}
