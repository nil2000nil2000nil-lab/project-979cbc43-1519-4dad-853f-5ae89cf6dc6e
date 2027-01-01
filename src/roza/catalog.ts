export type Lang = "fa" | "en";
export type L = { fa: string; en: string };
export type Gender = "women" | "men";

const l = (fa: string, en: string): L => ({ fa, en });

export const COLORS = {
  ember: { ...l("قهوه‌ای امبر", "Dark ember"), hex: "#4a2422", group: "brown" },
  cocoa: { ...l("کاکائویی", "Cocoa"), hex: "#5a3a2c", group: "brown" },
  tobacco: { ...l("تنباکویی", "Tobacco"), hex: "#6e4427", group: "brown" },
  camel: { ...l("شتری", "Camel"), hex: "#b58452", group: "camel" },
  bronze: { ...l("برنزی", "Bronze"), hex: "#a97c52", group: "camel" },
  ivory: { ...l("عاجی", "Ivory"), hex: "#f0e8d6", group: "light" },
  white: { ...l("سفید", "White"), hex: "#fbfaf7", group: "light" },
  stone: { ...l("سنگی", "Stone"), hex: "#c6b59d", group: "taupe" },
  taupe: { ...l("خاکی", "Taupe"), hex: "#8c7767", group: "taupe" },
  charcoal: { ...l("زغالی", "Charcoal"), hex: "#45423f", group: "dark" },
  black: { ...l("مشکی", "Black"), hex: "#1c1a1a", group: "dark" },
  indigo: { ...l("سرمه‌ای دنیم", "Indigo denim"), hex: "#29304a", group: "denim" },
  grey: { ...l("خاکستری دنیم", "Grey denim"), hex: "#7c7a78", group: "denim" },
} as const;
export type ColorKey = keyof typeof COLORS;

export const COLOR_GROUPS: Record<string, L & { hex: string }> = {
  brown: { ...l("قهوه‌ای", "Brown"), hex: "#4a2c24" },
  camel: { ...l("شتری و برنزی", "Camel & bronze"), hex: "#b58452" },
  light: { ...l("روشن", "Light"), hex: "#f0e8d6" },
  taupe: { ...l("خاکی و سنگی", "Taupe & stone"), hex: "#a59686" },
  dark: { ...l("تیره", "Dark"), hex: "#2e2b2a" },
  denim: { ...l("دنیم", "Denim"), hex: "#39405a" },
};

export const CATEGORIES: Record<string, L> = {
  manteau: l("مانتو", "Manteau"),
  coat: l("پالتو", "Overcoats"),
  trench: l("بارانی", "Trench coats"),
  suit: l("کت و شلوار", "Suits"),
  blazer: l("کت و بلیزر", "Jackets & blazers"),
  jacket: l("کاپشن", "Casual jackets"),
  blouse: l("شومیز و بلوز", "Blouses"),
  shirt: l("پیراهن مردانه", "Shirts"),
  tee: l("تیشرت", "T-shirts"),
  polo: l("پولوشرت", "Polo shirts"),
  dress: l("پیراهن روزمره", "Day dresses"),
  trousers: l("شلوار", "Trousers"),
  jeans: l("جین", "Jeans"),
  skirt: l("دامن", "Skirts"),
  knit: l("لباس بافت", "Knitwear"),
  shawl: l("شال", "Shawls"),
  scarf: l("روسری", "Headscarves"),
  bag: l("کیف", "Bags"),
  shoes: l("کفش", "Shoes"),
  accessory: l("اکسسوری", "Accessories"),
};

export type Product = {
  id: string;
  gender: Gender;
  cat: string;
  name: L;
  note: L;
  colors: [ColorKey, ColorKey];
  sizes: string[];
  isNew?: boolean;
  tryOn?: boolean;
};

const W = ["36", "38", "40", "42", "44"];
const M = ["48", "50", "52", "54", "56"];
const ONE = ["one"];

const p = (
  id: string,
  gender: Gender,
  cat: string,
  name: L,
  note: L,
  colors: [ColorKey, ColorKey],
  sizes: string[],
  flags: { isNew?: boolean; tryOn?: boolean } = {},
): Product => ({ id, gender, cat, name, note, colors, sizes, ...flags });

/** Sample catalogue: names and notes describe cut and styling only. Order = recommended order. */
export const PRODUCTS: Product[] = [
  p(
    "w-coat",
    "women",
    "coat",
    l("پالتو دو ردیف دکمه ماهان", "Mahan double-breasted coat"),
    l(
      "قد بلند، یقه پهن و جیب دردار؛ لایه بیرونی اصلی یک ست زمستانی.",
      "Long line, wide lapel and flap pockets; the outer layer a winter look is built on.",
    ),
    ["camel", "ember"],
    W,
    { isNew: true, tryOn: true },
  ),
  p(
    "suit",
    "men",
    "suit",
    l("کت و شلوار آرمان", "Arman two-piece suit"),
    l(
      "کت تک‌راسته دو دکمه با شلوار راسته؛ با پیراهن یا بافت ظریف.",
      "Single-breasted two-button jacket with straight trousers; wear with a shirt or a fine knit.",
    ),
    ["charcoal", "cocoa"],
    M,
    { tryOn: true },
  ),
  p(
    "manteau",
    "women",
    "manteau",
    l("مانتو کمربندی نیلا", "Nila belted manteau"),
    l(
      "یقه برگردان، آستین بلند و کمربند هم‌رنگ برای فرم دادن به کمر.",
      "Turn-down collar, long sleeves and a matching belt that shapes the waist.",
    ),
    ["cocoa", "ivory"],
    W,
    { isNew: true, tryOn: true },
  ),
  p(
    "m-coat",
    "men",
    "coat",
    l("پالتو بلند کاوه", "Kaveh long overcoat"),
    l(
      "تک‌راسته با خط شانه تمیز؛ روی کت یا بافت می‌نشیند.",
      "Single-breasted with a clean shoulder; cut to sit over a jacket or a knit.",
    ),
    ["camel", "charcoal"],
    M,
    { isNew: true, tryOn: true },
  ),
  p(
    "w-bag",
    "women",
    "bag",
    l("کیف دستی مهرا", "Mehra top-handle bag"),
    l("فرم ایستا، دسته کوتاه و قفل ساده.", "Structured shape, short handle and a plain clasp."),
    ["ember", "stone"],
    ONE,
    { isNew: true },
  ),
  p(
    "jacket",
    "men",
    "jacket",
    l("کاپشن کوتاه سامان", "Saman zip blouson"),
    l("یقه پیراهنی، زیپ سراسری و لبه کشباف.", "Shirt collar, full zip and ribbed hem."),
    ["tobacco", "charcoal"],
    M,
    { isNew: true, tryOn: true },
  ),
  p(
    "w-blazer",
    "women",
    "blazer",
    l("بلیزر تک‌دکمه سارا", "Sara one-button blazer"),
    l(
      "برش کمی آزاد با یقه انگلیسی؛ روی شومیز یا بافت نازک.",
      "Slightly relaxed cut with a notched lapel; over a blouse or a fine knit.",
    ),
    ["ivory", "charcoal"],
    W,
    { tryOn: true },
  ),
  p(
    "m-knit",
    "men",
    "knit",
    l("بافت گیس‌باف کیان", "Kian cable-knit sweater"),
    l(
      "یقه گرد با طرح گیس؛ زیر پالتو یا تنها.",
      "Crew neck with a cable pattern; under a coat or on its own.",
    ),
    ["ivory", "cocoa"],
    M,
    { tryOn: true },
  ),
  p(
    "trench",
    "women",
    "trench",
    l("بارانی کمربندی باران", "Baran belted trench"),
    l("دو ردیف دکمه، سرشانه پاگون‌دار و کمربند.", "Double-breasted with shoulder tabs and a belt."),
    ["stone", "taupe"],
    W,
    { isNew: true },
  ),
  p(
    "m-blazer",
    "men",
    "blazer",
    l("بلیزر جناغی راد", "Rad herringbone blazer"),
    l(
      "بافت جناغی ریز با جیب دردار؛ با شلوار سنگی هماهنگ است.",
      "Fine herringbone pattern with flap pockets; pairs with stone trousers.",
    ),
    ["cocoa", "charcoal"],
    M,
  ),
  p(
    "w-knit",
    "women",
    "knit",
    l("بافت یقه‌اسکی ترمه", "Termeh roll-neck sweater"),
    l("فرم آزاد با یقه بلند و مچ کشباف.", "Relaxed shape, high neck and ribbed cuffs."),
    ["stone", "cocoa"],
    W,
    { tryOn: true },
  ),
  p(
    "blouse",
    "women",
    "blouse",
    l("شومیز یقه‌ایستاده مروارید", "Morvarid high-neck blouse"),
    l("یقه ایستاده چین‌دار و مچ پهن.", "Gathered high neck and deep cuffs."),
    ["ivory", "cocoa"],
    W,
  ),
  p(
    "shirt",
    "men",
    "shirt",
    l("پیراهن کلاسیک نیما", "Nima classic shirt"),
    l(
      "یقه کلاسیک با پلاکت ساده؛ پایه هر ست رسمی.",
      "Classic collar and plain placket; the base of any tailored look.",
    ),
    ["white", "stone"],
    M,
  ),
  p(
    "w-trousers",
    "women",
    "trousers",
    l("شلوار پیله‌دار پانیذ", "Paniz pleated trousers"),
    l("کمر بلند، پاچه گشاد و خط اتوی مشخص.", "High waist, wide leg and a sharp crease."),
    ["charcoal", "ivory"],
    W,
  ),
  p(
    "m-trousers",
    "men",
    "trousers",
    l("شلوار پارچه‌ای بردیا", "Bardia tailored trousers"),
    l("برش باریک‌شونده با یک پیله.", "Gently tapered with a single pleat."),
    ["stone", "charcoal"],
    M,
  ),
  p(
    "skirt",
    "women",
    "skirt",
    l("دامن پلیسه ماهور", "Mahoor pleated skirt"),
    l("قد میدی با پلیسه‌های یکدست.", "Midi length with even pleats."),
    ["ember", "taupe"],
    W,
  ),
  p(
    "polo",
    "men",
    "polo",
    l("پولوشرت بافت آرین", "Aryan knitted polo"),
    l("آستین بلند با یقه نرم و سه دکمه.", "Long sleeves, soft collar and three buttons."),
    ["taupe", "ember"],
    M,
  ),
  p(
    "dress",
    "women",
    "dress",
    l("پیراهن بافت یلدا", "Yalda knit day dress"),
    l(
      "یقه بلند، آستین بلند و دامن کمی کلوش برای روز.",
      "High neck, long sleeves and a soft flare for daytime.",
    ),
    ["taupe", "ember"],
    W,
  ),
  p(
    "loafers",
    "men",
    "shoes",
    l("کفش لوفر پارسا", "Parsa loafers"),
    l("فرم کلاسیک بدون بند.", "Classic slip-on shape."),
    ["cocoa", "black"],
    ["41", "42", "43", "44", "45"],
  ),
  p(
    "boots",
    "women",
    "shoes",
    l("نیم‌بوت پاشنه‌دار آوا", "Ava heeled ankle boots"),
    l("پاشنه پهن و زیپ کناری.", "Block heel and side zip."),
    ["cocoa", "black"],
    ["37", "38", "39", "40", "41"],
  ),
  p(
    "shawl",
    "women",
    "shawl",
    l("شال ریشه‌دار سپیدار", "Sepidar fringed shawl"),
    l(
      "ابعاد بزرگ با لبه ریشه‌دار؛ روی مو یا روی شانه.",
      "Generous size with a fringed edge; over the hair or the shoulders.",
    ),
    ["taupe", "ember"],
    ONE,
  ),
  p(
    "scarf",
    "women",
    "scarf",
    l("روسری حاشیه‌دار مینا", "Mina bordered headscarf"),
    l("مربعی با حاشیه قهوه‌ای تیره.", "Square with a dark brown border."),
    ["ivory", "bronze"],
    ONE,
    { isNew: true },
  ),
  p(
    "tee",
    "men",
    "tee",
    l("تیشرت یقه‌گرد مانی", "Mani crew T-shirt"),
    l("فرم ایستا برای پوشیدن زیر کت یا کاپشن.", "Holds its shape under a blazer or jacket."),
    ["ivory", "cocoa"],
    M,
  ),
  p(
    "w-jeans",
    "women",
    "jeans",
    l("جین راسته رها", "Raha straight jeans"),
    l("کمر بلند و پاچه راسته.", "High waist and straight leg."),
    ["indigo", "grey"],
    W,
  ),
  p(
    "m-jeans",
    "men",
    "jeans",
    l("جین راسته سینا", "Sina straight jeans"),
    l("برش راسته و ساده.", "Plain straight cut."),
    ["indigo", "grey"],
    M,
  ),
  p(
    "m-bag",
    "men",
    "bag",
    l("کیف اداری داریوش", "Dariush briefcase"),
    l("در برگردان با سگک و دسته محکم.", "Buckled flap and a firm handle."),
    ["cocoa", "black"],
    ONE,
  ),
  p(
    "gloves",
    "women",
    "accessory",
    l("دستکش ظریف هما", "Homa slim gloves"),
    l("سه خط دوخت روی دست.", "Three stitched lines on the back."),
    ["cocoa", "ivory"],
    ["S", "M", "L"],
  ),
  p(
    "belt",
    "men",
    "accessory",
    l("کمربند کلاسیک سورن", "Soren classic belt"),
    l("سگک ساده با روکش کدر.", "Plain buckle with a muted finish."),
    ["cocoa", "black"],
    ["S", "M", "L"],
  ),
];

const byId = new Map(PRODUCTS.map((x) => [x.id, x]));
export const product = (id: string): Product => {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown product ${id}`);
  return found;
};

export const productImage = (id: string, color: number) => `p-${id}-${color + 1}`;

export type Model = { id: string; gender: Gender; name: L };
/** Neutral labels: these are generated studio models, not real people. */
export const MODELS: Model[] = [
  { id: "wa", gender: "women", name: l("مدل یک", "Model one") },
  { id: "wb", gender: "women", name: l("مدل دو", "Model two") },
  { id: "ma", gender: "men", name: l("مدل یک", "Model one") },
  { id: "mb", gender: "men", name: l("مدل دو", "Model two") },
];
export const tryImage = (model: string, id: string, color: number) =>
  `t-${model}-${id}-${color + 1}`;

/** What the studio photo shows alongside each try-on garment. */
export const TRY_WITH: Record<string, string[]> = {
  "w-coat": ["w-trousers", "boots"],
  manteau: ["w-trousers", "boots"],
  "w-blazer": ["blouse", "w-trousers", "boots"],
  "w-knit": ["skirt", "boots"],
  "m-coat": ["loafers"],
  suit: ["shirt", "loafers"],
  jacket: ["m-trousers", "loafers"],
  "m-knit": ["loafers"],
};

export type Look = { id: string; gender: Gender; image: string; name: L; note: L; items: string[] };
export const LOOKS: Look[] = [
  {
    id: "l1",
    gender: "women",
    image: "look-w1",
    name: l("صبح سرد تهران", "Cold Tehran morning"),
    note: l(
      "شتری، زغالی و امبر؛ سه رنگ که هر لایه را جدا نشان می‌دهند.",
      "Camel, charcoal and ember: three tones that keep every layer distinct.",
    ),
    items: ["w-coat", "w-knit", "w-trousers", "scarf", "w-bag", "boots"],
  },
  {
    id: "l2",
    gender: "women",
    image: "look-w2",
    name: l("لایه‌های امبر", "Layers of ember"),
    note: l(
      "یک رنگ در چند بافت؛ شال خاکی فاصله را نرم می‌کند.",
      "One colour across several textures, softened by a taupe shawl.",
    ),
    items: ["manteau", "blouse", "skirt", "shawl", "gloves", "boots"],
  },
  {
    id: "l3",
    gender: "men",
    image: "look-m1",
    name: l("قرار کاری", "The meeting"),
    note: l(
      "زغالی با چرم قهوه‌ای؛ رسمی اما نه خشک.",
      "Charcoal with brown leather tones; tailored without stiffness.",
    ),
    items: ["suit", "shirt", "belt", "m-bag", "loafers"],
  },
  {
    id: "l4",
    gender: "men",
    image: "look-m2",
    name: l("آخر هفته پاییزی", "Autumn weekend"),
    note: l(
      "کاپشن تنباکویی روی بافت عاجی، با شلوار سنگی.",
      "A tobacco jacket over ivory knit, with stone trousers.",
    ),
    items: ["jacket", "m-knit", "m-trousers", "loafers"],
  },
];

export const SIZE_ONE = l("تک‌سایز", "One size");

/* ---------- search, filter, sort ---------- */
export type Filters = {
  gender?: string | undefined;
  cat?: string | undefined;
  color?: string | undefined;
  size?: string | undefined;
  sort?: string | undefined;
};

export function filterProducts(f: Filters, lang: Lang): Product[] {
  const out = PRODUCTS.filter(
    (x) =>
      (!f.gender || x.gender === f.gender) &&
      (!f.cat || x.cat === f.cat) &&
      (!f.color || x.colors.some((c) => COLORS[c].group === f.color)) &&
      (!f.size || x.sizes.includes(f.size)),
  );
  if (f.sort === "new") out.sort((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false));
  if (f.sort === "az") out.sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  return out;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s-]+/g, "");

export function searchProducts(q: string): Product[] {
  const words = q.trim().split(/\s+/).map(norm).filter(Boolean);
  if (!words.length) return [];
  return PRODUCTS.filter((x) => {
    const c = CATEGORIES[x.cat];
    const hay = norm(
      [
        x.name.fa,
        x.name.en,
        c?.fa,
        c?.en,
        ...x.colors.flatMap((k) => [COLORS[k].fa, COLORS[k].en]),
        x.gender,
        x.gender === "women" ? "زنانه" : "مردانه",
      ].join("|"),
    );
    return words.every((w) => hay.includes(w));
  });
}
