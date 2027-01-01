import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import {
  CATEGORIES,
  COLOR_GROUPS,
  PRODUCTS,
  filterProducts,
  product,
  productImage,
  type Filters,
} from "./catalog";
import { NAV, Wordmark } from "./Header";
import { goTo, useLang, useStore } from "./store";
import { Btn, Field, Pic, ProductCard, Reveal, inputCls, isEmail, useSizeLabel } from "./ui";

const ALL = "all";

function Pick({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  options: [string, string][];
  all?: string;
}) {
  return (
    <Select
      value={value ?? (all ? ALL : (options[0]?.[0] ?? ""))}
      onValueChange={(v) => onChange(v === ALL ? undefined : v)}
    >
      <SelectTrigger
        aria-label={label}
        className="h-11 w-full rounded-sm border-input bg-card text-sm shadow-none"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {all && (
          <SelectItem value={ALL} className="min-h-10">
            {all}
          </SelectItem>
        )}
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v} className="min-h-10">
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Collection() {
  const { t, lang, num } = useLang();
  const { filters: f, setFilters } = useStore();
  const size = useSizeLabel();
  const [shown, setShown] = useState(8);
  const list = filterProducts(f, lang);
  const scope = PRODUCTS.filter((p) => !f.gender || p.gender === f.gender);
  const cats = Object.entries(CATEGORIES)
    .filter(([k]) => scope.some((p) => p.cat === k))
    .map(([k, v]): [string, string] => [k, t(v)]);
  const sizes = [
    ...new Set(scope.filter((p) => !f.cat || p.cat === f.cat).flatMap((p) => p.sizes)),
  ].sort((a, b) => Number(a) - Number(b) || 0);
  const active = !!(f.gender || f.cat || f.color || f.size);
  const set = (v: Partial<Filters>) => {
    setShown(8);
    setFilters({ ...f, ...v });
  };

  return (
    <section id="collection" aria-labelledby="col-h" className="section-y">
      <div className="shell">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <h2 id="col-h" className="h-section text-ember">
            {t("منتخب رزا", "The ROZA selection")}
          </h2>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {num(list.length)}{" "}
            {t("محصول نمونه", list.length === 1 ? "sample piece" : "sample pieces")}
          </p>
        </div>
        <div
          role="group"
          aria-label={t("فیلترها", "Filters")}
          className="mb-8 grid grid-cols-2 gap-3 border-y border-border py-4 md:grid-cols-4 lg:grid-cols-[repeat(4,minmax(0,10.5rem))_1fr_auto] lg:items-center"
        >
          <Pick
            label={t("مجموعه", "Collection")}
            value={f.gender}
            all={t("زنانه و مردانه", "Women and men")}
            options={[
              ["women", t("زنانه", "Women")],
              ["men", t("مردانه", "Men")],
            ]}
            onChange={(gender) =>
              set({
                gender,
                cat:
                  gender && f.cat && !PRODUCTS.some((p) => p.gender === gender && p.cat === f.cat)
                    ? undefined
                    : f.cat,
                size: undefined,
              })
            }
          />
          <Pick
            label={t("دسته", "Category")}
            value={f.cat}
            all={t("همه دسته‌ها", "All categories")}
            options={cats}
            onChange={(cat) => set({ cat, size: undefined })}
          />
          <Pick
            label={t("سایز", "Size")}
            value={f.size}
            all={t("همه سایزها", "All sizes")}
            options={sizes.map((s) => [s, size(s)])}
            onChange={(v) => set({ size: v })}
          />
          <Pick
            label={t("مرتب‌سازی", "Sort")}
            value={f.sort}
            options={[
              ["rec", t("پیشنهاد رزا", "Recommended")],
              ["new", t("تازه‌ترین", "New arrivals")],
              ["az", t("الفبا", "Alphabetical")],
            ]}
            onChange={(v) => set({ sort: v === "rec" ? undefined : v })}
          />
          <div
            role="group"
            aria-label={t("رنگ", "Colour")}
            className="col-span-2 -mx-1.5 flex lg:col-span-1 lg:justify-center"
          >
            {Object.entries(COLOR_GROUPS).map(([k, c]) => (
              <button
                key={k}
                type="button"
                aria-label={t(c)}
                title={t(c)}
                aria-pressed={f.color === k}
                onClick={() => set({ color: f.color === k ? undefined : k })}
                className="flex size-11 items-center justify-center"
              >
                <span
                  className={cn(
                    "size-6 rounded-full border border-foreground/25 ring-offset-2 ring-offset-background transition-shadow duration-200",
                    f.color === k && "ring-2 ring-ember",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!active}
            onClick={() =>
              set({ gender: undefined, cat: undefined, color: undefined, size: undefined })
            }
            className="col-span-2 min-h-11 justify-self-end text-sm text-ember transition-opacity disabled:opacity-0 max-lg:disabled:hidden md:col-span-2 lg:col-span-1"
          >
            <span className="link-line">{t("پاک کردن فیلترها", "Clear filters")}</span>
          </button>
        </div>
        {list.length ? (
          <div
            key={`${f.gender}${f.cat}${f.color}${f.size}${f.sort}`}
            className="anim-fade grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
          >
            {list.slice(0, shown).map((p, i) => (
              <ProductCard key={p.id} p={p} i={i % 4} />
            ))}
          </div>
        ) : (
          <div className="anim-fade grid justify-items-center gap-5 py-16 text-center">
            <p className="text-lg">
              {t("با این ترکیب، نمونه‌ای نداریم.", "No sample piece matches this combination.")}
            </p>
            <Btn
              tone="line"
              onClick={() =>
                set({ gender: undefined, cat: undefined, color: undefined, size: undefined })
              }
            >
              {t("نمایش همه محصولات", "Show all pieces")}
            </Btn>
          </div>
        )}
        {list.length > shown && (
          <div className="mt-9 text-center">
            <Btn tone="line" onClick={() => setShown(shown + 12)}>
              {t("نمایش بیشتر", "Show more")}
            </Btn>
          </div>
        )}
      </div>
    </section>
  );
}

export function Accessories() {
  const { t } = useLang();
  const { open } = useStore();
  return (
    <section aria-labelledby="acc-h" className="border-t border-border">
      <div className="shell section-y grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 id="acc-h" className="h-section text-ember">
            {t("تکه‌هایی که ست را می‌بندند", "The pieces that finish it")}
          </h2>
          <p className="mt-3 max-w-[48ch] text-muted-foreground">
            {t(
              "کیف، کفش، شال، روسری و جزئیات کوچک؛ در همان رنگ‌های لباس.",
              "Bags, shoes, shawls, scarves and small details, in the same colours as the clothes.",
            )}
          </p>
          <ul className="mt-6 grid sm:grid-cols-2 sm:gap-x-8">
            {["w-bag", "scarf", "shawl", "boots", "gloves", "m-bag", "loafers", "belt"].map(
              (id, i) => {
                const p = product(id);
                const c = CATEGORIES[p.cat];
                return (
                  <li key={id}>
                    <Reveal kind="side" i={i % 4}>
                      <button
                        type="button"
                        onClick={() => open({ type: "product", id, color: 0 })}
                        className="group grid w-full grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-4 border-b border-border py-3 text-start"
                      >
                        <span className="relative aspect-square overflow-hidden rounded-sm bg-secondary">
                          <Pic
                            name={productImage(id, 0)}
                            alt=""
                            className="transition-transform duration-500 ease-roza group-hover:scale-110"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[0.95rem] font-medium group-hover:text-ember">
                            {t(p.name)}
                          </span>
                          <span className="text-sm text-muted-foreground">{c && t(c)}</span>
                        </span>
                      </button>
                    </Reveal>
                  </li>
                );
              },
            )}
          </ul>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-md max-lg:order-first">
          <Reveal kind="lapel" className="absolute inset-0">
            <Pic
              name="accessories"
              sizes="(min-width:1024px) 45vw, 95vw"
              alt={t(
                "کیف قهوه‌ای، روسری عاجی، دستکش و نیم‌بوت روی سنگ تراورتن",
                "Brown bag, ivory scarf, gloves and ankle boots on travertine",
              )}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Offers() {
  const { t, rtl } = useLang();
  const { setFilters } = useStore();
  const Fwd = rtl ? ArrowLeft : ArrowRight;
  const picks: { title: string; text: string; f: Filters }[] = [
    {
      title: t("پالتوهای فصل", "Coats of the season"),
      text: t("چهار رنگ برای لایه بیرونی", "Four colours for the outer layer"),
      f: { cat: "coat" },
    },
    {
      title: t("بافت‌های روشن و تیره", "Knits, light and dark"),
      text: t("برای زیر پالتو یا تنها", "Under a coat or on their own"),
      f: { cat: "knit" },
    },
    {
      title: t("همه در طیف قهوه‌ای", "All in brown"),
      text: t("تکه‌هایی که راحت ست می‌شوند", "Pieces that combine easily"),
      f: { color: "brown" },
    },
  ];
  return (
    <section
      id="offers"
      aria-labelledby="off-h"
      className="relative overflow-hidden bg-ember-deep text-pearl"
    >
      <div className="relative aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
        <Reveal kind="lapel" className="absolute inset-0">
          <Pic
            name="offers"
            sizes="100vw"
            className={cn(!rtl && "lg:-scale-x-100")}
            style={{ objectPosition: "40% 50%" }}
            alt={t(
              "ردیف پالتوهای قهوه‌ای، شتری، زغالی و عاجی روی رگال",
              "A rail of brown, camel, charcoal and ivory coats",
            )}
          />
        </Reveal>
      </div>
      <div className="shell relative lg:py-16">
        <div className="-mx-[clamp(1rem,4vw,3.5rem)] bg-ember px-[clamp(1rem,4vw,3.5rem)] py-10 lg:mx-0 lg:ms-auto lg:w-[30rem] lg:rounded-md lg:p-10">
          <h2 id="off-h" className="h-section text-ivory">
            {t("انتخاب‌های ویژه", "Special selections")}
          </h2>
          <p className="mt-3 text-pearl/85">
            {t(
              "سه مسیر کوتاه به تکه‌هایی که رزا برای این فصل کنار هم گذاشته است.",
              "Three short routes to the pieces ROZA has set side by side this season.",
            )}
          </p>
          <ul className="mt-6">
            {picks.map((x, i) => (
              <li key={x.title}>
                <Reveal i={i}>
                  <button
                    type="button"
                    onClick={() => setFilters(x.f, true)}
                    className="group flex w-full items-center justify-between gap-4 border-t border-pearl/25 py-4 text-start"
                  >
                    <span>
                      <span className="block text-lg text-ivory">{x.title}</span>
                      <span className="text-sm text-pearl/80">{x.text}</span>
                    </span>
                    <Fwd className="size-5 shrink-0 stroke-[1.4] transition-transform duration-300 ltr:group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5" />
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  const { t } = useLang();
  const { open } = useStore();
  const steps = [
    {
      title: t("روی مدل ببینید", "See it on a model"),
      text: t("رنگ‌ها را روی دو مدل مقایسه کنید.", "Compare colours on two models."),
      cta: t("پرو آنلاین", "Virtual try-on"),
      go: () => goTo("fitting"),
    },
    {
      title: t("سایز را بسنجید", "Check your size"),
      text: t(
        "اندازه‌های خودتان را کنار جدول بگذارید.",
        "Put your own measurements beside the chart.",
      ),
      cta: t("راهنمای سایز", "Size guide"),
      go: () => open({ type: "sizes", gender: "women" }),
    },
    {
      title: t("سؤالتان را بنویسید", "Write your question"),
      text: t("فرم تماس همیشه در گوشه صفحه است.", "The contact form is always in the corner."),
      cta: t("تماس با ما", "Contact us"),
      go: () => open({ type: "contact" }),
    },
  ];
  return (
    <section aria-labelledby="exp-h" className="section-y">
      <div className="shell grid gap-9 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <div className="relative aspect-[4/5] overflow-hidden rounded-md max-md:aspect-[4/3]">
          <Reveal kind="settle" className="absolute inset-0">
            <Pic
              name="experience"
              sizes="(min-width:768px) 36vw, 95vw"
              alt={t(
                "اتاق پرو با آینه قوس‌دار و پرده قهوه‌ای",
                "Fitting room with an arched mirror and brown curtain",
              )}
            />
          </Reveal>
        </div>
        <div className="self-center">
          <h2 id="exp-h" className="h-section text-ember">
            {t("تجربه مشتریان، بدون اغراق", "Customer experience, without invention")}
          </h2>
          <p className="mt-3 max-w-[56ch] leading-loose text-muted-foreground">
            {t(
              "هنوز نظری منتشر نشده است. اینجا فقط جای نظر خریداران واقعی است. تا آن زمان، این سه راه کمک می‌کند با اطمینان بیشتری انتخاب کنید.",
              "No reviews are published yet. This space is kept for real customers only. Until then, three ways to choose with more confidence.",
            )}
          </p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Reveal i={i} className="h-full">
                  <div className="flex h-full flex-col gap-2 rounded-md border border-border bg-card p-5">
                    <h3 className="font-medium">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                    <button
                      type="button"
                      onClick={s.go}
                      className="mt-auto min-h-11 self-start text-sm text-ember"
                    >
                      <span className="link-line">{s.cta}</span>
                    </button>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Story() {
  const { t } = useLang();
  const values = [
    [
      t("کیفیت", "Quality"),
      t("برش و دوخت پیش از هر تزئین می‌آید.", "Cut and stitching come before any decoration."),
    ],
    [
      t("هماهنگی", "Coordination"),
      t("رنگ هر تکه در کنار بقیه انتخاب می‌شود.", "Each colour is chosen beside the others."),
    ],
    [
      t("ماندگاری", "Longevity"),
      t("فرم‌هایی که با پایان فصل تمام نمی‌شوند.", "Shapes that do not end with the season."),
    ],
  ];
  return (
    <section aria-labelledby="story-h" className="bg-secondary">
      <div className="shell section-y">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <Reveal kind="drop">
            <h2 id="story-h" className="h-display max-w-[16ch] text-ember">
              {t("کمتر، اما کنار هم درست", "Fewer things, right together")}
            </h2>
          </Reveal>
          <dl className="grid gap-5 sm:grid-cols-3">
            {values.map(([k, v], i) => (
              <Reveal key={k} i={i}>
                <dt className="font-medium text-ember">{k}</dt>
                <dd className="mt-1 text-sm text-cocoa">{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-md sm:aspect-[21/9]">
          <Reveal kind="lapel" className="absolute inset-0">
            <Pic
              name="story"
              sizes="95vw"
              className="drift"
              alt={t(
                "پالتوهای تاشده قهوه‌ای، شتری و عاجی کنار قرقره و قیچی خیاطی",
                "Folded brown, camel and ivory coats beside thread and tailoring shears",
              )}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "bad" | "ok">("idle");
  return (
    <section aria-labelledby="nl-h" className="section-y">
      <div className="shell grid items-start gap-7 md:grid-cols-2 md:gap-16">
        <Reveal kind="side">
          <h2 id="nl-h" className="h-section text-ember">
            {t("خبر تازه‌های رزا", "News from ROZA")}
          </h2>
          <p className="mt-2 max-w-[46ch] text-muted-foreground">
            {t(
              "این فرم فعلاً نمایشی است: نشانی را بررسی می‌کند اما جایی ذخیره یا ارسال نمی‌کند.",
              "This form is a demonstration for now: it checks the address but does not store or send it.",
            )}
          </p>
        </Reveal>
        <Reveal i={1}>
          <form
            noValidate
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setState(isEmail(email) ? "ok" : "bad");
            }}
          >
            <Field
              id="nl-email"
              label={t("ایمیل", "Email")}
              error={
                state === "bad"
                  ? t(
                      "نشانی ایمیل کامل نیست؛ مثل name@example.com",
                      "That address looks incomplete, for example name@example.com",
                    )
                  : undefined
              }
            >
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="nl-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  aria-invalid={state === "bad"}
                  aria-describedby={state === "bad" ? "nl-email-err" : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setState("idle");
                  }}
                  className={inputCls}
                  placeholder="name@example.com"
                />
                <Btn type="submit" className="shrink-0">
                  {t("بررسی عضویت", "Try sign-up")}
                </Btn>
              </div>
            </Field>
            {state === "ok" && (
              <p
                role="status"
                className="anim-line rounded-sm bg-secondary px-4 py-3 text-sm text-ember"
              >
                {t(
                  "نشانی درست است. چون نسخه نمایشی است، عضویتی ثبت نشد.",
                  "The address is valid. As this is a demonstration, no subscription was made.",
                )}
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const { open } = useStore();
  const cls = "min-h-10 text-start text-pearl/85 hover:text-ivory";
  return (
    <footer className="bg-ember text-pearl">
      <div className="shell grid gap-10 pt-16 pb-24 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Reveal>
          <Wordmark className="text-2xl text-ivory sm:text-4xl" />
          <p className="mt-5 max-w-[38ch] text-pearl/85">
            {t(
              "پوشاک زنانه و مردانه، تولید رزا. تهران؛ فروش آنلاین و حضوری برای سراسر ایران.",
              "Women’s and men’s clothing, produced by ROZA. Tehran, online and in person, for all of Iran.",
            )}
          </p>
          <Btn tone="ghost" className="mt-6" onClick={() => open({ type: "contact" })}>
            {t("تماس با ما", "Contact us")}
          </Btn>
        </Reveal>
        <nav
          aria-label={t("بخش‌های صفحه", "Page sections")}
          className="grid content-start justify-items-start"
        >
          {NAV.map((n) => (
            <button key={n.id} type="button" className={cls} onClick={() => goTo(n.id)}>
              {t(n)}
            </button>
          ))}
        </nav>
        <div className="grid content-start justify-items-start">
          <button
            type="button"
            className={cls}
            onClick={() => open({ type: "sizes", gender: "women" })}
          >
            {t("راهنمای سایز زنانه", "Women’s size guide")}
          </button>
          <button
            type="button"
            className={cls}
            onClick={() => open({ type: "sizes", gender: "men" })}
          >
            {t("راهنمای سایز مردانه", "Men’s size guide")}
          </button>
          <button type="button" className={cls} onClick={() => open({ type: "wishlist" })}>
            {t("علاقه‌مندی‌ها", "Wishlist")}
          </button>
          <button type="button" className={cls} onClick={() => open({ type: "bag" })}>
            {t("سبد انتخاب", "Shopping bag")}
          </button>
        </div>
        <p className="border-t border-pearl/20 pt-5 text-sm text-pearl/80 md:col-span-3">
          {t(
            "این نسخه نمایشی است؛ محصولات نمونه‌اند و سفارشی ثبت نمی‌شود. تصویرها با هوش مصنوعی ساخته شده‌اند.",
            "This is a demonstration: products are samples and no orders are placed. Images were made with AI.",
          )}
        </p>
      </div>
    </footer>
  );
}
