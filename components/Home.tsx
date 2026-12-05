import Link from "next/link";
import SectionNav from "@/components/SectionNav";
import ShopBand from "@/components/ShopBand";
import SupportBand from "@/components/SupportBand";
import { listArticles, type ArticleRecord } from "@/lib/articles";

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";
const dek =
  "font-[family-name:var(--font-hero-serif)] font-normal italic leading-snug text-[#0E0E0E]/75";
const kicker =
  "text-[11px] font-semibold tracking-[0.16em] text-[#A6342A] uppercase";
const byline =
  "text-[12px] font-semibold tracking-[0.12em] text-[#A6342A] uppercase";
const underline =
  "bg-[linear-gradient(#A6342A,#A6342A)] bg-size-[0%_4px] bg-bottom-left bg-no-repeat pb-[0.12em] transition-[background-size] duration-500 ease-[cubic-bezier(0.65,0,0.2,1)] hover:bg-size-[100%_4px] focus-visible:bg-size-[100%_4px] group-hover:bg-size-[100%_4px]";

type HomeStory = {
  id: string;
  href: string;
  section: string;
  title: string;
  dek: string;
  by: string;
  date: string;
  meta: string;
  image: string;
};

export default async function Home() {
  const articles = await listArticles();
  const { recent, older } = splitByAge(articles);
  const [lead, ...side] = recent.map(toStory);
  const archive = older.map(toStory);

  return (
    <div className="px-5 pt-8 pb-20 text-[#0E0E0E] sm:px-8 lg:px-10 lg:pt-10">
      <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-12">
        <SectionNav />

        <div className="min-w-0">
          <p
            aria-label="Khirka"
            className={`${display} text-[clamp(4.75rem,11vw,10.75rem)] leading-none`}
          >
            {"Khirka".split("").map((letter, index) => (
              <span
                key={index}
                aria-hidden
                className="inline-block transition-colors duration-200 hover:text-[#A6342A]"
              >
                {letter}
              </span>
            ))}
          </p>
          <p className="mt-5 inline-block border border-[#A6342A] px-2.5 py-[5px] text-[11px] font-medium tracking-[0.28em] text-[#A6342A] uppercase">
            Est. 2026
          </p>

          <div
            className={`mt-14 grid grid-cols-1 items-start gap-x-10 xl:mt-16 ${
              side.length ? "xl:grid-cols-[minmax(0,1.45fr)_minmax(250px,340px)] xl:gap-x-12" : ""
            }`}
          >
            <div className="min-w-0">
              {lead ? (
              <article>
                <p className={kicker}>{lead.section}</p>
                <h1 className="mt-3">
                  <Link
                    href={lead.href}
                    className={`${display} ${underline} inline text-[clamp(2.35rem,9vw,4.85rem)] xl:text-[clamp(3rem,4.5vw,4.85rem)]`}
                  >
                    {lead.title}
                  </Link>
                </h1>
                {lead.dek ? (
                  <p className={`${dek} mt-5 max-w-[42ch] text-[18px] sm:text-[19px]`}>{lead.dek}</p>
                ) : null}
                {lead.by ? <p className={`${byline} mt-5`}>{lead.by}</p> : null}
                {lead.meta ? (
                  <p className="mt-1.5 text-[12px] tracking-[0.02em] text-[#0E0E0E]/50">{lead.meta}</p>
                ) : null}
                <Link
                  href={lead.href}
                  className="mt-6 block overflow-hidden bg-[#E6DDCB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E0E0E]"
                >
                  {lead.image ? (
                    <img src={lead.image} alt="" className="aspect-[4/3] h-auto w-full object-cover" />
                  ) : (
                    <LeadArt title={lead.title} />
                  )}
                </Link>
              </article>
              ) : null}

              {archive.length ? (
              <section id="archive" aria-label="Archive" className="mt-16">
                <h2
                  className={`${display} border-b-2 border-[#0E0E0E] pb-2.5 text-[25px]`}
                >
                  Archive
                </h2>
                <ul>
                  {archive.map((item, index) => (
                    <li
                      key={item.id}
                      className="group scroll-mt-24 border-b border-[#0E0E0E]/15"
                    >
                      <Link
                        href={item.href}
                        className="relative isolate grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 px-3 py-5 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[#0E0E0E] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.2,1)] group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:transition-none"
                        />
                        <span
                          className={`${display} inline-block origin-center text-[22px] text-[#A6342A] transition-[color,transform] duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:scale-125 group-hover:-rotate-6 group-hover:text-[#E0574A] group-focus-within:scale-125 group-focus-within:-rotate-6 group-focus-within:text-[#E0574A] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>
                          <span
                            className={`${display} block text-[22px] leading-[1.15] transition-colors duration-300 group-hover:text-[#F4EFE4] group-focus-within:text-[#F4EFE4]`}
                          >
                            {item.title}
                          </span>
                          <span className="mt-1.5 block text-[13px] text-[#0E0E0E]/70 transition-colors duration-300 group-hover:text-[#F4EFE4] group-focus-within:text-[#F4EFE4]">
                            <span
                              className={`${kicker} mr-2 transition-colors duration-300 group-hover:text-[#E0574A] group-focus-within:text-[#E0574A]`}
                            >
                              {item.section}
                            </span>
                            {item.by}
                          </span>
                        </span>
                        <span className="col-start-2 text-[12px] text-[#0E0E0E]/50 transition-colors duration-300 group-hover:text-[#F4EFE4] group-focus-within:text-[#F4EFE4] sm:col-start-auto">
                          {item.date}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              ) : null}
            </div>

            {side.length ? (
            <aside
              aria-label="More stories"
              className="border-t border-[#0E0E0E]/15 pt-8 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8"
            >
              {side.map((item, index) => (
                <article
                  key={item.id}
                  className={
                    index === side.length - 1
                      ? ""
                      : "mb-6 border-b border-[#0E0E0E]/15 pb-6"
                  }
                >
                  <p className={kicker}>{item.section}</p>
                  <h2 className="mt-2">
                    <Link
                      href={item.href}
                      className={`${display} ${underline} inline text-[22px] leading-[1.2] xl:text-[24px]`}
                    >
                      {item.title}
                    </Link>
                  </h2>
                  {item.dek ? <p className={`${dek} mt-2.5 text-[14.5px]`}>{item.dek}</p> : null}
                  {item.by ? <p className={`${byline} mt-3`}>{item.by}</p> : null}
                </article>
              ))}
            </aside>
            ) : null}
          </div>
          <ShopBand />
          <SupportBand />
        </div>
      </div>
    </div>
  );
}

function splitByAge(articles: ArticleRecord[]) {
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 30);
  const recent: ArticleRecord[] = [];
  const older: ArticleRecord[] = [];
  for (const article of articles) {
    const day = parseDay(article.date);
    if (day && day >= cutoff) recent.push(article);
    else older.push(article);
  }
  return { recent, older };
}

function toStory(article: ArticleRecord): HomeStory {
  const reading = article.time_to_read
    ? /read/i.test(article.time_to_read)
      ? article.time_to_read
      : `${article.time_to_read} read`
    : "";
  const date = formatDate(article.date);
  return {
    id: article.id,
    href: `/section/${article.link_id}/${article.id}`,
    section: article.link,
    title: article.heading,
    dek: article.speaker_info || article.sub_heading,
    by: article.author,
    date,
    meta: [reading, date].filter(Boolean).join(" · "),
    image: article.image_url,
  };
}

function parseDay(value: string) {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(value: string) {
  const parsed = parseDay(value);
  if (!parsed) return "";
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function LeadArt({ title }: { title: string }) {
  return (
    <svg
      viewBox="0 0 800 600"
      role="img"
      aria-label={title}
      className="aspect-[4/3] h-auto w-full"
    >
      <defs>
        <pattern id="lead-dots" width="11" height="11" patternUnits="userSpaceOnUse">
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
      <rect width="800" height="600" fill="url(#lead-dots)" />
    </svg>
  );
}
