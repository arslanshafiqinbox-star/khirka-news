import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import { cookies } from "next/headers";
import { getArticle } from "@/lib/articles";
import { isModerator, listArticleComments, VOTER_COOKIE } from "@/lib/comments";
import { getLink } from "@/lib/links";
import { sanitizeRichHtml } from "@/lib/rich-html";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";
import Comments from "./comments";
import ArticleFinish from "./finish";

type PageProps = { params: Promise<{ id: string; articleId: string }> };

const essay =
  "text-[18px] leading-[1.85] text-[#0E0E0E] [&_a]:underline [&_h2]:mt-9 [&_h2]:mb-4 [&_h2]:font-[family-name:var(--font-anton)] [&_h2]:text-[25px] [&_h2]:leading-[0.95] [&_h2]:font-normal [&_h2]:uppercase [&_ol]:mb-[22px] [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-[22px] [&_ul]:mb-[22px] [&_ul]:list-disc [&_ul]:pl-5";
const dropCapMark = "float-left inline-flex items-start gap-[4px] pt-[8px] pr-[12px] text-[#A6342A]";
const dropLetterMark = "[font-family:'Anton',Impact,sans-serif] text-[78px] leading-[.8]";
const dropQuoteMark =
  "font-[family-name:var(--font-fraunces)] text-[62px] leading-[.8] font-bold not-italic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { articleId } = await params;
  const article = await getArticle(articleId);
  if (!article) return { title: "Khirka" };
  return {
    title: `${article.heading} — Khirka`,
    description: article.sub_heading || article.heading,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { id, articleId } = await params;
  const [link, article, userId] = await Promise.all([getLink(id), getArticle(articleId), sessionUserId()]);
  if (!link || !article || article.link_id !== link.id) notFound();
  const record = userId ? await findUserRecordById(userId) : null;
  const voter = (await cookies()).get(VOTER_COOKIE)?.value ?? "";
  const comments = await listArticleComments(article.id, {
    userId: record?._id.toHexString() ?? null,
    moderate: isModerator(record?.role),
    voterKey: record?._id
      ? `user:${record._id.toHexString()}`
      : /^[a-f0-9]{32}$/i.test(voter)
        ? `guest:${voter}`
        : null,
  });

  const primary = withDropCap(sanitizeRichHtml(article.primary_text));
  const secondary = withDropCap(sanitizeRichHtml(article.secondary_text));
  const reading = article.time_to_read
    ? /read/i.test(article.time_to_read)
      ? article.time_to_read
      : `${article.time_to_read} read`
    : "";
  const meta = [formatDate(article.date), reading].filter(Boolean).join(" · ");
  const quote = article.message.trim();
  const quoted = /^[“"]/.test(quote) ? quote : `“${quote}”`;

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-6 pb-24 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav active={link.id} />
          <div className="min-w-0 w-full">
            <p className="text-[11px] tracking-[0.2em] text-[#0E0E0E]/45 uppercase">
              <Link href="/" className="hover:text-[#A6342A]">
                Khirka
              </Link>
              <span> / </span>
              <Link href={`/section/${link.id}`} className="hover:text-[#A6342A]">
                {link.name}
              </Link>
            </p>

            <header className="mt-7 max-w-[900px]">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">{link.name}</p>
              <h1
                aria-label={article.heading}
                className="mt-4 mb-[22px] font-[family-name:var(--font-anton)] text-[clamp(46px,6.4vw,88px)] leading-[0.88] font-normal tracking-[0.01em] uppercase"
              >
                {article.heading}
              </h1>
              {article.sub_heading ? (
                <p className="mb-3 font-[family-name:var(--font-fraunces)] text-[17px] leading-[1.45] italic text-[#0E0E0E]/70">
                  {article.sub_heading}
                </p>
              ) : null}
              {article.speaker_info ? (
                <p className="font-[family-name:var(--font-fraunces)] text-[21px] leading-[1.5] italic text-[#0E0E0E]/75">
                  {article.speaker_info}
                </p>
              ) : null}
              <div className="mt-5 border-t-2 border-[#0E0E0E] pt-4">
                {article.author ? (
                  <p className="text-[11px] font-medium tracking-[0.14em] text-[#A6342A] uppercase">{article.author}</p>
                ) : null}
                {meta ? <p className="mt-1 text-[12px] tracking-[0.04em] text-[#0E0E0E]/50">{meta}</p> : null}
              </div>
            </header>

            {article.image_url ? (
              <figure className="mt-10">
                <img src={article.image_url} alt="" className="aspect-video w-full bg-[#E6DDCB] object-cover" />
                <figcaption className="pt-2 text-[12px] tracking-[0.06em] text-[#0E0E0E]/50">
                  Illustrative image. Khirka.
                </figcaption>
              </figure>
            ) : null}

            <div className="mx-auto mt-14 w-full max-w-[760px]">
              {primary ? <div className={essay} dangerouslySetInnerHTML={{ __html: primary }} /> : null}
              {quote ? (
                <blockquote className="my-12 border-l-4 border-[#A6342A] py-1 pl-7">
                  <p className="font-[family-name:var(--font-hero-serif)] text-[28px] leading-[1.4] font-normal italic">
                    {quoted}
                  </p>
                  {article.message_by ? (
                    <cite className="mt-3 block text-[14px] text-[#0E0E0E]/50 not-italic">{article.message_by}</cite>
                  ) : null}
                </blockquote>
              ) : null}
              <ArticleFinish
                articleId={article.id}
                signedIn={Boolean(record)}
                initiallySaved={Boolean(record?.article_saved?.includes(article.id))}
                tags={article.tags}
                sectionHref={`/section/${link.id}`}
                secondaryHtml={secondary}
                secondaryClass={essay}
                shareUrl={`/section/${link.id}/${article.id}`}
                shareTitle={article.heading}
              />
              <Comments
                articleId={article.id}
                initial={comments}
                signedIn={Boolean(record)}
                username={record?.username ?? null}
              />
            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function asParagraphs(html: string) {
  if (!html) return "";
  const tidy = html.replace(/<(p|div)>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, "");
  if (!tidy) return "";
  if (/<(p|div|h2|h3|ul|ol|blockquote)\b/i.test(tidy)) return tidy;
  return `<p>${tidy}</p>`;
}

function quoteStart(html: string, letterIndex: number) {
  let start = letterIndex;
  while (start > 0) {
    const previous = html[start - 1];
    if (previous === ">" || /\s/.test(previous)) break;
    if (previous === ";") {
      const amp = html.lastIndexOf("&", start - 1);
      const entity = amp === -1 ? "" : html.slice(amp, start);
      if (/^&(?:quot|ldquo|lsquo|laquo|bdquo|#0*34|#0*8220|#0*8216|#0*171|#0*8222);$/i.test(entity)) {
        start = amp;
        continue;
      }
      break;
    }
    if ("\"'“‘«„".includes(previous)) {
      start -= 1;
      continue;
    }
    break;
  }
  return start;
}

function withDropCap(html: string) {
  const wrapped = asParagraphs(html);
  if (!wrapped) return "";
  let inTag = false;
  for (let index = 0; index < wrapped.length; index += 1) {
    const character = wrapped[index];
    if (character === "<") {
      inTag = true;
      continue;
    }
    if (character === ">") {
      inTag = false;
      continue;
    }
    if (!inTag && character === "&") {
      const semi = wrapped.indexOf(";", index);
      if (semi !== -1 && semi - index < 16) {
        index = semi;
        continue;
      }
    }
    if (inTag || !/[A-Za-z0-9]/.test(character)) continue;
    const start = quoteStart(wrapped, index);
    const quote = start < index ? `<span class="${dropQuoteMark}">\u201C</span>` : "";
    return `${wrapped.slice(0, start)}<span class="${dropCapMark}">${quote}<span class="${dropLetterMark}">${wrapped[index]}</span></span>${wrapped.slice(index + 1)}`;
  }
  return wrapped;
}

function formatDate(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
