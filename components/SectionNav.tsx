"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
    <nav aria-label="Sections" className="hidden lg:sticky lg:top-[88px] lg:z-20 lg:block lg:self-start lg:pt-1">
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

export function SectionMenu() {
  const [links, setLinks] = useState<NavLink[]>([]);
  const [open, setOpen] = useState(false);
  const path = usePathname();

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
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="section-menu"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 border border-[#5c5c5c] px-2.5 text-[11px] font-bold tracking-[0.14em] text-[#e9e5da] uppercase hover:border-[#9a9a9a] min-[400px]:px-3 lg:hidden"
      >
            <span className="max-[380px]:sr-only">Menu</span>
        <span aria-hidden className="flex w-[16px] flex-col gap-[5px]">
          <span className="h-px bg-current" />
          <span className="h-px bg-current" />
        </span>
      </button>
      <div className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={open ? 0 : -1}
          className={`absolute inset-0 bg-[#0E0E0E]/55 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <nav
          id="section-menu"
          aria-label="Sections"
          aria-hidden={!open}
          className={`absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col overflow-y-auto bg-[#131313] px-6 py-7 text-[#F4EFE4] shadow-[12px_0_0_rgba(0,0,0,0.25)] transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold tracking-[0.16em] uppercase">Menu</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[12px] font-semibold tracking-[0.14em] uppercase hover:text-[#E0574A]"
            >
              Close
            </button>
          </div>
          <ul className="mt-6 border-t border-[#F4EFE4]/30">
            {links.map((item) => {
              const number = String(item.ranking).padStart(2, "0");
              const current = path === `/section/${item.id}`;
              return (
                <li key={item.id} className="border-b border-[#F4EFE4]/20">
                  <Link
                    href={`/section/${item.id}`}
                    aria-current={current ? "page" : undefined}
                    className={`grid grid-cols-[1.75rem_1fr] items-baseline gap-3 py-3 ${display} text-[28px] ${
                      current ? "text-[#E0574A]" : "hover:text-[#E0574A]"
                    }`}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.08em]">
                      {number}
                    </span>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/shop" className={`${display} mt-8 text-[28px] hover:text-[#E0574A]`}>
            Shop
          </Link>
        </nav>
      </div>
    </>
  );
}
