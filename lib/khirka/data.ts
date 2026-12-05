export type Comment = {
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

export const PRODUCTS: Product[] = [
  {
    "slug": "rose-tote",
    "tone": "shop-tote",
    "name": "The Khirka Tote",
    "price": 16,
    "desc": "Heavy canvas, natural undyed cotton, with our mark printed in charcoal.",
    "edition": "One size &middot; Natural canvas"
  },
  {
    "slug": "est-pin",
    "tone": "shop-pin",
    "name": "Est. 2026 Enamel Pin",
    "price": 8,
    "desc": "A small brass and enamel pin marking the year we began.",
    "edition": "25mm &middot; Brass and enamel"
  },
  {
    "slug": "ya-nur-print",
    "tone": "shop-print",
    "name": "“Ya Nur” Calligraphy Print",
    "price": 28,
    "desc": "A framed giclee print of a single word: light. In traditional thuluth script.",
    "edition": "A3 &middot; Framed, limited run"
  },
  {
    "slug": "first-decade",
    "tone": "shop-issues",
    "name": "The First Year, Bound",
    "price": 45,
    "desc": "Our first year of back issues, rebound in a single cloth-covered volume.",
    "edition": "Cloth-bound &middot; 240 pages"
  },
  {
    "slug": "reading-bookmarks",
    "tone": "shop-bookmarks",
    "name": "Reading List Bookmarks",
    "price": 12,
    "desc": "Six card bookmarks, each carrying a short line from a different Sufi teacher.",
    "edition": "Set of 6 &middot; Letterpress card"
  },
  {
    "slug": "journal-pen",
    "tone": "shop-pen",
    "name": "The Khirka Fountain Pen",
    "price": 38,
    "desc": "Ivory barrel, gold-plated nib, engraved with our mark along the cap.",
    "edition": "Medium nib &middot; Ivory resin"
  }
];

export const ARTICLES: ArticleMeta[] = [
  {
    "id": "interview-shaykh-ridwan",
    "title": "The Heart Before the Argument",
    "section": "Interviews",
    "dek": "A British-born imam on raising a congregation that argues less and listens more: to its own young people, and to its neighbours."
  },
  {
    "id": "commentary-discourse-machine",
    "title": "The Discourse Doesn't Care What You Actually Said",
    "section": "Commentary",
    "dek": "A short case for reading the whole thread before you respond to it, and why almost no one does."
  },
  {
    "id": "podcast-between-the-prayers",
    "title": "What “Between the Prayers” Gets Right About Faith in Modern Britain",
    "section": "Commentary",
    "dek": "A close listen to a podcast that talks to ordinary British Muslims about the unglamorous texture of daily practice."
  },
  {
    "id": "culture-rumi-in-translation",
    "title": "Rumi in Translation: What We Gain, and What We Lose",
    "section": "Culture",
    "dek": "English readers have never had more Rumi to choose from. What gets carried across, and what quietly disappears in the crossing."
  },
  {
    "id": "heritage-cotswolds-khanqah",
    "title": "The Lodge in the Cotswolds: A Forgotten Corner of British Islam",
    "section": "Heritage",
    "dek": "In a farmhouse outside Stroud, a small circle of English converts kept a Sufi order alive for half a century, almost unnoticed."
  },
  {
    "id": "stewardship-common-good",
    "title": "Amanah: What We Owe the Places We Live",
    "section": "Stewardship",
    "dek": "On the Islamic concept of trusteeship, and what it might ask of British Muslims (and everyone else) as neighbours, citizens, and custodians of a shared country."
  },
  {
    "id": "books-bezels-of-wisdom",
    "title": "The Bezels of Wisdom, Reissued",
    "section": "Books",
    "dek": "A demanding, occasionally maddening text gets a translation patient enough to match it."
  }
];

export const SEED_COMMENTS: Record<string, Comment[]> = {
  "interview-shaykh-ridwan": [
    {
      "id": "c1",
      "name": "Aisha Rahman",
      "date": "3 days ago",
      "text": "This mirrors what I have seen in my own community. The quiet work rarely gets the credit it deserves.",
      "likes": 8,
      "dislikes": 0,
      "status": "approved",
      "replies": [
        {
          "id": "c1r1",
          "name": "Daniel Foster",
          "date": "2 days ago",
          "text": "Agreed. It is easy to point at the loud extremes and forget how much repair happens in ordinary weekly gatherings.",
          "likes": 3,
          "dislikes": 0,
          "status": "approved",
          "replies": []
        }
      ]
    },
    {
      "id": "c2",
      "name": "Tom Whitfield",
      "date": "2 days ago",
      "text": "Would love to hear more about how the shaykh handles disagreement within the congregation itself, not just with outsiders.",
      "likes": 5,
      "dislikes": 1,
      "status": "approved",
      "replies": []
    }
  ],
  "commentary-discourse-machine": [
    {
      "id": "c3",
      "name": "Priya Nathan",
      "date": "1 day ago",
      "text": "This is the piece I keep sending to people after every pile on cycle. Slowing down really is the hard part.",
      "likes": 12,
      "dislikes": 0,
      "status": "approved",
      "replies": [
        {
          "id": "c3r1",
          "name": "Sadia Malik",
          "date": "1 day ago",
          "text": "The bit about the transcript being mildly disappointing really got me.",
          "likes": 6,
          "dislikes": 0,
          "status": "approved",
          "replies": []
        }
      ]
    },
    {
      "id": "c4",
      "name": "Chris Underhill",
      "date": "20 hours ago",
      "text": "Good piece, though I think it lets platforms off a little easy. The incentives are built to reward speed over care.",
      "likes": 9,
      "dislikes": 2,
      "status": "approved",
      "replies": []
    }
  ],
  "podcast-between-the-prayers": [
    {
      "id": "c5",
      "name": "Farah Iqbal",
      "date": "4 days ago",
      "text": "Been listening since season one. The episode with the retreat cook is still my favourite.",
      "likes": 7,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    },
    {
      "id": "c6",
      "name": "Michael Osei",
      "date": "2 days ago",
      "text": "Not a regular listener but this review has convinced me to start. Sounds like exactly the kind of quiet, honest format we need more of.",
      "likes": 4,
      "dislikes": 0,
      "status": "approved",
      "replies": [
        {
          "id": "c6r1",
          "name": "Farah Iqbal",
          "date": "1 day ago",
          "text": "Start with the paramedic episode, it is a great entry point.",
          "likes": 5,
          "dislikes": 0,
          "status": "approved",
          "replies": []
        }
      ]
    }
  ],
  "culture-rumi-in-translation": [
    {
      "id": "c7",
      "name": "Elena Petrov",
      "date": "5 days ago",
      "text": "Studied Persian literature at university and this captures the translation problem perfectly. The theological scaffolding really does vanish first.",
      "likes": 10,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    },
    {
      "id": "c8",
      "name": "James Okoro",
      "date": "3 days ago",
      "text": "Genuinely did not know there was this much lost in the popular versions. Which translation would you recommend to start with?",
      "likes": 3,
      "dislikes": 0,
      "status": "approved",
      "replies": [
        {
          "id": "c8r1",
          "name": "Farah Whitcombe",
          "date": "3 days ago",
          "text": "Coleman Barks is a lovely gateway, but pair it with a scholarly edition once you are hooked. That is where the Quranic layer comes back.",
          "likes": 8,
          "dislikes": 0,
          "status": "approved",
          "replies": []
        }
      ]
    }
  ],
  "heritage-cotswolds-khanqah": [
    {
      "id": "c9",
      "name": "Robert Aldous",
      "date": "6 days ago",
      "text": "I used to walk past that gate as a child and never knew what it was. Thank you for finally explaining it.",
      "likes": 15,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    },
    {
      "id": "c10",
      "name": "Nadia Hussain",
      "date": "4 days ago",
      "text": "Do you know if there are any plans to preserve the building, or is it just waiting for a private sale?",
      "likes": 6,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    }
  ],
  "stewardship-common-good": [
    {
      "id": "c11",
      "name": "Grace Ellison",
      "date": "2 days ago",
      "text": "Amanah is such a useful word. Wish English had a single term that carried this much weight.",
      "likes": 11,
      "dislikes": 0,
      "status": "approved",
      "replies": [
        {
          "id": "c11r1",
          "name": "Yusuf Hartley",
          "date": "2 days ago",
          "text": "That is exactly why we did not try to translate it fully in the piece. Some words are worth borrowing whole.",
          "likes": 9,
          "dislikes": 0,
          "status": "approved",
          "replies": []
        }
      ]
    },
    {
      "id": "c12",
      "name": "Hassan Malik",
      "date": "1 day ago",
      "text": "Appreciate that this did not turn into a lecture. More of this tone please.",
      "likes": 7,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    }
  ],
  "books-bezels-of-wisdom": [
    {
      "id": "c13",
      "name": "Laura Bennett",
      "date": "3 days ago",
      "text": "Ordered a copy on the strength of this review. The endnotes point sold me.",
      "likes": 6,
      "dislikes": 0,
      "status": "approved",
      "replies": []
    },
    {
      "id": "c14",
      "name": "Omar Siddiqui",
      "date": "1 day ago",
      "text": "Fusus al-Hikam broke me the first time I tried it unaided. Glad there is finally a translation that does not pretend it is easy.",
      "likes": 8,
      "dislikes": 1,
      "status": "approved",
      "replies": []
    }
  ]
};

export const TAKEN_USERNAMES: string[] = [
  "admin",
  "aisharahman",
  "chrisunderhill",
  "danielfoster",
  "editor",
  "elenapetrov",
  "farahiqbal",
  "farahwhitcombe",
  "graceellison",
  "hassanmalik",
  "jamesokoro",
  "khirka",
  "laurabennett",
  "michaelosei",
  "moderator",
  "nadiahussain",
  "omarsiddiqui",
  "priyanathan",
  "robertaldous",
  "sadiamalik",
  "support",
  "tomwhitfield",
  "yusufhartley"
];

export const PRODUCT_ART: Record<string, string> = {
  "shop-tote": "<defs><pattern id=\"dp0\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#F4EFE4\" opacity=\"0.1\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#A6342A\"/><path d=\"M330 230 V180 a70 70 0 0 1 140 0 V230\" fill=\"none\" stroke=\"#0E0E0E\" stroke-width=\"16\"/><path d=\"M240 230 H560 L590 500 H210Z\" fill=\"#CFC4AE\"/><path d=\"M442.5,377.6 L415.6,375.6 L417.6,402.5 L400.0,382.0 L382.4,402.5 L384.4,375.6 L357.5,377.6 L378.0,360.0 L357.5,342.4 L384.4,344.4 L382.4,317.5 L400.0,338.0 L417.6,317.5 L415.6,344.4 L442.5,342.4 L422.0,360.0Z\" fill=\"#0E0E0E\"/><rect width=\"800\" height=\"600\" fill=\"url(#dp0)\"/>",
  "shop-pin": "<defs><pattern id=\"dp1\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#0E0E0E\" opacity=\"0.13\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#E6DDCB\"/><circle cx=\"400\" cy=\"300\" r=\"170\" fill=\"#C9A15B\"/><circle cx=\"400\" cy=\"300\" r=\"150\" fill=\"#0E0E0E\"/><path d=\"M510.9,345.9 L441.0,341.0 L445.9,410.9 L400.0,358.0 L354.1,410.9 L359.0,341.0 L289.1,345.9 L342.0,300.0 L289.1,254.1 L359.0,259.0 L354.1,189.1 L400.0,242.0 L445.9,189.1 L441.0,259.0 L510.9,254.1 L458.0,300.0Z\" fill=\"#A6342A\"/><text x=\"400\" y=\"314\" text-anchor=\"middle\" font-family=\"Anton, Impact, sans-serif\" font-size=\"40\" fill=\"#F4EFE4\">2026</text><rect width=\"800\" height=\"600\" fill=\"url(#dp1)\"/>",
  "shop-print": "<defs><pattern id=\"dp2\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#0E0E0E\" opacity=\"0.13\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#E6DDCB\"/><rect x=\"250\" y=\"90\" width=\"300\" height=\"420\" fill=\"#0E0E0E\"/><rect x=\"272\" y=\"112\" width=\"256\" height=\"376\" fill=\"#F4EFE4\"/><text x=\"400\" y=\"345\" text-anchor=\"middle\" font-family=\"Reem Kufi, sans-serif\" font-size=\"150\" font-weight=\"600\" fill=\"#A6342A\">نور</text><rect x=\"340\" y=\"420\" width=\"120\" height=\"3\" fill=\"#0E0E0E\"/><rect width=\"800\" height=\"600\" fill=\"url(#dp2)\"/>",
  "shop-issues": "<defs><pattern id=\"dp3\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#0E0E0E\" opacity=\"0.13\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#E6DDCB\"/><rect x=\"260\" y=\"110\" width=\"300\" height=\"400\" fill=\"#0E0E0E\"/><rect x=\"250\" y=\"120\" width=\"26\" height=\"390\" fill=\"#A6342A\"/><rect x=\"300\" y=\"190\" width=\"220\" height=\"4\" fill=\"#C9A15B\"/><rect x=\"300\" y=\"420\" width=\"220\" height=\"4\" fill=\"#C9A15B\"/><text x=\"410\" y=\"300\" text-anchor=\"middle\" font-family=\"Anton, Impact, sans-serif\" font-size=\"54\" fill=\"#F4EFE4\">KHIRKA</text><text x=\"410\" y=\"360\" text-anchor=\"middle\" font-family=\"Work Sans, sans-serif\" font-size=\"20\" letter-spacing=\"6\" fill=\"#C9A15B\">THE FIRST YEAR</text><rect width=\"800\" height=\"600\" fill=\"url(#dp3)\"/>",
  "shop-bookmarks": "<defs><pattern id=\"dp4\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#0E0E0E\" opacity=\"0.13\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#F4EFE4\"/><path d=\"M280 90 h60 v360 l-30 -34 l-30 34Z\" fill=\"#0E0E0E\"/><path d=\"M370 90 h60 v360 l-30 -34 l-30 34Z\" fill=\"#A6342A\"/><path d=\"M460 90 h60 v360 l-30 -34 l-30 34Z\" fill=\"#C9A15B\"/><rect width=\"800\" height=\"600\" fill=\"url(#dp4)\"/>",
  "shop-pen": "<defs><pattern id=\"dp5\" width=\"11\" height=\"11\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5.5\" cy=\"5.5\" r=\"1.7\" fill=\"#0E0E0E\" opacity=\"0.13\"/></pattern></defs><rect width=\"800\" height=\"600\" fill=\"#F4EFE4\"/><g transform=\"rotate(-35 400 300)\"><rect x=\"170\" y=\"268\" width=\"380\" height=\"64\" rx=\"12\" fill=\"#0E0E0E\"/><rect x=\"500\" y=\"262\" width=\"22\" height=\"76\" fill=\"#C9A15B\"/><path d=\"M550 276 L660 300 L550 324Z\" fill=\"#C9A15B\"/><rect x=\"600\" y=\"298\" width=\"40\" height=\"4\" fill=\"#0E0E0E\"/></g><path d=\"M150 470 C260 420 360 520 470 460 S650 430 700 470\" fill=\"none\" stroke=\"#A6342A\" stroke-width=\"12\" stroke-linecap=\"round\"/><rect width=\"800\" height=\"600\" fill=\"url(#dp5)\"/>"
};

export const SHIPPING = 3.5;

export function money(n: number) {
  return "£" + n.toFixed(2).replace(/\.00$/, "");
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
