"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ProductRecord = {
  id: string;
  title: string;
  price: number;
  description: string;
  product: string;
  image_url: string;
  listing_no: number;
  category_id: string;
  category: string;
};

type CategoryOption = {
  id: string;
  name: string;
};

type ProductDraft = {
  title: string;
  price: string;
  description: string;
  product: string;
  image_url: string;
  listing_no: string;
  category_id: string;
};

type Editor = { mode: "add" } | { mode: "edit"; id: string };

const emptyDraft: ProductDraft = {
  title: "",
  price: "",
  description: "",
  product: "",
  image_url: "",
  listing_no: "",
  category_id: "",
};

const field =
  "w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#A6342A]";
const label = "block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";
const button =
  "border-[1.5px] border-[#0E0E0E] px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4] disabled:opacity-50";

export default function ProductsForm() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    const response = await fetch("/api/products");
    const payload = (await response.json()) as { ok: boolean; products?: ProductRecord[]; message?: string };
    if (!response.ok || !payload.products) {
      setError(payload.message || "Could not load products.");
      return;
    }
    setProducts(payload.products);
  }

  useEffect(() => {
    let ignore = false;
    Promise.all([fetch("/api/products").then((response) => response.json()), fetch("/api/categories").then((response) => response.json())])
      .then(([productsPayload, categoriesPayload]: [{ ok: boolean; products?: ProductRecord[]; message?: string }, { ok: boolean; categories?: CategoryOption[]; message?: string }]) => {
        if (ignore) return;
        if (!productsPayload.ok || !productsPayload.products) {
          setError(productsPayload.message || "Could not load products.");
          return;
        }
        setProducts(productsPayload.products);
        if (categoriesPayload.ok && categoriesPayload.categories) setCategories(categoriesPayload.categories);
      })
      .catch(() => {
        if (!ignore) setError("Could not reach Khirka.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  function openAdd() {
    setError("");
    setDraft(emptyDraft);
    setEditor({ mode: "add" });
  }

  function openEdit(item: ProductRecord) {
    setError("");
    setDraft({
      title: item.title,
      price: String(item.price),
      description: item.description,
      product: item.product,
      image_url: item.image_url,
      listing_no: String(item.listing_no),
      category_id: item.category_id,
    });
    setEditor({ mode: "edit", id: item.id });
  }

  async function remove(item: ProductRecord) {
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/products/${item.id}`, { method: "DELETE" });
      const payload = (await response.json()) as { ok: boolean; message?: string };
      if (!response.ok) {
        setError(payload.message || "Could not delete the product.");
        return;
      }
      if (editor?.mode === "edit" && editor.id === item.id) {
        setEditor(null);
        setDraft(emptyDraft);
      }
      await load();
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
          Products
        </h2>
        <button type="button" onClick={openAdd} className={button}>
          Add
        </button>
      </div>

      {editor ? (
        <form
          className="mt-6 grid gap-3 border-[1.5px] border-[#0E0E0E] p-5 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setPending(true);
            const editing = editor.mode === "edit";
            try {
              const response = await fetch(editing ? `/api/products/${editor.id}` : "/api/products", {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...draft,
                  price: Number(draft.price),
                  listing_no: Number(draft.listing_no),
                }),
              });
              const payload = (await response.json()) as { ok: boolean; message?: string };
              if (!response.ok) {
                setError(payload.message || (editing ? "Could not update the product." : "Could not add the product."));
                return;
              }
              setEditor(null);
              setDraft(emptyDraft);
              await load();
            } catch {
              setError("Could not reach Khirka.");
            } finally {
              setPending(false);
            }
          }}
        >
          <p className={`${label} sm:col-span-2`}>{editor.mode === "edit" ? "Edit product" : "Add product"}</p>
          <ProductFields draft={draft} categories={categories} onChange={setDraft} />
          <div className="flex gap-2.5 sm:col-span-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-[#0E0E0E] px-5 py-3 text-[11.5px] font-medium tracking-[0.16em] text-[#F4EFE4] uppercase disabled:opacity-50"
            >
              {pending ? "Saving" : "Save"}
            </button>
            <button
              type="button"
              disabled={pending}
              className={button}
              onClick={() => {
                setEditor(null);
                setDraft(emptyDraft);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
              <th className="py-3 pr-4 font-medium">Listing</th>
              <th className="py-3 pr-4 font-medium">Title</th>
              <th className="py-3 pr-4 font-medium">Category</th>
              <th className="py-3 pr-4 font-medium">Product</th>
              <th className="py-3 pr-4 font-medium">Price</th>
              <th className="py-3 pr-4 font-medium">Description</th>
              <th className="py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-[#0E0E0E]/60">
                  No products yet.
                </td>
              </tr>
            ) : (
              products.map((item) => (
                <tr key={item.id} className="border-b border-[#0E0E0E]/15">
                  <td className="py-4 pr-4 tabular-nums">{item.listing_no}</td>
                  <td className="py-4 pr-4">{item.title}</td>
                  <td className="py-4 pr-4">{item.category || "—"}</td>
                  <td className="py-4 pr-4">{item.product || "—"}</td>
                  <td className="py-4 pr-4 whitespace-nowrap">{formatPrice(item.price)}</td>
                  <td className="max-w-[280px] py-4 pr-4">{item.description || "—"}</td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      <Link href={`/shop/${item.id}`} className={button}>
                        View
                      </Link>
                      <button type="button" disabled={pending} className={button} onClick={() => openEdit(item)}>
                        Edit
                      </button>
                      <button type="button" disabled={pending} className={button} onClick={() => remove(item)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProductFields({
  draft,
  categories,
  onChange,
}: {
  draft: ProductDraft;
  categories: CategoryOption[];
  onChange: (draft: ProductDraft) => void;
}) {
  function set(key: keyof ProductDraft, value: string) {
    onChange({ ...draft, [key]: value });
  }

  return (
    <>
      <label className={label}>
        Listing no
        <input
          value={draft.listing_no}
          onChange={(event) => set("listing_no", event.target.value)}
          type="number"
          min={1}
          step={1}
          required
          className={`${field} mt-1.5`}
        />
        <span className="mt-1 block text-[12px] font-normal tracking-normal text-[#0E0E0E]/50 normal-case">
          Starts again at 1 in each category.
        </span>
      </label>
      <label className={label}>
        Price
        <input
          value={draft.price}
          onChange={(event) => set("price", event.target.value)}
          type="number"
          min={0}
          step="0.01"
          required
          className={`${field} mt-1.5`}
        />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Category
        <select
          value={draft.category_id}
          onChange={(event) => set("category_id", event.target.value)}
          required
          className={`${field} mt-1.5`}
        >
          <option value="">Select a category</option>
          {draft.category_id && !categories.some((item) => item.id === draft.category_id) ? (
            <option value={draft.category_id}>Current category</option>
          ) : null}
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Title
        <input value={draft.title} onChange={(event) => set("title", event.target.value)} required className={`${field} mt-1.5`} />
      </label>
      <label className={label}>
        Product
        <input value={draft.product} onChange={(event) => set("product", event.target.value)} className={`${field} mt-1.5`} />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Image url
        <input
          value={draft.image_url}
          onChange={(event) => set("image_url", event.target.value)}
          className={`${field} mt-1.5`}
        />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Description
        <textarea
          value={draft.description}
          onChange={(event) => set("description", event.target.value)}
          rows={4}
          className={`${field} mt-1.5`}
        />
      </label>
    </>
  );
}

function formatPrice(price: number) {
  const pounds = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `£${pounds}`;
}
