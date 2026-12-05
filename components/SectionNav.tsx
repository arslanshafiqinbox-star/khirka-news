"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

type NavLink = {
  id: string;
  name: string;
  ranking: number;
};

export type SectionKey = string;

export default function SectionNav({ active }: { active?: string }) {
  const [links, setLinks] = useState<NavLink[]>([]);
  const [onDark, setOnDark] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    let ignore = false;
    fetch("/api/links")
      .then((response) => response.json())
      .then((payload: { ok?: boolean; links?: NavLink[] }) => {
        if (ignore || !payload.ok || !payload.links) return;
        setLinks(payload.links);
      })
      .catch(() => {
        if (!ignore) setLinks([]);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    function update() {
      const regions = [
        document.getElementById("from-the-shop"),
        document.querySelector("footer"),
      ].filter((region): region is HTMLElement => region instanceof HTMLElement);
      const items = document.querySelectorAll<HTMLElement>("[data-section]");
      const next = new Set<string>();

      for (const item of items) {
        const rect = item.getBoundingClientRect();
        const covered = regions.some((region) => {
          const band = region.getBoundingClientRect();
          return rect.bottom > band.top + 2 && rect.top < band.bottom - 2;
        });
        if (covered && item.dataset.section) next.add(item.dataset.section);
      }

      setOnDark((current) => {
        if (current.size === next.size && [...current].every((key) => next.has(key))) return current;
        return next;
      });
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [links]);

  return (
    <nav aria-label="Sections" className="lg:sticky lg:top-[88px] lg:z-20 lg:self-start lg:pt-1">
      <ul>
        {links.map((item) => {
          const isActive = item.id === active;
          const light = onDark.has(item.id);
          const number = String(item.ranking).padStart(2, "0");
          return (
            <li
              key={item.id}
              data-section={item.id}
              className={`border-t transition-colors last:border-b ${light ? "border-[#F4EFE4]/35" : "border-[#0E0E0E]"}`}
            >
              <Link
                href={`/section/${item.id}`}
                aria-current={isActive ? "page" : undefined}
                className={`relative grid grid-cols-[1.75rem_1fr] items-baseline gap-2 py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  light
                    ? "text-[#F4EFE4] hover:text-[#E0574A] focus-visible:outline-[#F4EFE4]"
                    : "text-[#0E0E0E] hover:text-[#A6342A] focus-visible:outline-[#0E0E0E]"
                }`}
              >
                {isActive ? (
                  <span
                    aria-hidden
                    className="absolute top-1.5 bottom-1.5 -left-3.5 w-[3px] bg-[#A6342A]"
                  />
                ) : null}
                <span
                  className={`text-[10px] font-semibold tracking-[0.08em] ${light ? "text-[#F4EFE4]" : ""}`}
                >
                  {number}
                </span>
                <span
                  className={`${display} text-[22px] xl:text-[26px] ${isActive && !light ? "text-[#A6342A]" : ""}`}
                >
                  {item.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
