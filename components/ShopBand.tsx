import Link from "next/link";
import { listProducts, type ProductRecord } from "@/lib/products";

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.92]";

const art =
  "aspect-square overflow-hidden bg-[#E6DDCB] [background-image:radial-gradient(circle,rgba(14,14,14,0.13)_1.4px,transparent_1.6px)] [background-size:11px_11px] transition-transform duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:-translate-x-1.5 group-hover:-translate-y-1.5 group-hover:shadow-[8px_8px_0_#A6342A] motion-reduce:transition-none motion-reduce:group-hover:transform-none";

export default async function ShopBand() {
  const products = await listProducts();
  const featured = products[0];
  const others = products.slice(1, 5);
  if (!featured) return null;

  return (
    <section
      id="from-the-shop"
      aria-label="From the shop"
      className="relative z-0 mt-20 -mx-5 w-[calc(100%+2.5rem)] bg-[#0E0E0E] py-14 text-[#F4EFE4] sm:-mx-8 sm:w-[calc(100%+4rem)] sm:py-16 lg:mr-0 lg:-ml-[calc(2.5rem+188px+2rem)] lg:w-[calc(100%+2.5rem+188px+2rem+2.5rem)] xl:-ml-[calc(2.5rem+210px+3rem)] xl:w-[calc(100%+2.5rem+210px+3rem+2.5rem)]"
    >
      <div className="px-5 sm:px-8 lg:pr-10 lg:pl-[calc(2.5rem+188px+2rem)] xl:pl-[calc(2.5rem+210px+3rem)]">
        <div className="flex items-end justify-between gap-6 border-b border-[#F4EFE4] pb-3">
          <h2 className={`${display} text-[clamp(2rem,4vw,2.75rem)]`}>From the Shop</h2>
          <Link
            href="/shop"
            className="shrink-0 text-[12px] font-semibold tracking-[0.14em] text-[#E0574A] uppercase transition-colors hover:text-[#F4EFE4]"
          >
            Visit the shop ›
          </Link>
        </div>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.15fr_minmax(0,1fr)] lg:gap-8">
          <article>
            <Link href={`/shop/${featured.id}`} className="group block">
              <Frame image={featured.image_url} title={featured.title} className={art} />
              <h3 className={`${display} mt-5 text-[clamp(1.7rem,2.4vw,2.15rem)]`}>{featured.title}</h3>
            </Link>
            {featured.description ? (
              <p className="mt-3 max-w-[34ch] font-[family-name:var(--font-hero-serif)] text-[15px] leading-snug font-normal italic text-[#F4EFE4]/70">
                {featured.description}
              </p>
            ) : null}
            <Link
              href={`/shop/${featured.id}`}
              className="mt-5 inline-block border border-[#F4EFE4] px-5 py-3 text-[13px] font-semibold tracking-[0.04em] text-[#F4EFE4] transition-colors hover:border-[#A6342A] hover:bg-[#A6342A]"
            >
              {money(featured.price)} · View
            </Link>
          </article>

          {others.length > 0 ? (
            <div className="grid content-start gap-7 sm:grid-cols-2">
              {others.map((item) => (
                <ShopItem key={item.id} item={item} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ShopItem({ item }: { item: ProductRecord }) {
  return (
    <Link href={`/shop/${item.id}`} className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4">
      <Frame image={item.image_url} title={item.title} className={art} />
      <div>
        <h3 className={`${display} text-[19px] leading-[1.15]`}>{item.title}</h3>
        <p className="mt-1 text-[13px] tracking-[0.06em] text-[#E0574A]">{money(item.price)}</p>
      </div>
    </Link>
  );
}

function Frame({ image, title, className }: { image: string; title: string; className: string }) {
  return (
    <div className={className}>
      {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <span className="sr-only">{title}</span>}
    </div>
  );
}

function money(price: number) {
  return `£${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
