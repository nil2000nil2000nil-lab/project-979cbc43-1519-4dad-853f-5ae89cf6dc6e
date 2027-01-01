import { MessageCircle, Minus, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import {
  CATEGORIES,
  COLORS,
  LOOKS,
  MODELS,
  product,
  productImage,
  searchProducts,
  tryImage,
} from "./catalog";
import { goTo, useLang, useStore } from "./store";
import {
  Btn,
  Field,
  IconBtn,
  Panel,
  Pic,
  Sizes,
  Swatches,
  WishBtn,
  inputCls,
  isEmail,
  useSizeLabel,
} from "./ui";

/* ---------- product ---------- */
function ProductDetail({ id, color: initial }: { id: string; color: number }) {
  const { t, num } = useLang();
  const { dispatch, open } = useStore();
  const p = product(id);
  const [color, setColor] = useState(initial);
  const [size, setSize] = useState<string | null>(
    p.sizes.length === 1 ? (p.sizes[0] ?? null) : null,
  );
  const [shot, setShot] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [asked, setAsked] = useState(false);
  const still = productImage(id, color);
  const shots: { name: string; close?: boolean; label: string }[] = [
    { name: still, label: t("نمای کامل", "Full view") },
    { name: still, close: true, label: t("نمای نزدیک", "Close view") },
    ...(p.tryOn
      ? MODELS.filter((m) => m.gender === p.gender).map((m) => ({
          name: tryImage(m.id, id, color),
          label: `${t("روی", "On")} ${t(m.name)}`,
        }))
      : []),
  ];
  const s = shots[shot] ?? shots[0]!;
  const look = LOOKS.find((l) => l.items.includes(id));
  const cat = CATEGORIES[p.cat];

  return (
    <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="bg-secondary">
        <button
          type="button"
          aria-label={zoom ? t("کوچک کردن تصویر", "Zoom out") : t("بزرگ‌نمایی تصویر", "Zoom in")}
          className={cn(
            "relative block aspect-[4/4.4] w-full overflow-hidden md:aspect-[3/4]",
            zoom ? "cursor-zoom-out" : "cursor-zoom-in",
          )}
          onClick={(e) => {
            if (zoom) return setZoom(null);
            const r = e.currentTarget.getBoundingClientRect();
            setZoom(
              e.detail
                ? {
                    x: ((e.clientX - r.left) / r.width) * 100,
                    y: ((e.clientY - r.top) / r.height) * 100,
                  }
                : { x: 50, y: 35 },
            );
          }}
          onMouseMove={(e) => {
            if (!zoom) return;
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({
              x: ((e.clientX - r.left) / r.width) * 100,
              y: ((e.clientY - r.top) / r.height) * 100,
            });
          }}
          onMouseLeave={() => setZoom(null)}
        >
          <span key={`${s.name}${shot}`} className="anim-fade absolute inset-0">
            <Pic
              name={s.name}
              eager
              alt={`${t(p.name)}، ${s.label}`}
              className="transition-transform duration-300"
              style={{
                transform: zoom ? "scale(2.2)" : s.close ? "scale(1.9)" : "none",
                transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 32%",
              }}
            />
          </span>
        </button>
        <div className="flex gap-2 p-3">
          {shots.map((x, i) => (
            <button
              key={x.label}
              type="button"
              aria-label={x.label}
              aria-pressed={i === shot}
              onClick={() => {
                setShot(i);
                setZoom(null);
              }}
              className={cn(
                "relative aspect-[3/4] w-14 overflow-hidden rounded-sm transition-opacity",
                i === shot
                  ? "outline-2 outline-offset-1 outline-ember"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              <Pic
                name={x.name}
                alt=""
                style={x.close ? { transform: "scale(1.9)", transformOrigin: "50% 32%" } : {}}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">
              {p.gender === "women" ? t("زنانه", "Women") : t("مردانه", "Men")}، {cat && t(cat)}
            </p>
            <h3 className="mt-1 text-2xl leading-snug font-light text-ember">{t(p.name)}</h3>
          </div>
          <WishBtn p={p} className="-me-2 hover:bg-secondary" />
        </div>
        <p className="leading-loose text-muted-foreground">{t(p.note)}</p>
        <div>
          <p className="text-sm">
            {t("رنگ", "Colour")}: {t(COLORS[p.colors[color] ?? p.colors[0]])}
          </p>
          <div className="-ms-2">
            <Swatches p={p} value={color} onChange={setColor} />
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>{t("سایز", "Size")}</span>
            <button
              type="button"
              className="min-h-11 text-ember"
              onClick={() => open({ type: "sizes", gender: p.gender })}
            >
              <span className="link-line">{t("راهنمای سایز", "Size guide")}</span>
            </button>
          </div>
          <Sizes p={p} value={size} onChange={setSize} />
          {asked && !size && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {t("برای افزودن، سایز را انتخاب کنید.", "Choose a size to add this piece.")}
            </p>
          )}
        </div>
        <Btn
          onClick={() => {
            if (!size) return setAsked(true);
            dispatch({ type: "add", items: [{ id, color, size }] });
            open({ type: "bag" });
          }}
        >
          {t("افزودن به سبد", "Add to bag")}
        </Btn>
        {look && (
          <button
            type="button"
            onClick={() => open({ type: "look", id: look.id })}
            className="group mt-auto grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 rounded-md border border-border p-3 text-start transition-colors hover:border-ember"
          >
            <span className="relative aspect-[4/5] overflow-hidden rounded-sm">
              <Pic name={look.image} sizes="5rem" alt="" />
            </span>
            <span>
              <span className="block text-sm text-muted-foreground">
                {t("این تکه در یک ست کامل", "This piece in a complete look")}
              </span>
              <span className="block font-medium text-ember">{t(look.name)}</span>
              <span className="text-sm text-muted-foreground">
                {num(look.items.length)} {t("تکه", "pieces")}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- bag ---------- */
function Bag() {
  const { t, num } = useLang();
  const label = useSizeLabel();
  const { cart, dispatch, open } = useStore();
  if (!cart.length)
    return (
      <div className="grid justify-items-start gap-4 p-6">
        <p className="text-lg">{t("سبد شما خالی است.", "Your bag is empty.")}</p>
        <p className="text-muted-foreground">
          {t(
            "از یک ست کامل شروع کنید و تکه‌ها را ویرایش کنید.",
            "Start with a complete look and edit its pieces.",
          )}
        </p>
        <Btn
          onClick={() => {
            open(null);
            goTo("looks");
          }}
        >
          {t("دیدن ست‌ها", "See the looks")}
        </Btn>
      </div>
    );
  return (
    <ul className="divide-y divide-border px-5">
      {cart.map((x, i) => {
        const p = product(x.id);
        return (
          <li
            key={`${x.id}-${x.color}-${x.size}`}
            className="anim-line grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-5"
          >
            <button
              type="button"
              aria-label={t(p.name)}
              onClick={() => open({ type: "product", id: x.id, color: x.color })}
              className="relative aspect-[3/4] overflow-hidden rounded-sm"
            >
              <Pic name={productImage(x.id, x.color)} alt="" />
            </button>
            <div className="flex min-w-0 flex-col">
              <h3 className="text-[0.95rem] font-medium">{t(p.name)}</h3>
              <p className="text-sm text-muted-foreground">
                {t(COLORS[p.colors[x.color] ?? p.colors[0]])}،{" "}
                {x.size === "one" ? "" : `${t("سایز", "size")} `}
                {label(x.size)}
              </p>
              <div className="mt-auto flex items-center justify-between">
                <div
                  role="group"
                  aria-label={t("تعداد", "Quantity")}
                  className="flex items-center rounded-sm border border-border"
                >
                  <IconBtn
                    label={t("کم کردن", "Decrease")}
                    disabled={x.qty === 1}
                    className="disabled:opacity-35 [&_svg]:size-4"
                    onClick={() => dispatch({ type: "qty", index: i, qty: x.qty - 1 })}
                  >
                    <Minus />
                  </IconBtn>
                  <span aria-live="polite" className="min-w-6 text-center text-sm">
                    {num(x.qty)}
                  </span>
                  <IconBtn
                    label={t("زیاد کردن", "Increase")}
                    className="[&_svg]:size-4"
                    onClick={() => dispatch({ type: "qty", index: i, qty: x.qty + 1 })}
                  >
                    <Plus />
                  </IconBtn>
                </div>
                <IconBtn
                  label={`${t("حذف", "Remove")}: ${t(p.name)}`}
                  className="hover:bg-secondary [&_svg]:size-4.5"
                  onClick={() => dispatch({ type: "remove", index: i })}
                >
                  <Trash2 />
                </IconBtn>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Wishlist() {
  const { t } = useLang();
  const { wishlist, open } = useStore();
  if (!wishlist.length)
    return (
      <p className="p-6 text-muted-foreground">
        {t(
          "هنوز چیزی نشان نکرده‌اید. روی نشان قلب هر محصول بزنید.",
          "Nothing saved yet. Tap the heart on any piece.",
        )}
      </p>
    );
  return (
    <ul className="grid grid-cols-2 gap-4 p-5">
      {wishlist.map((id) => {
        const p = product(id);
        return (
          <li key={id} className="relative">
            <button
              type="button"
              className="block w-full text-start"
              onClick={() => open({ type: "product", id, color: 0 })}
            >
              <span className="relative block aspect-[3/4] overflow-hidden rounded-sm">
                <Pic name={productImage(id, 0)} alt="" />
              </span>
              <span className="mt-2 block text-sm font-medium">{t(p.name)}</span>
            </button>
            <WishBtn p={p} className="absolute end-1 top-1 bg-ivory/80" />
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- search ---------- */
function SearchSheet() {
  const { t, num } = useLang();
  const { open, setFilters } = useStore();
  const [q, setQ] = useState("");
  const res = searchProducts(q);
  const has = q.trim().length > 0;
  return (
    <div className="shell py-6">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3.5 top-3.5 size-5 stroke-[1.4] text-muted-foreground" />
        <input
          autoFocus
          type="text"
          role="searchbox"
          enterKeyHint="search"
          aria-label={t("جست‌وجوی محصول یا دسته", "Search products or categories")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("مثلاً پالتو شتری", "For example, camel coat")}
          className={cn(inputCls, "px-12")}
        />
        {has && (
          <IconBtn
            label={t("پاک کردن جست‌وجو", "Clear search")}
            className="absolute end-0.5 top-0.5"
            onClick={() => setQ("")}
          >
            <X />
          </IconBtn>
        )}
      </div>
      {!has ? (
        <div className="mt-5 flex flex-wrap gap-x-6">
          {["coat", "manteau", "suit", "knit", "bag", "shoes"].map((c) => {
            const name = CATEGORIES[c];
            return (
              name && (
                <button
                  key={c}
                  type="button"
                  className="min-h-11 text-ember"
                  onClick={() => {
                    open(null);
                    setFilters({ cat: c }, true);
                  }}
                >
                  <span className="link-line">{t(name)}</span>
                </button>
              )
            );
          })}
        </div>
      ) : res.length ? (
        <>
          <p role="status" className="my-4 text-sm text-muted-foreground">
            {num(res.length)} {t("نتیجه", res.length === 1 ? "result" : "results")}
          </p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {res.slice(0, 12).map((p, i) => (
              <li key={p.id} className="anim-line" style={{ "--i": i / 2 } as React.CSSProperties}>
                <button
                  type="button"
                  className="block w-full text-start"
                  onClick={() => open({ type: "product", id: p.id, color: 0 })}
                >
                  <span className="relative block aspect-[3/4] overflow-hidden rounded-sm bg-secondary">
                    <Pic name={productImage(p.id, 0)} alt="" />
                  </span>
                  <span className="mt-2 block text-sm">{t(p.name)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p role="status" className="py-10 text-center text-lg">
          {t(
            "چیزی پیدا نشد. نام دسته‌ای مثل «کیف» را امتحان کنید.",
            "Nothing found. Try a category such as “bag”.",
          )}
        </p>
      )}
    </div>
  );
}

/* ---------- size guide: editable samples, never official measurements ---------- */
const SAMPLE = {
  women: {
    cols: [
      { fa: "دور سینه", en: "Bust" },
      { fa: "دور کمر", en: "Waist" },
      { fa: "دور باسن", en: "Hips" },
    ],
    rows: [
      ["36", "84", "66", "92"],
      ["38", "88", "70", "96"],
      ["40", "92", "74", "100"],
      ["42", "96", "78", "104"],
      ["44", "100", "82", "108"],
    ],
  },
  men: {
    cols: [
      { fa: "دور سینه", en: "Chest" },
      { fa: "دور کمر", en: "Waist" },
      { fa: "سرشانه", en: "Shoulder" },
    ],
    rows: [
      ["48", "96", "82", "44"],
      ["50", "100", "86", "45"],
      ["52", "104", "90", "46"],
      ["54", "108", "94", "47"],
      ["56", "112", "98", "48"],
    ],
  },
};
function SizeGuide({ initial }: { initial: "women" | "men" }) {
  const { t, num } = useLang();
  const [g, setG] = useState(initial);
  const [data, setData] = useState(SAMPLE);
  const d = data[g];
  return (
    <div className="p-5 sm:p-8">
      <div
        role="group"
        aria-label={t("مجموعه", "Collection")}
        className="mb-5 inline-flex rounded-sm border border-ember/50"
      >
        {(["women", "men"] as const).map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={g === x}
            onClick={() => setG(x)}
            className={cn(
              "min-h-11 min-w-24 px-5 text-sm",
              g === x ? "bg-ember text-ivory" : "text-ember",
            )}
          >
            {x === "women" ? t("زنانه", "Women") : t("مردانه", "Men")}
          </button>
        ))}
      </div>
      <p className="mb-5 max-w-[62ch] rounded-sm bg-secondary px-4 py-3 text-sm text-ember">
        {t(
          "عددها نمونه‌اند، نه اندازه رسمی محصولات رزا. می‌توانید هر خانه را با اندازه خودتان عوض کنید.",
          "These numbers are samples, not official ROZA measurements. You can change any cell to your own.",
        )}
      </p>
      <table key={g} className="anim-fade w-full max-w-2xl table-fixed text-center text-sm">
        <caption className="sr-only">
          {t("جدول نمونه سایز به سانتی‌متر", "Sample size chart in centimetres")}
        </caption>
        <thead>
          <tr className="border-b border-ember/40">
            <th scope="col" className="py-3 font-medium">
              {t("سایز", "Size")}
            </th>
            {d.cols.map((c) => (
              <th key={c.en} scope="col" className="py-3 font-medium">
                {t(c)}{" "}
                <span className="block text-xs font-normal text-muted-foreground">
                  {t("سانتی‌متر", "cm")}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.rows.map((r, ri) => (
            <tr key={r[0]} className="border-b border-border">
              <th scope="row" className="py-2 font-medium">
                {num(r[0] ?? "")}
              </th>
              {r.slice(1).map((v, ci) => (
                <td key={ci} className="p-1">
                  <input
                    inputMode="numeric"
                    dir="ltr"
                    value={v}
                    aria-label={`${t(d.cols[ci] ?? d.cols[0]!)} ${num(r[0] ?? "")}`}
                    onChange={(e) => {
                      const nv = e.target.value
                        .replace(/[۰-۹]/g, (x) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(x)))
                        .replace(/\D/g, "")
                        .slice(0, 3);
                      setData({
                        ...data,
                        [g]: {
                          ...d,
                          rows: d.rows.map((row, i) =>
                            i === ri ? row.map((cell, j) => (j === ci + 1 ? nv : cell)) : row,
                          ),
                        },
                      });
                    }}
                    className="h-11 w-full rounded-sm border border-transparent bg-transparent text-center hover:border-border focus:border-input focus:bg-background"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Btn tone="line" className="mt-5" onClick={() => setData(SAMPLE)}>
        {t("بازگشت به عددهای نمونه", "Restore sample numbers")}
      </Btn>
    </div>
  );
}

/* ---------- contact ---------- */
function Contact() {
  const { t } = useLang();
  const [v, setV] = useState({ name: "", email: "", msg: "" });
  const [checked, setChecked] = useState(false);
  const errs = {
    name: v.name.trim().length < 2 ? t("نام را بنویسید.", "Enter your name.") : undefined,
    email: !isEmail(v.email)
      ? t("یک ایمیل کامل بنویسید.", "Enter a complete email address.")
      : undefined,
    msg:
      v.msg.trim().length < 10
        ? t("پیام را کمی کامل‌تر بنویسید.", "Write a little more detail.")
        : undefined,
  };
  const ok = checked && !errs.name && !errs.email && !errs.msg;
  const on = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV({ ...v, [k]: e.target.value });
    if (ok) setChecked(false);
  };
  const err = (k: keyof typeof errs) => (checked ? errs[k] : undefined);
  return (
    <form
      noValidate
      className="grid gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
      }}
    >
      <p className="text-sm text-muted-foreground">
        {t(
          "این فرم نمایشی است و پیامی ارسال نمی‌کند. راه‌های تماس رسمی رزا پس از تأیید اینجا قرار می‌گیرد.",
          "This form is a demonstration and sends nothing. ROZA’s official contact channels will appear here once confirmed.",
        )}
      </p>
      <Field id="c-name" label={t("نام", "Name")} error={err("name")}>
        <input
          id="c-name"
          autoComplete="name"
          value={v.name}
          onChange={on("name")}
          aria-invalid={!!err("name")}
          className={inputCls}
        />
      </Field>
      <Field id="c-email" label={t("ایمیل", "Email")} error={err("email")}>
        <input
          id="c-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          value={v.email}
          onChange={on("email")}
          aria-invalid={!!err("email")}
          className={inputCls}
        />
      </Field>
      <Field id="c-msg" label={t("پیام", "Message")} error={err("msg")}>
        <textarea
          id="c-msg"
          rows={3}
          value={v.msg}
          onChange={on("msg")}
          aria-invalid={!!err("msg")}
          className={cn(inputCls, "py-3")}
        />
      </Field>
      {ok && (
        <p role="status" className="anim-line rounded-sm bg-secondary px-4 py-3 text-sm text-ember">
          {t(
            "فرم کامل است، اما چون نسخه نمایشی است پیامی فرستاده نشد.",
            "The form is complete, but as this is a demonstration no message was sent.",
          )}
        </p>
      )}
      <Btn type="submit">{t("بررسی فرم", "Check the form")}</Btn>
    </form>
  );
}

export function ContactButton() {
  const { t } = useLang();
  const { open } = useStore();
  return (
    <button
      type="button"
      aria-label={t("تماس با ما", "Contact us")}
      title={t("تماس با ما", "Contact us")}
      onClick={() => open({ type: "contact" })}
      className="anim-line fixed end-4 bottom-4 z-40 flex size-13 items-center justify-center rounded-full border border-pearl/40 bg-ember text-pearl shadow-[0_10px_24px_-10px_var(--ember-deep)] transition-[transform,background-color] duration-300 ease-roza hover:-translate-y-1 hover:bg-cocoa sm:end-6 sm:bottom-6"
    >
      <MessageCircle className="size-6 stroke-[1.4]" />
    </button>
  );
}

export function Overlays() {
  const { t, num } = useLang();
  const { overlay: o, open, count, dispatch } = useStore();
  const close = () => open(null);
  return (
    <>
      <Panel
        open={o?.type === "product"}
        onClose={close}
        title={t("جزئیات محصول", "Product details")}
        shape="modal"
      >
        {o?.type === "product" && <ProductDetail key={o.id} id={o.id} color={o.color} />}
      </Panel>
      <Panel
        open={o?.type === "bag"}
        onClose={close}
        title={`${t("سبد انتخاب", "Shopping bag")} (${num(count)})`}
        shape="drawer"
        footer={
          count > 0 && (
            <div className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                {t(
                  "این سبد نمایشی است؛ پرداخت و ثبت سفارش ندارد.",
                  "This is a demonstration bag with no payment or ordering.",
                )}
              </p>
              <div className="flex gap-2">
                <Btn onClick={close} className="flex-1">
                  {t("ادامه انتخاب", "Keep choosing")}
                </Btn>
                <Btn
                  tone="line"
                  onClick={() => {
                    dispatch({ type: "load", lines: [] });
                    toast(t("سبد خالی شد", "Bag emptied"));
                  }}
                >
                  {t("خالی کردن", "Empty bag")}
                </Btn>
              </div>
            </div>
          )
        }
      >
        <Bag />
      </Panel>
      <Panel
        open={o?.type === "wishlist"}
        onClose={close}
        title={t("علاقه‌مندی‌ها", "Wishlist")}
        shape="drawer"
      >
        <Wishlist />
      </Panel>
      <Panel open={o?.type === "search"} onClose={close} title={t("جست‌وجو", "Search")} shape="top">
        <SearchSheet />
      </Panel>
      <Panel
        open={o?.type === "sizes"}
        onClose={close}
        title={t("راهنمای سایز", "Size guide")}
        shape="modal"
        className="max-w-3xl"
      >
        {o?.type === "sizes" && <SizeGuide key={o.gender} initial={o.gender} />}
      </Panel>
      <Panel
        open={o?.type === "contact"}
        onClose={close}
        title={t("تماس با ما", "Contact us")}
        shape="corner"
      >
        <Contact />
      </Panel>
    </>
  );
}
