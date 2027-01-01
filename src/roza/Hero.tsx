import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

import { goTo, useLang, useStore } from "./store";
import { Btn, IconBtn, Pic } from "./ui";

const SLIDES = [
  {
    image: "hero-women",
    pos: "50% 20%",
    title: { fa: "زمستان، با خطوط بلند", en: "Winter in long lines" },
    text: {
      fa: "پالتو، مانتو و بارانی‌هایی که روی هم می‌نشینند و از هم جدا دیده می‌شوند.",
      en: "Overcoats, manteaus and trenches made to be layered and still read one by one.",
    },
    cta: { fa: "مجموعه زنانه", en: "Women’s collection" },
    to: "women",
    alt: {
      fa: "زنی با پالتو بلند شتری و روسری خاکی در حال قدم زدن کنار دیوار تیره",
      en: "Woman in a long camel coat and taupe headscarf walking past a dark wall",
    },
  },
  {
    image: "hero-men",
    pos: "50% 30%",
    title: { fa: "رسمی، بی‌آنکه سخت بگیرد", en: "Tailored, never stiff" },
    text: {
      fa: "کت و شلوار زغالی با بافت عاجی؛ خیاطی کلاسیک برای روزهای معمولی.",
      en: "A charcoal suit over ivory knit. Classic tailoring for ordinary days.",
    },
    cta: { fa: "مجموعه مردانه", en: "Men’s collection" },
    to: "men",
    alt: {
      fa: "مردی با کت و شلوار زغالی و بافت عاجی نشسته روی صندلی چوبی",
      en: "Man in a charcoal suit and ivory knit seated on a wooden chair",
    },
  },
  {
    image: "hero-look",
    pos: "50% 25%",
    title: { fa: "یک انتخاب، یک ست کامل", en: "One choice, a complete look" },
    text: {
      fa: "از پالتو تا کیف، تکه‌ها از پیش با هم هماهنگ شده‌اند. شما فقط ویرایش کنید.",
      en: "From coat to bag, the pieces already belong together. You only edit.",
    },
    cta: { fa: "دیدن ست‌ها", en: "See the looks" },
    to: "looks",
    alt: {
      fa: "زن و مردی در ست‌های هماهنگ قهوه‌ای و شتری",
      en: "A woman and a man in coordinated brown and camel outfits",
    },
  },
];

export function Hero() {
  const { t, rtl, num } = useLang();
  const { overlay } = useStore();
  const [at, setAt] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const startX = useRef<number | null>(null);
  const root = useRef<HTMLElement>(null);

  // Slides two and three load only after the first has had the connection to itself.
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(id);
  }, []);

  const go = (n: number) => {
    const next = (n + SLIDES.length) % SLIDES.length;
    if (next === at) return;
    setReady(true);
    setPrev(at);
    setAt(next);
  };

  useEffect(() => {
    if (!playing || held || overlay) return;
    const id = setInterval(() => {
      const seen = (root.current?.getBoundingClientRect().bottom ?? 0) > 120;
      if (seen && !document.hidden) {
        setPrev(at);
        setAt((at + 1) % SLIDES.length);
      }
    }, 6000);
    return () => clearInterval(id);
  }, [playing, held, overlay, at]);

  const s = SLIDES[at] ?? SLIDES[0]!;
  const Fwd = rtl ? ArrowLeft : ArrowRight;
  const Back = rtl ? ArrowRight : ArrowLeft;

  return (
    <section
      id="home"
      ref={root}
      tabIndex={0}
      aria-roledescription={t("اسلایدر", "carousel")}
      aria-label={t("تصویرهای اصلی فصل", "Season highlights")}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(at + ((e.key === "ArrowLeft") === rtl ? 1 : -1));
      }}
      className="bg-ember text-pearl lg:grid lg:h-[min(46rem,calc(100svh-7rem))] lg:min-h-[34rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div
        className="relative aspect-[4/4.3] touch-pan-y overflow-hidden select-none sm:aspect-[16/12] lg:order-2 lg:aspect-auto"
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const d = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(d) > 45) go(at + (d > 0 === rtl ? 1 : -1));
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        {SLIDES.map((x, i) =>
          i === at || i === prev || ready || i === 0 ? (
            <div
              key={x.image}
              aria-hidden={i !== at}
              className={cn(
                "absolute inset-0",
                i === at ? "z-20" : i === prev ? "z-10" : "z-0",
                i === at && prev !== null && "anim-lapel",
              )}
            >
              <Pic
                name={x.image}
                alt={i === at ? t(x.alt) : ""}
                sizes="(min-width:1024px) 58vw, 100vw"
                eager={i === 0}
                style={{ objectPosition: x.pos }}
                className={cn(i === at && "anim-zoom")}
              />
            </div>
          ) : null,
        )}
      </div>

      <div className="flex flex-col justify-between gap-4 px-[clamp(1rem,4vw,3.5rem)] pt-3 pb-9 lg:order-1 lg:gap-8 lg:ps-[max(clamp(1rem,4vw,3.5rem),calc((100vw-90rem)/2+3.5rem))] lg:pe-10 lg:pt-14 lg:pb-9">
        <div
          key={at}
          aria-live={playing ? "off" : "polite"}
          className="grid min-h-[14.5rem] content-start gap-5 sm:min-h-0 lg:my-auto"
        >
          <h1 className="h-display anim-line text-ivory">{t(s.title)}</h1>
          <p
            className="anim-line max-w-[38ch] text-base text-pearl/85 sm:text-lg"
            style={{ "--i": 2 } as CSSProperties}
          >
            {t(s.text)}
          </p>
          <div className="anim-line" style={{ "--i": 4 } as CSSProperties}>
            <Btn tone="pearl" onClick={() => goTo(s.to)}>
              {t(s.cta)}
              <Fwd className="size-4" />
            </Btn>
          </div>
        </div>
        <div className="order-first flex items-center justify-between gap-3 lg:order-none">
          <div className="flex items-center">
            {SLIDES.map((x, i) => (
              <button
                key={x.image}
                type="button"
                aria-label={`${t("اسلاید", "Slide")} ${num(i + 1)}: ${t(x.title)}`}
                aria-current={i === at}
                onClick={() => go(i)}
                className="group/dot flex h-11 w-12 items-center pe-2"
              >
                <span
                  className={cn(
                    "h-0.5 w-full origin-[right] bg-pearl transition-[opacity,transform] duration-300 ltr:origin-[left]",
                    i === at ? "opacity-100" : "scale-x-60 opacity-45 group-hover/dot:opacity-80",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="-me-2 flex">
            <IconBtn
              label={
                playing ? t("توقف پخش خودکار", "Stop autoplay") : t("پخش خودکار", "Start autoplay")
              }
              aria-pressed={playing}
              className="hover:bg-pearl/15"
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </IconBtn>
            <IconBtn
              label={t("اسلاید قبلی", "Previous slide")}
              className="hover:bg-pearl/15"
              onClick={() => go(at - 1)}
            >
              <Back />
            </IconBtn>
            <IconBtn
              label={t("اسلاید بعدی", "Next slide")}
              className="hover:bg-pearl/15"
              onClick={() => go(at + 1)}
            >
              <Fwd />
            </IconBtn>
          </div>
        </div>
      </div>
    </section>
  );
}
