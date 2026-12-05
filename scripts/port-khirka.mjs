import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync("C:/Users/hp/Downloads/5. Khirka News.html", "utf8");

const style = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>"));
let css = style
  .replaceAll("'Reem Kufi', 'Anton', sans-serif", "var(--font-arabic), var(--font-anton), sans-serif")
  .replaceAll("'Reem Kufi', sans-serif", "var(--font-arabic), sans-serif")
  .replaceAll("'Anton', 'Impact', sans-serif", "var(--font-anton), Impact, sans-serif")
  .replaceAll("'Fraunces', Georgia, serif", "var(--font-fraunces), Georgia, serif")
  .replaceAll("'Work Sans', sans-serif", "var(--font-work), sans-serif")
  .replace(/font:\s*(\d+)\s+(\d+px)\s+var\(--font-work\), sans-serif/g, "font-weight:$1;font-size:$2;font-family:var(--font-work), sans-serif");

css += `
.page{display:block;}
`;
fs.writeFileSync(path.join(root, "app/khirka.css"), css);

function sliceObject(source, marker) {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error("missing " + marker);
  let i = start + marker.length;
  if (source[i] !== "{") throw new Error("expected { after " + marker);
  let depth = 0;
  let quote = null;
  for (; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (c === "\\") { i++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return source.slice(start + marker.length, i + 1);
    }
  }
  throw new Error("unterminated " + marker);
}

function sliceArray(source, marker) {
  const start = source.indexOf(marker);
  if (start < 0) throw new Error("missing " + marker);
  let i = start + marker.length;
  if (source[i] !== "[") throw new Error("expected [ after " + marker);
  let depth = 0;
  let quote = null;
  for (; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (c === "\\") { i++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "[") depth++;
    else if (c === "]") {
      depth--;
      if (depth === 0) return source.slice(start + marker.length, i + 1);
    }
  }
  throw new Error("unterminated " + marker);
}

const script = html.slice(html.indexOf("<script>"));
const comments = JSON.parse(sliceObject(script, "var COMMENTS = "));
const products = JSON.parse(sliceArray(script, "var PRODUCTS = "));
const articles = JSON.parse(sliceArray(script, "var ARTICLES = "));
const taken = JSON.parse(sliceArray(script, "var TAKEN_USERNAMES = "));
const productArt = JSON.parse(sliceObject(script, "var PRODUCT_ART = "));

const dataTs = `export type Comment = {
  id: string;
  name: string;
  date: string;
  text: string;
  likes: number;
  dislikes: number;
  status: "approved" | "pending";
  replies: Comment[];
};

export type Product = {
  slug: string;
  tone: string;
  name: string;
  price: number;
  desc: string;
  edition: string;
};

export type ArticleMeta = {
  id: string;
  title: string;
  section: string;
  dek: string;
};

export const PRODUCTS: Product[] = ${JSON.stringify(products, null, 2)};

export const ARTICLES: ArticleMeta[] = ${JSON.stringify(articles, null, 2)};

export const SEED_COMMENTS: Record<string, Comment[]> = ${JSON.stringify(comments, null, 2)};

export const TAKEN_USERNAMES: string[] = ${JSON.stringify(taken, null, 2)};

export const PRODUCT_ART: Record<string, string> = ${JSON.stringify(productArt, null, 2)};

export const SHIPPING = 3.5;

export function money(n: number) {
  return "£" + n.toFixed(2).replace(/\\.00$/, "");
}

export function decodeEdition(value: string) {
  return value.replace(/&middot;/g, "·").replace(/&ndash;/g, "–").replace(/&amp;/g, "&");
}

export function articleSectionKey(id: string) {
  if (id.startsWith("interview-")) return "interviews";
  if (id.startsWith("commentary-") || id.startsWith("podcast-")) return "commentary";
  if (id.startsWith("culture-")) return "culture";
  if (id.startsWith("heritage-")) return "heritage";
  if (id.startsWith("stewardship-")) return "stewardship";
  if (id.startsWith("books-")) return "books";
  return "";
}
`;
fs.mkdirSync(path.join(root, "lib/khirka"), { recursive: true });
fs.writeFileSync(path.join(root, "lib/khirka/data.ts"), dataTs);

const ATTR = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  crossorigin: "crossOrigin",
  srcset: "srcSet",
  colspan: "colSpan",
  rowspan: "rowSpan",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "clip-path": "clipPath",
  "clip-rule": "clipRule",
  "text-anchor": "textAnchor",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "letter-spacing": "letterSpacing",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "pointer-events": "pointerEvents",
};

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

function attrName(name) {
  if (name.startsWith("aria-") || name.startsWith("data-")) return name;
  if (ATTR[name]) return ATTR[name];
  if (name.startsWith("on") && name.length > 2) {
    return "on" + name[2].toUpperCase() + name.slice(3);
  }
  if (name.includes("-")) return name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  return name;
}

function jsString(value) {
  return JSON.stringify(value);
}

function styleLiteral(cssText) {
  const parts = [];
  for (const decl of cssText.split(";")) {
    const idx = decl.indexOf(":");
    if (idx < 0) continue;
    let key = decl.slice(0, idx).trim();
    const val = decl.slice(idx + 1).trim();
    if (!key || !val) continue;
    if (!key.startsWith("--")) key = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const keyOut = /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : JSON.stringify(key);
    parts.push(`${keyOut}:${jsString(val)}`);
  }
  return `{{${parts.join(",")}}}`;
}

function fontValue(value) {
  return value
    .replace(/Reem Kufi,\s*sans-serif/g, "var(--font-arabic), sans-serif")
    .replace(/Anton,\s*Impact,\s*sans-serif/g, "var(--font-anton), Impact, sans-serif")
    .replace(/Work Sans,\s*sans-serif/g, "var(--font-work), sans-serif");
}

function toHref(href) {
  if (!href.startsWith("#/")) return href;
  const hash = href.slice(2);
  if (hash === "" || hash === "home") return "/";
  if (hash === "signin") return "/sign-in";
  if (hash === "privacy-terms") return "/privacy";
  if (hash === "donate-confirmation") return "/donate/thanks";
  if (hash === "subscribe") return "/support";
  if (hash.startsWith("product/")) return "/shop/" + hash.slice("product/".length);
  if (hash.startsWith("article-")) return "/articles/" + hash.slice("article-".length);
  return "/" + hash;
}

function convertHandler(code) {
  const trimmed = code.trim().replace(/;$/, "");
  if (trimmed === "loadAllArticles()") return "{loadAllArticles}";
  if (trimmed === "selectAmount(this)") return "{(e) => selectAmount(e.currentTarget)}";
  if (trimmed === "toggleSaveArticle(this)") return "{(e) => toggleSaveArticle(e.currentTarget)}";
  if (trimmed === "revealArticle(this)") return "{(e) => revealArticle(e.currentTarget)}";
  if (trimmed === "placeOrder()") return "{placeOrder}";
  if (trimmed === "attemptSignIn()") return "{attemptSignIn}";
  if (trimmed === "completeSubscription()") return "{completeSubscription}";
  if (trimmed === "signOut()") return "{signOut}";
  if (trimmed === "completeDonation()") return "{completeDonation}";
  if (trimmed === "saveUsername()") return "{saveUsername}";
  const share = trimmed.match(/^shareArticle\('([^']+)'\)$/);
  if (share) return `{(e) => shareArticle(e, ${jsString(share[1])})}`;
  const donate = trimmed.match(/^goToDonate\('([^']*)'\)$/);
  if (donate) return `{() => goToDonate(${jsString(donate[1])})}`;
  const alertMsg = trimmed.match(/^alert\('([\s\S]*)'\)$/);
  if (alertMsg) return `{() => alert(${jsString(alertMsg[1])})}`;
  if (trimmed.includes("scrollIntoView")) {
    return `{() => document.getElementById("subscribe-payment-form")?.scrollIntoView({behavior:"smooth"})}`;
  }
  if (trimmed.includes("scrollTo")) return `{() => window.scrollTo({top:0, behavior:"smooth"})}`;
  throw new Error("unhandled handler: " + trimmed);
}

function parseAttrs(source) {
  const attrs = [];
  let i = 0;
  while (i < source.length) {
    while (i < source.length && /\s/.test(source[i])) i++;
    if (i >= source.length || source[i] === "/") break;
    let name = "";
    while (i < source.length && /[^\s=/>]/.test(source[i])) name += source[i++];
    while (i < source.length && /\s/.test(source[i])) i++;
    if (source[i] !== "=") {
      attrs.push({ name, value: null });
      continue;
    }
    i++;
    while (i < source.length && /\s/.test(source[i])) i++;
    let value = "";
    const q = source[i];
    if (q === '"' || q === "'") {
      i++;
      while (i < source.length && source[i] !== q) value += source[i++];
      i++;
    } else {
      while (i < source.length && !/\s/.test(source[i])) value += source[i++];
    }
    attrs.push({ name, value });
  }
  return attrs;
}

function htmlToJsx(htmlFragment) {
  const handlers = new Set();
  let i = 0;
  let out = "";
  const stack = [];

  while (i < htmlFragment.length) {
    if (htmlFragment.startsWith("<!--", i)) {
      const end = htmlFragment.indexOf("-->", i);
      i = end === -1 ? htmlFragment.length : end + 3;
      continue;
    }
    if (htmlFragment[i] !== "<") {
      const next = htmlFragment.indexOf("<", i);
      const end = next === -1 ? htmlFragment.length : next;
      out += htmlFragment.slice(i, end).replaceAll("{", "{'{'}").replaceAll("}", "{'}'}");
      i = end;
      continue;
    }
    if (htmlFragment[i + 1] === "/") {
      const end = htmlFragment.indexOf(">", i);
      const name = htmlFragment.slice(i + 2, end).trim().toLowerCase();
      const emitted = stack.pop();
      if (!emitted || emitted.html !== name) {
        throw new Error(`tag mismatch: closed ${name}, open ${emitted && emitted.html} near ${htmlFragment.slice(Math.max(0, i - 40), i + 40)}`);
      }
      out += `</${emitted.jsx}>`;
      i = end + 1;
      continue;
    }

    let j = i + 1;
    let quote = null;
    for (; j < htmlFragment.length; j++) {
      const c = htmlFragment[j];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") quote = c;
      else if (c === ">") break;
    }
    const raw = htmlFragment.slice(i + 1, j).trim();
    const self = raw.endsWith("/");
    const body = self ? raw.slice(0, -1).trim() : raw;
    const nameMatch = body.match(/^([A-Za-z][\w:-]*)/);
    if (!nameMatch) throw new Error("bad tag " + raw.slice(0, 80));
    const tag = nameMatch[1];
    const attrSrc = body.slice(tag.length);
    const attrs = parseAttrs(attrSrc);
    const lower = tag.toLowerCase();
    let jsxTag = tag;
    const pieces = [];
    let href = null;
    let voidHref = false;

    for (const attr of attrs) {
      const lowerName = attr.name.toLowerCase();
      if (lowerName === "href" && attr.value && attr.value.startsWith("javascript:")) {
        voidHref = true;
        continue;
      }
      if (lowerName === "onclick") {
        const expr = convertHandler(attr.value || "");
        const id = expr.match(/\{(?:\([^)]*\)\s*=>\s*)?([A-Za-z]+)/);
        if (id && !["alert", "document", "window"].includes(id[1])) handlers.add(id[1]);
        pieces.push(`onClick=${expr}`);
        continue;
      }
      if (lowerName === "onsubmit") {
        pieces.push("onSubmit={(e) => e.preventDefault()}");
        continue;
      }
      if (attr.value === null) {
        if (lowerName === "checked") pieces.push("defaultChecked");
        else pieces.push(attrName(lowerName));
        continue;
      }
      let value = attr.value;
      if (lowerName === "href") {
        href = toHref(value);
        value = href;
      }
      if (lowerName === "font-family") value = fontValue(value);
      if (lowerName === "style") {
        pieces.push(`style=${styleLiteral(value)}`);
        continue;
      }
      pieces.push(`${attrName(lowerName)}=${jsString(value)}`);
    }

    if (lower === "a" && voidHref) jsxTag = "button";
    if (lower === "a" && href && href.startsWith("/") && !href.startsWith("//")) jsxTag = "Link";
    if (jsxTag === "button" && !pieces.some((p) => p.startsWith("type="))) pieces.unshift('type="button"');

    const attrText = pieces.length ? " " + pieces.join(" ") : "";
    const isVoid = self || VOID.has(lower) || /^[A-Z]/.test(jsxTag);
    if (isVoid) {
      out += `<${jsxTag}${attrText} />`;
    } else {
      out += `<${jsxTag}${attrText}>`;
      stack.push({ html: lower, jsx: jsxTag });
    }
    i = j + 1;
  }

  if (stack.length) throw new Error("unclosed tags: " + stack.map((t) => t.html).join(","));
  return { jsx: out, handlers };
}

function prep(fragment, key) {
  let next = fragment.replace('class="page"', 'class="page active"');
  next = next.replace(
    /<section class="comments-section">[\s\S]*?id="comments-mount-([^"]+)"[\s\S]*?<\/section>/,
    '<Comments articleId="$1" />',
  );
  next = next.replace(/<div id="account-username-mount">[\s\S]*?<\/div>/, "<UsernameForm />");
  next = next.replace(/<div id="account-saved-mount">[\s\S]*?<\/div>/, "<SavedArticles />");
  next = next.replace(/<div class="wrap-wide" id="saved-mount">[\s\S]*?<\/div>/, "<SavedArticles />");
  next = next.replace(/<div id="checkout-summary-mount">[\s\S]*?<\/div>/, "<CheckoutSummary />");
  next = next.replace(/<div class="confirmation-box" id="confirmation-mount">[\s\S]*?<\/div>/, "<OrderConfirmation />");
  next = next.replace(/<div class="confirmation-box" id="donate-confirmation-mount">[\s\S]*?<\/div>/, "<DonateThanks />");
  next = next.replace(/<span id="donate-amount-display">[\s\S]*?<\/span>/, "<DonateAmount />");
  next = next.replace(/<div class="wrap-wide" id="basket-mount"[^>]*>[\s\S]*?<\/div>/, "<Basket />");
  if (key === "home") next = next.replace(/(<div class="page active"[^>]*>)/, "$1<HomeMotion />");
  if (key.startsWith("article-")) next = next.replace(/(<div class="page active"[^>]*>)/, "$1<ArticleAccess />");
  if (key === "account" || key === "saved") next = next.replace(/(<div class="page active"[^>]*>)/, "$1<RequireAuth />");
  return next;
}

const routes = {
  home: "app/page.tsx",
  interviews: "app/interviews/page.tsx",
  commentary: "app/commentary/page.tsx",
  culture: "app/culture/page.tsx",
  heritage: "app/heritage/page.tsx",
  stewardship: "app/stewardship/page.tsx",
  books: "app/books/page.tsx",
  shop: "app/shop/page.tsx",
  basket: "app/basket/page.tsx",
  checkout: "app/checkout/page.tsx",
  confirmation: "app/confirmation/page.tsx",
  support: "app/support/page.tsx",
  signin: "app/sign-in/page.tsx",
  account: "app/account/page.tsx",
  saved: "app/saved/page.tsx",
  donate: "app/donate/page.tsx",
  "donate-confirmation": "app/donate/thanks/page.tsx",
  about: "app/about/page.tsx",
  "privacy-terms": "app/privacy/page.tsx",
  contact: "app/contact/page.tsx",
  "coming-soon": "app/coming-soon/page.tsx",
};

const shellStart = html.indexOf('<div class="main-shell">');
const footerAt = html.indexOf('<footer id="site-footer">');
const shell = html.slice(shellStart, footerAt);
{
  let depth = 0;
  let quote = null;
  for (let i = 0; i < shell.length; i++) {
    const c = shell[i];
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (shell.startsWith("<div", i)) depth++;
    else if (shell.startsWith("</div>", i)) depth--;
    if (depth < 0) {
      console.log("neg at", i, shell.slice(i - 80, i + 40));
      break;
    }
  }
  console.log("shell div depth", depth);
}
const pages = [];
let cursor = 0;
while (cursor < shell.length) {
  const at = shell.indexOf('<div class="page"', cursor);
  if (at < 0) break;
  let i = shell.indexOf(">", at);
  let depth = 1;
  let quote = null;
  i++;
  for (; i < shell.length; i++) {
    const c = shell[i];
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (shell.startsWith("<div", i)) depth++;
    else if (shell.startsWith("</div>", i)) {
      depth--;
      if (depth === 0) {
        const chunk = shell.slice(at, i + 6);
        const key = chunk.match(/data-page="([^"]+)"/)[1];
        pages.push({ key, chunk });
        cursor = i + 6;
        break;
      }
    }
  }
  if (i >= shell.length) throw new Error("unclosed page");
}

const widgetNames = ["Comments", "UsernameForm", "SavedArticles", "CheckoutSummary", "OrderConfirmation", "DonateThanks", "DonateAmount", "Basket", "ProductDetail"];
const motionNames = ["HomeMotion", "ArticleAccess", "RequireAuth"];

for (const page of pages) {
  if (page.key === "product") continue;
  const prepared = prep(page.chunk, page.key);
  const { jsx, handlers } = htmlToJsx(prepared);
  const widgets = widgetNames.filter((name) => jsx.includes(`<${name}`));
  const motion = motionNames.filter((name) => jsx.includes(`<${name}`));
  const imports = ['"use client";', ""];
  if (jsx.includes("<Link")) imports.push('import Link from "next/link";');
  if (handlers.size) imports.push('import { useKhirkaPage } from "@/components/khirka/store";');
  if (widgets.length) imports.push(`import { ${widgets.join(", ")} } from "@/components/khirka/widgets";`);
  if (motion.length) imports.push(`import { ${motion.join(", ")} } from "@/components/khirka/motion";`);
  const hook = handlers.size ? `  const { ${[...handlers].join(", ")} } = useKhirkaPage();\n` : "";
  const file = page.key.startsWith("article-")
    ? `app/articles/${page.key.slice("article-".length)}/page.tsx`
    : routes[page.key];
  if (!file) throw new Error("no route for " + page.key);
  const source = `${imports.join("\n")}

export default function Page() {
${hook}  return (
    ${jsx}
  );
}
`;
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, source);
  console.log(file, handlers.size ? [...handlers].join(",") : "static");
}

console.log("pages", pages.length);
