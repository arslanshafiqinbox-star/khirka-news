import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import { listProducts, type ProductRecord } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop — Khirka",
  description: "Curated books, objects and editions.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

export default async function ShopPage() {
  const products = await listProducts();
  const featured = products[0];
  const groups = groupByCategory(products.slice(1));

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">Shop</p>
            <h1 className={`${display} mt-3.5 mb-5 max-w-[16ch] text-[clamp(46px,6.4vw,88px)] leading-[0.88]`}>
              A few small things, made to last
            </h1>
            <p className="font-[family-name:var(--font-fraunces)] text-[19px] text-[#0E0E0E]/70 italic">
              Curated books, objects and editions.
            </p>

            {featured ? (
              <article className="mt-10 grid items-center gap-8 border-b border-[#0E0E0E]/20 pb-12 lg:grid-cols-2 lg:gap-[50px]">
                <Link href={`/shop/${featured.id}`} className="block">
                  <Frame image={featured.image_url} />
                </Link>
                <div>
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">Featured edition</p>
                  <h2 className={`${display} mt-3 text-[clamp(40px,4.8vw,64px)]`}>
                    <Link href={`/shop/${featured.id}`} className="hover:text-[#A6342A]">
                      {featured.title}
                    </Link>
                  </h2>
                  {featured.description ? (
                    <p className="mt-3 max-w-[42ch] text-[16px] leading-relaxed text-[#0E0E0E]/70">{featured.description}</p>
                  ) : null}
                  <p className="mt-5 text-[16px] font-semibold tracking-[0.04em] text-[#A6342A]">{money(featured.price)}</p>
                  <Link
                    href={`/shop/${featured.id}`}
                    className="mt-4 inline-block bg-[#0E0E0E] px-6 py-3 text-[12px] font-semibold tracking-[0.14em] text-[#F4EFE4] uppercase hover:bg-[#A6342A]"
                  >
                    View this edition
                  </Link>
                </div>
              </article>
            ) : (
              <p className="mt-12 text-[16px] text-[#0E0E0E]/60">No products yet.</p>
            )}

            {groups.map((group) => (
              <section key={group.name} className="mt-11">
                {group.name ? (
                  <h2 className="border-b border-[#0E0E0E] pb-2.5 text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">
                    {group.name}
                  </h2>
                ) : null}
                <div className={`grid gap-[38px] sm:grid-cols-2 xl:grid-cols-3 ${group.name ? "mt-6" : ""}`}>
                  {group.items.map((item) => (
                    <article key={item.id}>
                      <Link href={`/shop/${item.id}`} className="group block">
                        <Frame image={item.image_url} />
                        <h3 className={`${display} mt-3.5 text-[24px] group-hover:text-[#A6342A]`}>{item.title}</h3>
                      </Link>
                      <p className="mt-1.5 text-[14px] font-medium tracking-[0.06em] text-[#A6342A]">{money(item.price)}</p>
                      {item.description ? (
                        <p className="mt-2 text-[14.5px] leading-snug text-[#0E0E0E]/70">{item.description}</p>
                      ) : null}
                      <Link
                        href={`/shop/${item.id}`}
                        className="mt-3 inline-block border-[1.5px] border-[#0E0E0E] px-5 py-2.5 text-[12px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
                      >
                        View product
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function Frame({ image }: { image: string }) {
  return (
    <div className="aspect-square overflow-hidden bg-[#E6DDCB] [background-image:radial-gradient(circle,rgba(14,14,14,0.13)_1.4px,transparent_1.6px)] [background-size:11px_11px]">
      {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : null}
    </div>
  );
}

function money(price: number) {
  return `£${Number.isInteger(price) ? price : price.toFixed(2)}`;
}

function groupByCategory(products: ProductRecord[]) {
  const groups: { name: string; items: ProductRecord[] }[] = [];
  for (const item of products) {
    const name = item.category;
    const group = groups.find((entry) => entry.name === name);
    if (group) group.items.push(item);
    else groups.push({ name, items: [item] });
  }
  return groups;
}
