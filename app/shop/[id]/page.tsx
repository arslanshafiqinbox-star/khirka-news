import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import { getProduct } from "@/lib/products";
import AddToBasket from "./buy";

type PageProps = { params: Promise<{ id: string }> };

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Shop — Khirka" };
  return {
    title: `${product.title} — Khirka`,
    description: product.description || product.title,
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-6 pb-24 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.2em] text-[#0E0E0E]/45 uppercase">
              <Link href="/" className="hover:text-[#A6342A]">
                Khirka
              </Link>
              <span> / </span>
              <Link href="/shop" className="hover:text-[#A6342A]">
                Shop
              </Link>
            </p>

            <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
              <figure className="aspect-square overflow-hidden bg-[#E6DDCB] [background-image:radial-gradient(circle,rgba(14,14,14,0.13)_1.4px,transparent_1.6px)] [background-size:11px_11px]">
                {product.image_url ? (
                  <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                ) : null}
              </figure>

              <div className="min-w-0 pt-2">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A6342A] uppercase">
                  {product.category || "Shop"}
                </p>
                <h1 className={`${display} mt-3 text-[clamp(40px,4.8vw,64px)]`}>{product.title}</h1>
                <p className="mt-4 text-[18px] font-semibold tracking-[0.06em] text-[#A6342A]">{money(product.price)}</p>
                {product.description ? (
                  <p className="mt-4 max-w-[36ch] text-[16px] leading-relaxed text-[#0E0E0E]/70">{product.description}</p>
                ) : null}
                {product.product ? <p className="mt-2 text-[13px] text-[#0E0E0E]/50">{product.product}</p> : null}
                <AddToBasket product={{ id: product.id, title: product.title, price: product.price }} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function money(price: number) {
  return `£${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
