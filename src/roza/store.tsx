import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import type { Filters, L, Lang } from "./catalog";

/* ---------- language: lives in the URL query so there is only ever one page ---------- */
export function useLang() {
  const lang: Lang = useRouterState({
    select: (s) => ((s.location.search as Record<string, unknown>)["lang"] === "en" ? "en" : "fa"),
  });
  return useMemo(() => {
    function t(l: L): string;
    function t(fa: string, en: string): string;
    function t(a: L | string, en?: string) {
      if (typeof a === "string") return lang === "fa" ? a : (en ?? a);
      return a[lang];
    }
    const num = (n: number | string) =>
      lang === "fa" ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d) : String(n);
    return {
      lang,
      rtl: lang === "fa",
      dir: lang === "fa" ? ("rtl" as const) : ("ltr" as const),
      t,
      num,
    };
  }, [lang]);
}

/* ---------- demonstration bag ---------- */
export type Line = { id: string; color: number; size: string; qty: number };
export type CartAction =
  | { type: "load"; lines: Line[] }
  | { type: "add"; items: Omit<Line, "qty">[] }
  | { type: "qty"; index: number; qty: number }
  | { type: "remove"; index: number };

export function cartReducer(state: Line[], a: CartAction): Line[] {
  switch (a.type) {
    case "load":
      return a.lines;
    case "add": {
      const next = state.map((x) => ({ ...x }));
      for (const it of a.items) {
        const hit = next.find((x) => x.id === it.id && x.color === it.color && x.size === it.size);
        if (hit) hit.qty += 1;
        else next.push({ ...it, qty: 1 });
      }
      return next;
    }
    case "qty":
      return a.qty < 1
        ? state.filter((_, i) => i !== a.index)
        : state.map((x, i) => (i === a.index ? { ...x, qty: a.qty } : x));
    case "remove":
      return state.filter((_, i) => i !== a.index);
  }
}

export type SavedFit = { model: string; id: string; color: number; size: string };

export type Overlay =
  | { type: "product"; id: string; color: number }
  | { type: "look"; id: string }
  | { type: "bag" | "wishlist" | "search" | "contact" | "menu" }
  | { type: "sizes"; gender: "women" | "men" }
  | null;

type Store = {
  cart: Line[];
  dispatch: (a: CartAction) => void;
  count: number;
  wishlist: string[];
  toggleWish: (id: string) => boolean;
  fits: SavedFit[];
  setFits: (f: SavedFit[]) => void;
  overlay: Overlay;
  open: (o: Overlay) => void;
  filters: Filters;
  setFilters: (f: Filters, scroll?: boolean) => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = "roza-demo-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [fits, setFits] = useState<SavedFit[]>([]);
  const [overlay, open] = useState<Overlay>(null);
  const [loaded, setLoaded] = useState(false);
  const filters = useRouterState({ select: (s) => s.location.search as Filters });
  const navigate = useNavigate({ from: "/" });

  useEffect(() => {
    startTransition(() => {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as {
          cart?: Line[];
          wishlist?: string[];
          fits?: SavedFit[];
        };
        if (Array.isArray(raw.cart)) dispatch({ type: "load", lines: raw.cart });
        if (Array.isArray(raw.wishlist)) setWishlist(raw.wishlist);
        if (Array.isArray(raw.fits)) setFits(raw.fits);
      } catch {
        /* storage unavailable: the page still works for this visit */
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, fits }));
    } catch {
      /* ignore */
    }
  }, [cart, wishlist, fits, loaded]);

  const value: Store = {
    cart,
    dispatch,
    count: cart.reduce((n, x) => n + x.qty, 0),
    wishlist,
    toggleWish: (id) => {
      const has = wishlist.includes(id);
      setWishlist(has ? wishlist.filter((x) => x !== id) : [...wishlist, id]);
      return !has;
    },
    fits,
    setFits,
    overlay,
    open,
    filters,
    setFilters: (f, scroll) => {
      const clean = (v: string | undefined) => v || undefined;
      void navigate({
        to: ".",
        search: (prev) => {
          const next = { ...prev };
          for (const k of ["gender", "cat", "color", "size", "sort"] as const) {
            delete next[k];
            const v = clean(f[k]);
            if (v) next[k] = v;
          }
          return next;
        },
        replace: true,
        resetScroll: false,
      });
      if (scroll) goTo("collection");
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider missing");
  return s;
}

/** Scroll to a section after any open overlay has released the scroll lock. */
export function goTo(id: string) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, 60);
}
