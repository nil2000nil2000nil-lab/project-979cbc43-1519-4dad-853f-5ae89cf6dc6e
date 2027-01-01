import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { CATEGORIES, PRODUCTS, product, type Gender } from "./catalog";
import { goTo, useLang, useStore } from "./store";
import { Btn, IconBtn, Pic, ProductCard, Reveal } from "./ui";

export function Rail({
  children,
  label,
  dark,
}: {
  children: ReactNode;
  label: string;
  dark?: boolean;
}) {
  const { t, rtl } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const by = (d: number) =>
    ref.current?.scrollBy({
      left: d * (rtl ? -1 : 1) * ref.current.clientWidth * 0.7,
      behavior: "smooth",
    });
  const Fwd = rtl ? ArrowLeft : ArrowRight;
  const Back = rtl ? ArrowRight : ArrowLeft;
  const cls = dark ? "text-pearl hover:bg-pearl/15" : "text-ember hover:bg-secondary";
  return (
    <div>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        tabIndex={0}
        className="no-scrollbar flex snap-x snap-proximity gap-4 overflow-x-auto pb-1 [&>*]:w-[62vw] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[17rem]"
      >
        {children}
      </div>
      <div className="mt-4 flex sm:justify-end">
        <IconBtn label={t("قبلی", "Previous")} className={cls} onClick={() => by(-1)}>
          <Back />
        </IconBtn>
        <IconBtn label={t("بعدی", "Next")} className={cls} onClick={() => by(1)}>
          <Fwd />
        </IconBtn>
      </div>
    </div>
  );
}

export function Intro() {
  const { t } = useLang();
  return (
    <section aria-labelledby="intro-h" className="section-y">
      <div className="shell grid items-center gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-16">
        <div>
          <Reveal kind="drop">
            <h2 id="intro-h" className="h-display max-w-[20ch] text-ember">
              {t("رزا؛ اصالت در انتخاب، ظرافت در استایل", "Authentic in choice, refined in style")}
            </h2>
          </Reveal>
          <Reveal
            i={2}
            className="mt-6 max-w-[58ch] text-base leading-loose text-muted-foreground md:text-lg"
          >
            {t(
              "رزا پوشاک زنانه و مردانه خودش را در تهران تولید می‌کند. هر تکه با فکر به تکه کناری‌اش طراحی می‌شود؛ برای همین اینجا به جای یک لباس، یک ست کامل پیدا می‌کنید.",
              "ROZA produces its own women’s and men’s clothing in Tehran. Each piece is designed with its neighbour in mind, so you leave with a complete look rather than a single garment.",
            )}
          </Reveal>
        </div>
        <div className="relative aspect-[4/5] w-full max-w-sm justify-self-end overflow-hidden rounded-md md:max-w-none">
          <Reveal kind="lapel" className="absolute inset-0">
            <Pic
              name="brand-intro"
              sizes="(min-width:768px) 33vw, 90vw"
              alt={t(
                "دست‌های خیاط هنگام سنجاق زدن یقه پالتوی قهوه‌ای",
                "A tailor’s hands pinning the lapel of a brown coat",
              )}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const catsOf = (g: Gender) => [
  ...new Set(PRODUCTS.filter((p) => p.gender === g).map((p) => p.cat)),
];

export function Women() {
  const { t } = useLang();
  const { setFilters } = useStore();
  return (
    <section id="women" aria-labelledby="women-h" className="bg-secondary">
      <div className="shell section-y grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-md lg:aspect-auto lg:min-h-[44rem]">
          <Reveal kind="lapel" className="absolute inset-0">
            <Pic
              name="women-lead"
              sizes="(min-width:1024px) 40vw, 95vw"
              alt={t(
                "زنی با بلیزر عاجی، شلوار زغالی و شال خاکی",
                "Woman in an ivory blazer, charcoal trousers and taupe shawl",
              )}
              style={{ objectPosition: "50% 15%" }}
            />
          </Reveal>
        </div>
        <div className="flex flex-col gap-9">
          <div>
            <h2 id="women-h" className="h-section text-ember">
              {t("مجموعه زنانه", "Women’s collection")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-cocoa">
              {t(
                "از مانتو و پالتو تا روسری و کیف؛ رنگ‌ها طوری انتخاب شده‌اند که با هم کار کنند.",
                "From manteaus and overcoats to headscarves and bags, in colours chosen to work together.",
              )}
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-3">
            {catsOf("women").map((c, i) => {
              const name = CATEGORIES[c];
              return (
                name && (
                  <li key={c}>
                    <Reveal kind="side" i={i % 3}>
                      <button
                        type="button"
                        onClick={() => setFilters({ gender: "women", cat: c }, true)}
                        className="min-h-11 w-full border-b border-taupe/60 py-2.5 text-start text-[0.95rem] text-ember transition-[padding,border-color] duration-300 hover:border-ember hover:ps-2"
                      >
                        {t(name)}
                      </button>
                    </Reveal>
                  </li>
                )
              );
            })}
          </ul>
          <div className="mt-auto grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {["w-blazer", "w-knit", "skirt"].map((id, i) => (
              <ProductCard
                key={id}
                p={product(id)}
                i={i}
                className={cn(i === 2 && "hidden sm:block")}
              />
            ))}
          </div>
          <div>
            <Btn onClick={() => setFilters({ gender: "women" }, true)}>
              {t("همه محصولات زنانه", "All women’s pieces")}
            </Btn>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Men() {
  const { t } = useLang();
  const { setFilters } = useStore();
  return (
    <section id="men" aria-labelledby="men-h" className="bg-ember text-pearl">
      <div className="shell section-y">
        <div className="grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16">
          <div className="order-2 md:order-1">
            <h2 id="men-h" className="h-section text-ivory">
              {t("مجموعه مردانه", "Men’s collection")}
            </h2>
            <p className="mt-3 max-w-[50ch] text-pearl/85">
              {t(
                "کت و شلوار، پالتو و بافت با خطوط آرام. بخش زیادی از تکه‌ها هم در محل کار می‌نشیند و هم بیرون از آن.",
                "Suits, overcoats and knitwear in quiet lines. Most pieces work in the office and outside it.",
              )}
            </p>
            <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-1">
              {catsOf("men").map((c) => {
                const name = CATEGORIES[c];
                return (
                  name && (
                    <li key={c}>
                      <button
                        type="button"
                        onClick={() => setFilters({ gender: "men", cat: c }, true)}
                        className="min-h-11 text-pearl hover:text-ivory"
                      >
                        <span className="link-line">{t(name)}</span>
                      </button>
                    </li>
                  )
                );
              })}
            </ul>
            <Btn tone="ghost" className="mt-7" onClick={() => setFilters({ gender: "men" }, true)}>
              {t("همه محصولات مردانه", "All men’s pieces")}
            </Btn>
          </div>
          <div className="relative order-1 aspect-[4/5] overflow-hidden rounded-md md:order-2">
            <Reveal kind="lapel" className="absolute inset-0">
              <Pic
                name="men-lead"
                sizes="(min-width:1024px) 28rem, 90vw"
                alt={t(
                  "مردی با بلیزر جناغی قهوه‌ای و شلوار سنگی در نمای نیم‌رخ",
                  "Man in a brown herringbone blazer and stone trousers, in profile",
                )}
              />
            </Reveal>
          </div>
        </div>
        <div className="mt-10">
          <Rail label={t("محصولات مردانه", "Men’s pieces")} dark>
            {["suit", "m-knit", "m-blazer", "shirt", "polo", "m-trousers"].map((id, i) => (
              <div key={id} className="text-foreground">
                <ProductCard p={product(id)} i={i} />
              </div>
            ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}

const TILES: { image: string; gender: Gender; cat: string; alt: { fa: string; en: string } }[] = [
  {
    image: "cat-w1",
    gender: "women",
    cat: "coat",
    alt: { fa: "یقه پالتوی شتری زنانه با شال عاجی", en: "Camel coat lapel with an ivory scarf" },
  },
  {
    image: "cat-m1",
    gender: "men",
    cat: "suit",
    alt: { fa: "یقه کت زغالی مردانه و پیراهن سفید", en: "Charcoal jacket lapel and white shirt" },
  },
  {
    image: "cat-w2",
    gender: "women",
    cat: "trousers",
    alt: {
      fa: "شلوار پیله‌دار زغالی با بافت عاجی",
      en: "Charcoal pleated trousers with an ivory knit",
    },
  },
  {
    image: "cat-m2",
    gender: "men",
    cat: "knit",
    alt: { fa: "بافت گیس‌باف عاجی مردانه", en: "Men’s ivory cable-knit sweater" },
  },
  {
    image: "cat-w3",
    gender: "women",
    cat: "skirt",
    alt: {
      fa: "دامن پلیسه قهوه‌ای و نیم‌بوت در حال حرکت",
      en: "Brown pleated skirt and ankle boots in motion",
    },
  },
  {
    image: "cat-m3",
    gender: "men",
    cat: "shoes",
    alt: { fa: "لوفر قهوه‌ای با شلوار سنگی", en: "Brown loafers with stone trousers" },
  },
  {
    image: "cat-w4",
    gender: "women",
    cat: "bag",
    alt: {
      fa: "کیف دستی قهوه‌ای تیره کنار پالتوی خاکی",
      en: "Dark brown handbag against a taupe coat",
    },
  },
  {
    image: "cat-m4",
    gender: "men",
    cat: "coat",
    alt: { fa: "دست مردی روی دکمه پالتوی قهوه‌ای", en: "A man’s hand fastening a brown coat" },
  },
];

export function Categories() {
  const { t } = useLang();
  const { setFilters } = useStore();
  return (
    <section aria-labelledby="cats-h" className="section-y">
      <div className="shell">
        <h2 id="cats-h" className="h-section mb-8 text-ember">
          {t("از نزدیک انتخاب کنید", "Choose up close")}
        </h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5 lg:pb-12">
          {TILES.map((x, i) => {
            const c = CATEGORIES[x.cat];
            return (
              <li key={x.image} className={cn(i % 2 === 1 && "lg:translate-y-12")}>
                <button
                  type="button"
                  onClick={() => setFilters({ gender: x.gender, cat: x.cat }, true)}
                  className="group block w-full text-start"
                >
                  <span className="relative block aspect-[3/4] overflow-hidden rounded-md bg-secondary">
                    <Reveal kind="lapel" i={i % 4} className="absolute inset-0">
                      <Pic
                        name={x.image}
                        alt={t(x.alt)}
                        className="transition-transform duration-700 ease-roza group-hover:scale-105"
                      />
                    </Reveal>
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="text-base font-medium">{c && t(c)}</span>
                    <span className="text-sm text-muted-foreground">
                      {x.gender === "women" ? t("زنانه", "Women") : t("مردانه", "Men")}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function NewIn() {
  const { t } = useLang();
  const { setFilters } = useStore();
  return (
    <section id="new" aria-labelledby="new-h" className="border-t border-border">
      <div className="shell section-y">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="new-h" className="h-section text-ember">
            {t("تازه‌های پاییز و زمستان", "New for autumn and winter")}
          </h2>
          <button
            type="button"
            className="min-h-11 text-ember"
            onClick={() => setFilters({ sort: "new" }, true)}
          >
            <span className="link-line">{t("همه تازه‌ها", "All new pieces")}</span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-7">
          {PRODUCTS.filter((p) => p.isNew)
            .slice(0, 6)
            .map((p, i) => (
              <ProductCard key={p.id} p={p} i={i % 3} />
            ))}
        </div>
      </div>
    </section>
  );
}

export function Campaign() {
  const { t } = useLang();
  return (
    <section
      aria-labelledby="camp-h"
      className="overflow-hidden bg-ivory pb-[clamp(3.5rem,7vw,6.5rem)]"
    >
      <div className="relative aspect-[4/3.6] overflow-hidden sm:aspect-[16/8.2]">
        <Reveal kind="lapel" className="absolute inset-0">
          <Pic
            name="campaign-wide"
            sizes="100vw"
            className="drift"
            style={{ objectPosition: "38% 50%" }}
            alt={t(
              "زنی با پالتوی بلند قهوه‌ای در میان ستون‌های سنگی، نور پاییز",
              "Woman in a long brown coat walking between stone columns in autumn light",
            )}
          />
        </Reveal>
      </div>
      <div className="shell grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-8">
        <div className="relative z-10 -mt-14 aspect-[4/5] overflow-hidden rounded-md md:col-span-4 md:-mt-40">
          <Reveal kind="lapel" className="absolute inset-0">
            <Pic
              name="campaign-b"
              sizes="(min-width:768px) 32vw, 48vw"
              alt={t(
                "زنی با شال ریشه‌دار خاکی و دامن پلیسه روی پله‌های سنگی",
                "Woman in a fringed taupe shawl and pleated skirt on stone steps",
              )}
            />
          </Reveal>
        </div>
        <div className="relative z-10 order-2 mt-4 aspect-[4/5] overflow-hidden rounded-md md:order-3 md:col-span-3 md:mt-16">
          <Reveal kind="lapel" i={2} className="absolute inset-0">
            <Pic
              name="campaign-a"
              sizes="(min-width:768px) 25vw, 48vw"
              alt={t(
                "مردی با پالتوی شتری یقه‌بالا و بافت عاجی در باد",
                "Man in a camel coat with raised collar over an ivory knit, in the wind",
              )}
            />
          </Reveal>
        </div>
        <div className="order-3 col-span-2 pt-4 md:order-2 md:col-span-5 md:pt-14">
          <Reveal kind="drop">
            <h2 id="camp-h" className="h-section text-ember">
              {t("نور کوتاه‌تر، لایه‌های بیشتر", "Shorter light, more layers")}
            </h2>
          </Reveal>
          <Reveal i={2} className="mt-4 max-w-[44ch] leading-loose text-muted-foreground">
            {t(
              "فصل سرد جای بازی با لایه‌هاست: یک بافت روشن نزدیک صورت، یک رنگ تیره در میانه و پالتویی که همه را جمع می‌کند.",
              "The cold season is for layering: a light knit close to the face, a dark tone in the middle, and a coat that gathers it all.",
            )}
          </Reveal>
          <Btn tone="line" className="mt-7" onClick={() => goTo("looks")}>
            {t("این لایه‌ها را بسازید", "Build these layers")}
          </Btn>
        </div>
      </div>
    </section>
  );
}
