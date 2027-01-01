import { useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { goTo, useLang, useStore } from "./store";
import { IconBtn, Panel } from "./ui";

export const NAV = [
  { id: "home", fa: "خانه", en: "Home" },
  { id: "women", fa: "زنانه", en: "Women" },
  { id: "men", fa: "مردانه", en: "Men" },
  { id: "new", fa: "تازه‌ها", en: "New in" },
  { id: "looks", fa: "ست کامل", en: "Complete the look" },
  { id: "fitting", fa: "پرو آنلاین", en: "Virtual try-on" },
  { id: "offers", fa: "پیشنهاد ویژه", en: "Special offers" },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cn("inline-flex items-baseline gap-2.5 leading-none", className)}>
      <span className="font-mark text-[1.9em] font-semibold tracking-[0.2em]">ROZA</span>
      <span lang="fa" className="font-[Vazirmatn_Variable] text-[1.2em] font-light">
        رزا
      </span>
    </span>
  );
}

function LangSwitch({ className }: { className?: string }) {
  const { lang } = useLang();
  const navigate = useNavigate({ from: "/" });
  return (
    <button
      type="button"
      lang={lang === "fa" ? "en" : "fa"}
      aria-label={lang === "fa" ? "Switch to English" : "تغییر زبان به فارسی"}
      onClick={() =>
        void navigate({
          to: ".",
          search: (prev) => {
            const { lang: _old, ...rest } = prev;
            return lang === "fa" ? { ...rest, lang: "en" } : rest;
          },
          replace: true,
          resetScroll: false,
        })
      }
      className={cn("min-h-11 min-w-11 rounded-full px-2 text-sm font-medium", className)}
    >
      {lang === "fa" ? "EN" : "فا"}
    </button>
  );
}

function Count({ n }: { n: number }) {
  const { num } = useLang();
  if (!n) return null;
  return (
    <span
      key={n}
      className="anim-pop absolute end-0.5 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-ember px-1 text-[0.68rem] leading-none text-ivory"
    >
      {num(n)}
    </span>
  );
}

export function Header() {
  const { t, num } = useLang();
  const { count, wishlist, open, overlay } = useStore();
  const [stuck, setStuck] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setStuck(scrollY > 60);
      const line = innerHeight * 0.35;
      let now = "";
      for (const n of NAV) {
        const r = document.getElementById(n.id)?.getBoundingClientRect();
        if (r && r.top <= line && r.bottom > line) now = n.id;
      }
      setActive(now);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const link = (n: (typeof NAV)[number], cls: string) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      aria-current={active === n.id ? "true" : undefined}
      onClick={(e) => {
        e.preventDefault();
        open(null);
        goTo(n.id);
      }}
      className={cls}
    >
      {t(n)}
    </a>
  );

  return (
    <>
      <div className="anim-fade bg-ember text-center text-xs text-pearl sm:text-sm">
        <button type="button" onClick={() => goTo("looks")} className="min-h-10 px-4">
          {t("پاییز و زمستان رزا؛ ", "ROZA autumn and winter: ")}
          <span className="underline decoration-pearl/50 underline-offset-4">
            {t("ست‌های کامل را ببینید", "see the complete looks")}
          </span>
        </button>
      </div>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
          stuck
            ? "border-border bg-ivory/95 shadow-[0_8px_24px_-20px_var(--ember)] backdrop-blur-md"
            : "border-transparent bg-ivory",
        )}
      >
        <div className="shell grid h-(--header-h) grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              goTo("home");
            }}
            aria-label={t("رزا، ابتدای صفحه", "ROZA, top of page")}
            className="anim-line text-ember"
          >
            <Wordmark
              className={cn(
                "text-[0.85rem] max-[399px]:[&>[lang=fa]]:hidden transition-transform duration-300 sm:text-base",
                stuck && "scale-95",
              )}
            />
          </a>
          <nav aria-label={t("اصلی", "Main")} className="hidden justify-center gap-1 xl:flex">
            {NAV.map((n) =>
              link(
                n,
                "relative px-3 py-3 text-sm whitespace-nowrap transition-colors duration-200 after:absolute after:inset-x-3 after:bottom-2 after:h-px after:origin-[right] ltr:after:origin-[left] after:scale-x-0 after:bg-ember after:transition-transform after:duration-300 hover:text-ember hover:after:scale-x-100 aria-[current=true]:text-ember aria-[current=true]:after:scale-x-100",
              ),
            )}
          </nav>
          <div className="col-start-3 -me-2 flex items-center text-ember">
            <LangSwitch className="hover:bg-secondary" />
            <IconBtn
              label={t("جست‌وجو", "Search")}
              className="hover:bg-secondary"
              onClick={() => open({ type: "search" })}
            >
              <Search />
            </IconBtn>
            <IconBtn
              label={`${t("علاقه‌مندی‌ها", "Wishlist")}: ${num(wishlist.length)}`}
              className="hidden hover:bg-secondary min-[360px]:inline-flex"
              onClick={() => open({ type: "wishlist" })}
            >
              <Heart />
              <Count n={wishlist.length} />
            </IconBtn>
            <IconBtn
              label={`${t("سبد انتخاب", "Shopping bag")}: ${num(count)}`}
              className="hover:bg-secondary"
              onClick={() => open({ type: "bag" })}
            >
              <ShoppingBag />
              <Count n={count} />
            </IconBtn>
            <IconBtn
              label={t("فهرست", "Menu")}
              className="hover:bg-secondary xl:hidden"
              onClick={() => open({ type: "menu" })}
            >
              <Menu />
            </IconBtn>
          </div>
        </div>
      </header>
      <Panel
        open={overlay?.type === "menu"}
        onClose={() => open(null)}
        title={t("فهرست", "Menu")}
        shape="drawer"
      >
        <nav aria-label={t("فهرست موبایل", "Mobile")} className="grid p-5">
          {NAV.map((n) =>
            link(
              n,
              "border-b border-border py-4 text-xl font-light aria-[current=true]:text-ember aria-[current=true]:font-medium",
            ),
          )}
          <button
            type="button"
            className="py-4 text-start text-muted-foreground"
            onClick={() => open({ type: "wishlist" })}
          >
            {t("علاقه‌مندی‌ها", "Wishlist")} ({num(wishlist.length)})
          </button>
          <button
            type="button"
            className="py-2 text-start text-muted-foreground"
            onClick={() => open({ type: "sizes", gender: "women" })}
          >
            {t("راهنمای سایز", "Size guide")}
          </button>
        </nav>
      </Panel>
    </>
  );
}
