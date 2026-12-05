import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import { listArticleCards } from "@/lib/articles";
import { getLink } from "@/lib/links";

type PageProps = { params: Promise<{ id: string }> };

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";
const kicker = "text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase";
const byline = "text-[12px] font-semibold tracking-[0.12em] text-[#A6342A] uppercase";
const underline =
  "bg-[linear-gradient(#A6342A,#A6342A)] bg-size-[0%_4px] bg-bottom-left bg-no-repeat pb-[0.12em] transition-[background-size] duration-500 ease-[cubic-bezier(0.65,0,0.2,1)] hover:bg-size-[100%_4px] focus-visible:bg-size-[100%_4px]";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const link = await getLink(id);
  if (!link) return { title: "Khirka" };
  return {
    title: `${link.heading} — Khirka`,
    description: link.sub_heading || link.heading,
  };
}

export default async function SectionPage({ params }: PageProps) {
  const { id } = await params;
  const link = await getLink(id);
  if (!link) notFound();
  const articles = await listArticleCards(link.id);

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active={link.id} />
          <div className="min-w-0">
            <p className={kicker}>{link.name}</p>
            <h1 aria-label={link.heading} className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}>
              {headingLines(link.heading).map((line, index) => (
                <HoverLine key={`${line}-${index}`} text={line} />
              ))}
            </h1>
            {link.sub_heading ? (
              <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
                {link.sub_heading}
              </p>
            ) : null}

            {articles.length ? (
              <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                {articles.map((article) => {
                  const href = `/section/${link.id}/${article.id}`;
                  const meta = [formatDate(article.date), article.time_to_read].filter(Boolean).join(" · ");
                  return (
                    <article key={article.id}>
                      <Link
                        href={href}
                        className="block aspect-square overflow-hidden bg-[#E6DDCB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E0E0E]"
                      >
                        {article.image_url ? (
                          <img src={article.image_url} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </Link>
                      <p className={`${kicker} mt-4`}>{link.name}</p>
                      <h2 className="mt-2">
                        <Link href={href} className={`${display} ${underline} inline text-[21px] leading-[1.25]`}>
                          {article.heading}
                        </Link>
                      </h2>
                      {article.sub_heading ? (
                        <p className="mt-2 max-w-[36ch] text-[15px] leading-snug text-[#0E0E0E]/80">{article.sub_heading}</p>
                      ) : null}
                      {article.author ? <p className={`${byline} mt-3`}>{article.author}</p> : null}
                      {meta ? <p className="mt-1.5 text-[12px] text-[#0E0E0E]/50">{meta}</p> : null}
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-14 text-[15px] text-[#0E0E0E]/60">No articles in this section yet.</p>
            )}
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function headingLines(text: string) {
  const manual = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (manual.length > 1) return manual;

  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && next.length > 17) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

function HoverLine({ text }: { text: string }) {
  return (
    <span className="block">
      {text.split("").map((letter, index) =>
        letter === " " ? (
          <span key={index}> </span>
        ) : (
          <span key={index} className="inline-block transition-colors duration-200 hover:text-[#A6342A]">
            {letter}
          </span>
        ),
      )}
    </span>
  );
}

function formatDate(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
