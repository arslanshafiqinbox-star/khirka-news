import Link from "next/link";
import { signOut } from "@/app/account/actions";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

const NAV = [
  { href: "/admin/links", label: "Links" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/comments", label: "Comments" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/donations", label: "Donations" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/newsletter", label: "Newsletter" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  const allowed = record?.role === "superadmin";

  return (
    <div className="flex min-h-dvh flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <header className="bg-[#131313] text-[#e9e5da]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
          <Link href="/admin" className="text-[16px] font-extrabold tracking-[0.14em] sm:text-[18px]">
            KHIRKA NEWS ADMIN
          </Link>
          {allowed ? (
            <nav aria-label="Admin" className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[13px] font-bold tracking-[0.12em] uppercase hover:text-[#E0574A]"
                >
                  {item.label}
                </Link>
              ))}
              <form action={signOut}>
                <button
                  type="submit"
                  className="text-[13px] font-bold tracking-[0.12em] uppercase hover:text-[#E0574A]"
                >
                  Sign out
                </button>
              </form>
            </nav>
          ) : null}
        </div>
      </header>
      {children}
    </div>
  );
}
