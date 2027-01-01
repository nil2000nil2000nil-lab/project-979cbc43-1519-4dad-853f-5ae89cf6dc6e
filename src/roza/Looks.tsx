import { Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { COLORS, LOOKS, product, productImage, type Gender, type Look } from "./catalog";
import { useLang, useStore } from "./store";
import { Btn, IconBtn, Panel, Pic, Reveal, Sizes, Swatches } from "./ui";

export function Looks() {
  const { t, num } = useLang();
  const { open } = useStore();
  const [g, setG] = useState<Gender>("women");
  const looks = LOOKS.filter((l) => l.gender === g);
  return (
    <section id="looks" aria-labelledby="looks-h" className="bg-secondary">
      <div className="shell section-y">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="looks-h" className="h-display text-ember">
              {t("ست را کامل کنید", "Complete the look")}
            </h2>
            <p className="mt-3 max-w-[54ch] text-cocoa">
              {t(
                "هر تکه را ببینید، رنگ و سایزش را عوض کنید یا کنارش بگذارید؛ بعد کل ست را یک‌جا بردارید.",
                "Inspect each piece, change its colour and size or leave it out, then take the whole look at once.",
              )}
            </p>
          </div>
          <div
            role="group"
            aria-label={t("مجموعه", "Collection")}
            className="flex rounded-sm border border-ember/50"
          >
            {(["women", "men"] as const).map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={g === x}
                onClick={() => setG(x)}
                className={cn(
                  "min-h-11 min-w-24 px-5 text-sm transition-colors duration-200",
                  g === x ? "bg-ember text-ivory" : "text-ember",
                )}
              >
                {x === "women" ? t("زنانه", "Women") : t("مردانه", "Men")}
              </button>
            ))}
          </div>
        </div>
        <div key={g} className="anim-fade grid gap-10 lg:grid-cols-2 lg:gap-8">
          {looks.map((l) => (
            <article
              key={l.id}
              className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3 sm:gap-4"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-md">
                <Reveal kind="lapel" className="absolute inset-0">
                  <Pic
                    name={l.image}
                    sizes="(min-width:1024px) 28vw, 60vw"
                    alt={`${t("ست کامل", "Complete look")}: ${t(l.name)}`}
                  />
                </Reveal>
              </div>
              <ul className="grid auto-rows-fr grid-cols-2 gap-2 self-stretch sm:gap-3">
                {l.items.map((id, i) => (
                  <li
                    key={id}
                    className={cn(
                      "relative min-h-0 overflow-hidden rounded-sm bg-card",
                      l.items.length % 2 === 1 && i === 0 && "col-span-2",
                    )}
                  >
                    <Reveal kind="settle" i={i} className="absolute inset-0">
                      <button
                        type="button"
                        aria-label={t(product(id).name)}
                        onClick={() => open({ type: "product", id, color: 0 })}
                        className="group absolute inset-0 overflow-hidden"
                      >
                        <Pic
                          name={productImage(id, 0)}
                          alt=""
                          className="transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    </Reveal>
                  </li>
                ))}
              </ul>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="min-w-0 flex-1 basis-56">
                  <h3 className="text-lg font-medium text-ember">{t(l.name)}</h3>
                  <p className="text-sm text-cocoa">{t(l.note)}</p>
                </div>
                <Btn onClick={() => open({ type: "look", id: l.id })}>
                  {t("خرید این ست", "Shop this look")}
                  <span className="text-pearl/80">({num(l.items.length)})</span>
                </Btn>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

type Pick = { on: boolean; color: number; size: string | null };

function LookEditor({ look }: { look: Look }) {
  const { t, num } = useLang();
  const { dispatch, open } = useStore();
  const [picks, setPicks] = useState<Record<string, Pick>>(() =>
    Object.fromEntries(
      look.items.map((id) => {
        const s = product(id).sizes;
        return [id, { on: true, color: 0, size: s.length === 1 ? (s[0] ?? null) : null }];
      }),
    ),
  );
  const [asked, setAsked] = useState(false);
  const pick = (id: string): Pick => picks[id] ?? { on: false, color: 0, size: null };
  const set = (id: string, v: Partial<Pick>) => setPicks({ ...picks, [id]: { ...pick(id), ...v } });
  const chosen = look.items.filter((id) => pick(id).on);
  const missing = chosen.filter((id) => !pick(id).size);

  const add = (ids: string[]) => {
    if (ids.some((id) => !pick(id).size)) {
      setAsked(true);
      const first = ids.find((id) => !pick(id).size);
      document
        .getElementById(`look-${first}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    dispatch({
      type: "add",
      items: ids.map((id) => ({ id, color: pick(id).color, size: pick(id).size ?? "one" })),
    });
    toast(
      ids.length > 1
        ? t("ست انتخابی به سبد نمایشی اضافه شد", "Your look is in the demonstration bag")
        : t("به سبد نمایشی اضافه شد", "Added to the demonstration bag"),
    );
    if (ids.length > 1) open({ type: "bag" });
  };

  return (
    <>
      <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="relative aspect-[4/3.4] overflow-hidden md:sticky md:top-0 md:aspect-auto md:h-[calc(92svh-9rem)]">
          <Pic
            name={look.image}
            eager
            sizes="(min-width:768px) 40vw, 100vw"
            alt={t(look.name)}
            className="anim-zoom"
            style={{ objectPosition: "50% 12%" }}
          />
        </div>
        <ul className="divide-y divide-border px-4 sm:px-6">
          {look.items.map((id, i) => {
            const p = product(id);
            const k = pick(id);
            const ask = asked && k.on && !k.size;
            return (
              <li
                key={id}
                id={`look-${id}`}
                className="anim-line grid grid-cols-[5.5rem_minmax(0,1fr)_auto] gap-4 py-4"
                style={{ "--i": i } as React.CSSProperties}
              >
                <button
                  type="button"
                  aria-label={`${t("جزئیات", "Details")}: ${t(p.name)}`}
                  onClick={() => open({ type: "product", id, color: k.color })}
                  className={cn(
                    "relative aspect-[3/4] self-start overflow-hidden rounded-sm transition-opacity duration-300",
                    !k.on && "opacity-40",
                  )}
                >
                  <Pic
                    name={productImage(id, k.color)}
                    alt=""
                    key={k.color}
                    className="anim-fade"
                  />
                </button>
                <div className="min-w-0">
                  <h3
                    className={cn(
                      "text-[0.95rem] font-medium",
                      !k.on && "text-muted-foreground line-through",
                    )}
                  >
                    {t(p.name)}
                  </h3>
                  {k.on ? (
                    <div className="mt-1 grid gap-2">
                      <div className="-ms-2 flex items-center text-sm text-muted-foreground">
                        <Swatches p={p} value={k.color} onChange={(color) => set(id, { color })} />
                        <span className="ms-1">{t(COLORS[p.colors[k.color] ?? p.colors[0]])}</span>
                      </div>
                      <Sizes p={p} value={k.size} onChange={(size) => set(id, { size })} />
                      {ask && (
                        <p role="alert" className="text-sm text-destructive">
                          {t("سایز این تکه را انتخاب کنید.", "Choose a size for this piece.")}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => add([id])}
                        className="inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm text-ember"
                      >
                        <Plus className="size-4" />
                        <span className="link-line">
                          {t("فقط همین تکه", "Add only this piece")}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {t("از ست کنار گذاشته شد", "Left out of the look")}
                    </p>
                  )}
                </div>
                <IconBtn
                  label={
                    k.on
                      ? `${t("حذف از ست", "Remove from look")}: ${t(p.name)}`
                      : `${t("برگرداندن به ست", "Return to look")}: ${t(p.name)}`
                  }
                  onClick={() => set(id, { on: !k.on })}
                  className="hover:bg-secondary"
                >
                  {k.on ? <X /> : <Plus />}
                </IconBtn>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 sm:px-6">
        <p
          aria-live="polite"
          className={cn(
            "text-sm",
            asked && missing.length ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {missing.length
            ? `${num(missing.length)} ${t("تکه هنوز سایز ندارد", missing.length === 1 ? "piece needs a size" : "pieces need a size")}`
            : `${num(chosen.length)} ${t("تکه آماده است", chosen.length === 1 ? "piece ready" : "pieces ready")}`}
        </p>
        <Btn disabled={!chosen.length} onClick={() => add(chosen)} className="max-sm:w-full">
          <Check className="size-4" />
          {t("خرید این ست", "Shop this look")}
        </Btn>
      </div>
    </>
  );
}

export function LookPanel() {
  const { t } = useLang();
  const { overlay, open } = useStore();
  const look = overlay?.type === "look" ? LOOKS.find((l) => l.id === overlay.id) : undefined;
  return (
    <Panel open={!!look} onClose={() => open(null)} title={look ? t(look.name) : ""} shape="modal">
      {look && <LookEditor key={look.id} look={look} />}
    </Panel>
  );
}
