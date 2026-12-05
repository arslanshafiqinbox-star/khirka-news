"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const outline =
  "border-[1.5px] border-[#0E0E0E] bg-transparent px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4]";

export default function ArticleFinish({
  articleId,
  signedIn,
  initiallySaved,
  tags,
  sectionHref,
  secondaryHtml,
  secondaryClass,
  shareUrl,
  shareTitle,
}: {
  articleId: string;
  signedIn: boolean;
  initiallySaved: boolean;
  tags: string[];
  sectionHref: string;
  secondaryHtml: string;
  secondaryClass: string;
  shareUrl: string;
  shareTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(initiallySaved);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);
  const [pageUrl, setPageUrl] = useState(shareUrl);

  useEffect(() => {
    setPageUrl(`${window.location.origin}${shareUrl}`);
  }, [shareUrl]);

  const encoded = encodeURIComponent(pageUrl);
  const text = encodeURIComponent(shareTitle);
  const shares = [
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encoded}&text=${text}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${encoded}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}` },
    { label: "Email", href: `mailto:?subject=${text}&body=${encoded}` },
  ];

  async function save() {
    if (!signedIn) {
      window.location.assign("/sign-in");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/account/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article_id: articleId }),
      });
      const payload = (await response.json()) as { ok?: boolean; saved?: boolean };
      if (response.ok && payload.ok) setSaved(Boolean(payload.saved));
    } finally {
      setPending(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(pageUrl);
    setCopied(true);
  }

  return (
    <>
      {open && secondaryHtml ? (
        <div className={secondaryClass} dangerouslySetInnerHTML={{ __html: secondaryHtml }} />
      ) : null}

      {open ? null : (
        <aside className="mx-auto max-w-[520px] border-[1.5px] border-[#0E0E0E] bg-[#F4EFE4] px-8 py-10 text-center shadow-[10px_10px_0_#E3DAC7]">
          <p className="text-[12px] font-semibold tracking-[0.16em] text-[#A6342A] uppercase">Khirka</p>
          <h2 className="mt-3 font-[family-name:var(--font-anton)] text-[28px] leading-[0.95] font-normal tracking-[0.01em] uppercase">
            Since you are here…
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-[15.5px] leading-relaxed text-[#0E0E0E]/80 [&::first-letter]:float-left [&::first-letter]:pr-2 [&::first-letter]:font-[family-name:var(--font-anton)] [&::first-letter]:text-[46px] [&::first-letter]:leading-[0.8] [&::first-letter]:text-[#A6342A]">
            Khirka is supported by readers, giving us the space to pursue thoughtful journalism. If you value what we do,
            consider supporting us. Whatever you can afford makes a difference.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Link
              href="/support"
              className="bg-[#0E0E0E] px-5 py-3 text-[11.5px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase"
            >
              Support Khirka
            </Link>
            <button type="button" className={outline} onClick={() => setOpen(true)}>
              Continue reading without supporting
            </button>
          </div>
        </aside>
      )}

      {tags.length ? (
        <ul className="mt-10 flex flex-wrap justify-center gap-2.5">
          {tags.map((tag) => (
            <li key={tag}>
              <Link href={sectionHref} className={`${outline} inline-block px-3 py-1.5`}>
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-8 border-t border-[#0E0E0E]/20 pt-8 text-center">
        <button type="button" className={outline} disabled={pending} onClick={save}>
          {saved ? "Saved" : "Save article"}
        </button>
        <p className="mt-6 text-[12px] tracking-[0.08em] text-[#0E0E0E]/50">Share</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {shares.map((item) => (
            <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className={outline}>
              {item.label}
            </a>
          ))}
        </div>
        <button type="button" className={`${outline} mt-3`} onClick={copyLink}>
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </>
  );
}
