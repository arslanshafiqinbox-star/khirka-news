import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Books — Khirka",
  description:
    "Considered reviews, essays and conversations with authors on Sufism, Islam and British religious life.",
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
    title: "The Bezels of Wisdom, Reissued",
    dek: "A demanding, occasionally maddening text gets a translation patient enough to match it.",
    by: "By Sasha Lindqvist",
    meta: "5 September 2026 · 8 min read",
    href: "/#books-bezels-of-wisdom",
    art: "open" as const,
  },
  {
    title: "Rereading Al-Ghazali's Deliverance from Error",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/books",
    art: "stack" as const,
  },
  {
    title: "A Memoir of Leaving Extremism Behind",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/books",
    art: "arch" as const,
  },
];

export default function BooksPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="books" />
          <div className="min-w-0">
            <p className={kicker}>Books</p>
            <h1
              aria-label="Reviews and appreciations"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="Reviews and" />
              <HoverLine text="appreciations" />
            </h1>
            <p className="mt-5 max-w-[48ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Considered reviews, essays and conversations with authors on Sufism, Islam and British
              religious life.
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
                  <p className={`${kicker} mt-4`}>Books</p>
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

function PieceArt({ kind, label }: { kind: "open" | "stack" | "arch"; label: string }) {
  if (kind === "open") return <OpenBookArt label={label} />;
  if (kind === "stack") return <StackArt label={label} />;
  return <ArchArt label={label} />;
}

function OpenBookArt({ label }: { label: string }) {
  const lines = [280, 314, 348, 382, 416];
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="bk-open" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="400" cy="230" r="150" fill="#A6342A" />
      <path
        d="M400 250 Q300 200 150 230 V470 Q300 440 400 490Z"
        fill="#F4EFE4"
        stroke="#0E0E0E"
        strokeWidth="12"
      />
      <path
        d="M400 250 Q500 200 650 230 V470 Q500 440 400 490Z"
        fill="#F4EFE4"
        stroke="#0E0E0E"
        strokeWidth="12"
      />
      {lines.map((y) => (
        <path
          key={`l-${y}`}
          d={`M190 ${y} Q290 ${y - 18} 370 ${y + 12}`}
          fill="none"
          stroke="#0E0E0E"
          strokeWidth="5"
          opacity="0.7"
        />
      ))}
      {lines.map((y) => (
        <path
          key={`r-${y}`}
          d={`M430 ${y + 12} Q510 ${y - 18} 610 ${y}`}
          fill="none"
          stroke="#0E0E0E"
          strokeWidth="5"
          opacity="0.7"
        />
      ))}
      <rect width="800" height="600" fill="url(#bk-open)" />
    </svg>
  );
}

function StackArt({ label }: { label: string }) {
  const books = [
    { x: 226, y: 440, w: 330, fill: "#0E0E0E", line: 132, ink: "#F4EFE4" },
    { x: 255, y: 382, w: 308, fill: "#A6342A", line: 123.2, ink: "#F4EFE4" },
    { x: 248, y: 324, w: 286, fill: "#CFC4AE", line: 114.4, ink: "#0E0E0E" },
    { x: 277, y: 266, w: 264, fill: "#0E0E0E", line: 105.6, ink: "#F4EFE4" },
    { x: 270, y: 208, w: 242, fill: "#C9A15B", line: 96.8, ink: "#0E0E0E" },
  ];

  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="bk-stack" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#0E0E0E" opacity="0.13" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#F4EFE4" />
      <circle cx="400" cy="250" r="190" fill="#CFC4AE" />
      <rect x="0" y="480" width="800" height="120" fill="#0E0E0E" />
      {books.map((book) => (
        <g key={book.y}>
          <rect x={book.x} y={book.y} width={book.w} height="46" fill={book.fill} />
          <rect
            x={book.x + 18}
            y={book.y + 19}
            width={book.line}
            height="6"
            fill={book.ink}
            opacity="0.8"
          />
        </g>
      ))}
      <rect width="800" height="600" fill="url(#bk-stack)" />
    </svg>
  );
}

function ArchArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <pattern id="bk-arch" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="5.5" cy="5.5" r="1.7" fill="#F4EFE4" opacity="0.08" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#0E0E0E" />
      <path d="M300 520 V250 A100 100 0 0 1 500 250 V520Z" fill="#C9A15B" />
      <path d="M300 520 L500 520 L760 600 L40 600Z" fill="#C9A15B" opacity="0.55" />
      <path d="M382 520 v-70 a18 18 0 0 1 36 0 v70Z" fill="#0E0E0E" />
      <circle cx="400" cy="430" r="14" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#bk-arch)" />
    </svg>
  );
}
