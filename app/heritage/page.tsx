import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Heritage — Khirka",
  description: "History, architecture, places, objects and archives.",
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
    title: "The Lodge in the Cotswolds: A Forgotten Corner of British Islam",
    dek: "In a farmhouse outside Stroud, a small circle of English converts kept a Sufi order alive for half a century, almost unnoticed.",
    by: "By Theo Ransome",
    meta: "20 August 2026 · 12 min read",
    href: "/#heritage-cotswolds-khanqah",
    art: "lodge" as const,
  },
  {
    title: "The Seaside Mosque Nobody Photographs",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/heritage",
    art: "seaside" as const,
  },
  {
    title: "A Short History of British Converts to Islam",
    dek: "More on this soon. Check back shortly.",
    by: "Khirka",
    meta: "",
    href: "/heritage",
    art: "stars" as const,
  },
];

export default function HeritagePage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active="heritage" />
          <div className="min-w-0">
            <p className={kicker}>Heritage</p>
            <h1
              aria-label="The buildings and histories that outlast us"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="The buildings and" />
              <HoverLine text="histories that" />
              <HoverLine text="outlast us" />
            </h1>
            <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              History, architecture, places, objects and archives.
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
                  <p className={`${kicker} mt-4`}>Heritage</p>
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

function PieceArt({ kind, label }: { kind: "lodge" | "seaside" | "stars"; label: string }) {
  if (kind === "lodge") return <LodgeArt label={label} />;
  if (kind === "seaside") return <SeasideArt label={label} />;
  return <StarsArt label={label} />;
}

function DotGround({ id, ink = "#0E0E0E" }: { id: string; ink?: string }) {
  return (
    <pattern id={id} width="11" height="11" patternUnits="userSpaceOnUse">
      <circle cx="5.5" cy="5.5" r="1.7" fill={ink} opacity="0.13" />
    </pattern>
  );
}

function LodgeArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <DotGround id="he-lodge" />
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      <circle cx="400" cy="250" r="160" fill="#A6342A" />
      <path d="M0 470 Q200 380 400 440 T800 410 V600 H0Z" fill="#CFC4AE" />
      <rect x="293.75" y="389.5" width="172.5" height="80.5" fill="#0E0E0E" />
      <path d="M308.7 389.5 A71.3 74.865 0 0 1 451.3 389.5Z" fill="#0E0E0E" />
      <rect x="482.35" y="251.5" width="23" height="218.5" fill="#0E0E0E" />
      <path d="M477.75 251.5 L493.85 214.7 L509.95 251.5Z" fill="#0E0E0E" />
      <path d="M363.9 442.4 a16.1 16.1 0 0 1 32.2 0 v27.6 h-32.2Z" fill="#F4EFE4" />
      <circle cx="380" cy="289.3" r="12.65" fill="#A6342A" />
      <circle cx="385.75" cy="285.9" r="10.35" fill="#F4EFE4" />
      <path d="M0 520 Q240 460 480 510 T800 490 V600 H0Z" fill="#0E0E0E" />
      <rect width="800" height="600" fill="url(#he-lodge)" />
    </svg>
  );
}

function SeasideArt({ label }: { label: string }) {
  const bands = [
    { y: 400, h: 12 },
    { y: 426, h: 14 },
    { y: 452, h: 16 },
    { y: 478, h: 18 },
    { y: 504, h: 20 },
    { y: 530, h: 22 },
    { y: 556, h: 24 },
    { y: 582, h: 26 },
  ];

  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <DotGround id="he-sea" />
      </defs>
      <rect width="800" height="600" fill="#F4EFE4" />
      <circle cx="400" cy="270" r="170" fill="#A6342A" />
      <rect x="325" y="330" width="150" height="70" fill="#0E0E0E" />
      <path d="M338 330 A62 65.1 0 0 1 462 330Z" fill="#0E0E0E" />
      <rect x="489" y="210" width="20" height="190" fill="#0E0E0E" />
      <path d="M485 210 L499 178 L513 210Z" fill="#0E0E0E" />
      <path d="M386 376 a14 14 0 0 1 28 0 v24 h-28Z" fill="#F4EFE4" />
      <circle cx="400" cy="242.9" r="11" fill="#A6342A" />
      <circle cx="405" cy="239.9" r="9" fill="#F4EFE4" />
      {bands.map((band) => (
        <rect key={band.y} x="0" y={band.y} width="800" height={band.h} fill="#0E0E0E" />
      ))}
      <rect width="800" height="600" fill="url(#he-sea)" />
    </svg>
  );
}

const STAR = [
  [59.1, 24.5],
  [21.2, 21.2],
  [24.5, 59.1],
  [0, 30],
  [-24.5, 59.1],
  [-21.2, 21.2],
  [-59.1, 24.5],
  [-30, 0],
  [-59.1, -24.5],
  [-21.2, -21.2],
  [-24.5, -59.1],
  [0, -30],
  [24.5, -59.1],
  [21.2, -21.2],
  [59.1, -24.5],
  [30, 0],
];

function starPath(cx: number, cy: number, scale = 1) {
  return (
    STAR.map(
      ([x, y], index) =>
        `${index === 0 ? "M" : "L"}${(cx + x * scale).toFixed(1)} ${(cy + y * scale).toFixed(1)}`,
    ).join(" ") + "Z"
  );
}

function StarsArt({ label }: { label: string }) {
  const tiles = Array.from({ length: 6 }, (_, row) => {
    const y = -90 + row * 140;
    const x0 = row % 2 === 0 ? -10 : -80;
    const redColumn = (2 - (row % 3) + 3) % 3;
    return Array.from({ length: 8 }, (_, column) => ({
      key: `${row}-${column}`,
      d: starPath(x0 + column * 140, y),
      fill: column % 3 === redColumn ? "#A6342A" : "#0E0E0E",
    }));
  }).flat();

  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="aspect-[4/3] h-auto w-full">
      <defs>
        <DotGround id="he-stars" />
      </defs>
      <rect width="800" height="600" fill="#E6DDCB" />
      {tiles.map((tile) => (
        <path key={tile.key} d={tile.d} fill={tile.fill} />
      ))}
      <circle cx="400" cy="300" r="120" fill="#F4EFE4" />
      <path d={starPath(400, 300, 1.5)} fill="#A6342A" />
      <rect width="800" height="600" fill="url(#he-stars)" />
    </svg>
  );
}
