import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Heart, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { CATEGORIES, COLORS, productImage, SIZE_ONE, tryImage, type Product } from "./catalog";
import { useLang, useStore } from "./store";

/* ---------- images ---------- */
const files = import.meta.glob<string>("../assets/roza/*.asset.json", {
  eager: true,
  import: "url",
});
const urls = new Map(
  Object.entries(files).map(([k, v]) => [
    k.replace(/^.*\//, "").replace(".webp.asset.json", ""),
    v,
  ]),
);
export const img = (name: string) => urls.get(name) ?? "";

/** Fills its (sized) parent, so no layout shift. Large images carry an 800px variant. */
export function Pic({
  name,
  alt,
  sizes = "50vw",
  eager,
  className,
  style,
}: {
  name: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const small = urls.get(`${name}-s`);
  return (
    <img
      src={img(name)}
      {...(small ? { srcSet: `${small} 800w, ${img(name)} 1500w`, sizes } : {})}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      draggable={false}
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
      style={style}
    />
  );
}

/* ---------- entrance motion ---------- */
type RevealKind = "rise" | "side" | "lapel" | "drop" | "settle";
export function Reveal({
  kind = "rise",
  i = 0,
  className,
  children,
}: {
  kind?: RevealKind;
  i?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
    el.dataset["armed"] = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        el.dataset["armed"] = "in";
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // The parent is observed: a fully clipped element never counts as intersecting.
    // A clipped image is invisible to native lazy loading, so start it ahead of the reveal.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        for (const pic of el.querySelectorAll("img")) pic.loading = "eager";
        near.disconnect();
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(el.parentElement ?? el);
    io.observe(kind === "lapel" || kind === "drop" ? (el.parentElement ?? el) : el);
    return () => {
      io.disconnect();
      near.disconnect();
    };
  }, [kind]);
  return (
    <div ref={ref} data-rv={kind} style={{ "--i": i } as CSSProperties} className={className}>
      {children}
    </div>
  );
}

/* ---------- buttons ---------- */
const TONES = {
  solid: "bg-primary text-primary-foreground hover:bg-cocoa",
  line: "border border-ember/60 text-ember hover:bg-ember hover:text-ivory",
  pearl: "bg-pearl text-ember hover:bg-ivory",
  ghost: "border border-pearl/50 text-pearl hover:bg-pearl hover:text-ember",
};
export function Btn({
  tone = "solid",
  className,
  ...rest
}: React.ComponentProps<"button"> & { tone?: keyof typeof TONES }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-6 text-sm font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
        TONES[tone],
        className,
      )}
      {...rest}
    />
  );
}

export function IconBtn({
  label,
  className,
  ...rest
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-5 [&_svg]:stroke-[1.4]",
        className,
      )}
      {...rest}
    />
  );
}

/* ---------- choice controls ---------- */
export function Swatches({
  p,
  value,
  onChange,
  small,
}: {
  p: Product;
  value: number;
  onChange: (i: number) => void;
  small?: boolean;
}) {
  const { t } = useLang();
  return (
    <div role="group" aria-label={t("رنگ", "Colour")} className="flex items-center gap-0.5">
      {p.colors.map((c, i) => (
        <button
          key={c}
          type="button"
          aria-label={t(COLORS[c])}
          title={t(COLORS[c])}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
          className={cn("flex items-center justify-center", small ? "size-8" : "size-11")}
        >
          <span
            className={cn(
              "rounded-full border border-foreground/25 ring-offset-2 ring-offset-card transition-shadow duration-200",
              small ? "size-4" : "size-7",
              value === i && "ring-1 ring-ember",
            )}
            style={{ backgroundColor: COLORS[c].hex }}
          />
        </button>
      ))}
    </div>
  );
}

export function useSizeLabel() {
  const { t, num } = useLang();
  return (s: string) => (s === "one" ? t(SIZE_ONE) : num(s));
}

export function Sizes({
  p,
  value,
  onChange,
}: {
  p: Product;
  value: string | null;
  onChange: (s: string) => void;
}) {
  const { t } = useLang();
  const label = useSizeLabel();
  return (
    <div role="group" aria-label={t("سایز", "Size")} className="flex flex-wrap gap-2">
      {p.sizes.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => onChange(s)}
          className={cn(
            "min-h-11 min-w-11 rounded-sm border px-3 text-sm transition-colors duration-200",
            value === s ? "border-ember bg-ember text-ivory" : "border-border hover:border-ember",
          )}
        >
          {label(s)}
        </button>
      ))}
    </div>
  );
}

export function WishBtn({ p, className }: { p: Product; className?: string }) {
  const { t } = useLang();
  const { wishlist, toggleWish } = useStore();
  const on = wishlist.includes(p.id);
  return (
    <IconBtn
      label={
        on
          ? t("حذف از علاقه‌مندی‌ها", "Remove from wishlist")
          : t("افزودن به علاقه‌مندی‌ها", "Add to wishlist")
      }
      aria-pressed={on}
      className={cn("text-ember", className)}
      onClick={() => {
        const added = toggleWish(p.id);
        toast(
          added
            ? t("به علاقه‌مندی‌ها اضافه شد", "Added to wishlist")
            : t("از علاقه‌مندی‌ها حذف شد", "Removed from wishlist"),
        );
      }}
    >
      <Heart key={String(on)} className={cn(on && "anim-pop fill-ember")} />
    </IconBtn>
  );
}

/* ---------- product card ---------- */
export function ProductCard({
  p,
  i = 0,
  sizes,
  className,
}: {
  p: Product;
  i?: number;
  sizes?: string;
  className?: string;
}) {
  const { t } = useLang();
  const { open } = useStore();
  const [color, setColor] = useState(0);
  const cat = CATEGORIES[p.cat];
  const model = p.gender === "women" ? "wb" : "ma";
  return (
    <Reveal i={i} kind="rise" className={cn("h-full", className)}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-border bg-card transition-[box-shadow,border-color] duration-300 hover:border-taupe hover:shadow-[0_14px_30px_-18px_var(--ember)]">
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          {p.colors.map((_, c) =>
            c === color || c === 0 ? (
              <Pic
                key={c}
                name={productImage(p.id, c)}
                alt={`${t(p.name)}، ${t(COLORS[p.colors[c] ?? "ember"])}`}
                {...(sizes ? { sizes } : {})}
                className={cn(
                  "transition-[transform,opacity] duration-500 ease-roza group-hover:scale-[1.045]",
                  c !== color && "opacity-0",
                )}
              />
            ) : null,
          )}
          {p.tryOn && (
            <Pic
              name={tryImage(model, p.id, color)}
              alt=""
              className="hidden opacity-0 transition-opacity duration-450 [@media(hover:hover)]:block group-hover:opacity-100"
            />
          )}
          <span className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-ember/90 py-3 text-center text-sm text-ivory transition-transform duration-300 ease-roza [@media(hover:hover)]:block group-hover:translate-y-0 group-focus-within:translate-y-0">
            {t("مشاهده سریع", "Quick view")}
          </span>
        </div>
        <WishBtn p={p} className="absolute end-1 top-1 z-20 bg-ivory/75 hover:bg-ivory" />
        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          <h3 className="text-sm leading-relaxed font-medium sm:text-[0.95rem]">
            <button
              type="button"
              onClick={() => open({ type: "product", id: p.id, color })}
              className="text-start after:absolute after:inset-0 after:z-10 after:content-['']"
            >
              {t(p.name)}
            </button>
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-muted-foreground">{cat && t(cat)}</p>
            <div className="relative z-20 -me-2">
              <Swatches p={p} value={color} onChange={setColor} small />
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- overlay shell: one accessible base for drawers, modals and the search sheet ---------- */
const SHAPES = {
  drawer:
    "inset-y-0 end-0 w-full max-w-md ltr:data-[state=open]:slide-in-from-right rtl:data-[state=open]:slide-in-from-left ltr:data-[state=closed]:slide-out-to-right rtl:data-[state=closed]:slide-out-to-left",
  modal:
    "inset-x-0 bottom-0 mx-auto max-h-[94svh] w-full max-w-5xl rounded-t-lg data-[state=open]:slide-in-from-bottom-10 data-[state=closed]:slide-out-to-bottom-10 data-[state=open]:fade-in data-[state=closed]:fade-out md:bottom-auto md:top-[4svh] md:max-h-[92svh] md:w-[calc(100%-3rem)] md:rounded-lg",
  top: "inset-x-0 top-0 max-h-svh data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
  corner:
    "inset-x-3 bottom-3 max-h-[calc(100svh-1.5rem)] rounded-lg data-[state=open]:slide-in-from-bottom-6 data-[state=closed]:slide-out-to-bottom-6 data-[state=open]:fade-in data-[state=closed]:fade-out sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-[25rem]",
};
export function Panel({
  open,
  onClose,
  title,
  shape,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  shape: keyof typeof SHAPES;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const { t, dir } = useLang();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ember-deep/55 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in" />
        <DialogPrimitive.Content
          dir={dir}
          aria-describedby={undefined}
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden bg-card text-card-foreground shadow-2xl outline-hidden duration-350 ease-roza data-[state=closed]:animate-out data-[state=open]:animate-in",
            SHAPES[shape],
            className,
          )}
        >
          <div className="flex min-h-15 shrink-0 items-center justify-between gap-3 border-b border-border ps-5 pe-2">
            <DialogPrimitive.Title className="min-w-0 truncate text-base font-medium">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <IconBtn label={t("بستن", "Close")} className="hover:bg-secondary">
                <X />
              </IconBtn>
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          {footer && <div className="shrink-0 border-t border-border p-4">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} role="alert" className="anim-fade text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
export const inputCls =
  "min-h-12 w-full rounded-sm border border-input bg-background px-3.5 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive";

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
