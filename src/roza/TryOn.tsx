import { Bookmark, ImagePlus, Move, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

import {
  CATEGORIES,
  COLORS,
  MODELS,
  PRODUCTS,
  TRY_WITH,
  product,
  productImage,
  tryImage,
  type Gender,
} from "./catalog";
import { useLang, useStore, type SavedFit } from "./store";
import { Btn, IconBtn, Pic, Reveal, Sizes, Swatches, img, useSizeLabel } from "./ui";

const START = { model: "wa", id: "w-coat", color: 0, size: null as string | null };
const PLACE = { x: 50, y: 58, scale: 46, turn: 0, photo: 100 };
const MAX_MB = 15;

function Choice({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-sm border px-4 text-sm transition-colors duration-200",
        on ? "border-pearl bg-pearl text-ember" : "border-pearl/35 text-pearl hover:border-pearl",
      )}
    >
      {children}
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="grid gap-2.5">
      <p className="text-sm text-pearl/80">{label}</p>
      {children}
    </div>
  );
}

export function TryOn() {
  const { t, num } = useLang();
  const sizeLabel = useSizeLabel();
  const { dispatch, open, fits, setFits } = useStore();
  const [mode, setMode] = useState<"model" | "photo">("model");
  const [fit, setFit] = useState(START);
  const [photo, setPhoto] = useState<string | null>(null);
  const [place, setPlace] = useState(PLACE);
  const [error, setError] = useState("");
  const [asked, setAsked] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const p = product(fit.id);
  const gender = p.gender;
  const garments = PRODUCTS.filter((x) => x.tryOn && x.gender === gender);
  const cats = [...new Set(garments.map((x) => x.cat))];
  const sizeReady = fit.size !== null;
  const colorName = t(COLORS[p.colors[fit.color] ?? p.colors[0]]);

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );

  const pickGender = (g: Gender) => {
    const first = PRODUCTS.find((x) => x.tryOn && x.gender === g);
    const model = MODELS.find((m) => m.gender === g);
    if (first && model) setFit({ model: model.id, id: first.id, color: 0, size: null });
  };
  const pickGarment = (id: string) =>
    setFit({
      ...fit,
      id,
      color: 0,
      size: fit.size && product(id).sizes.includes(fit.size) ? fit.size : null,
    });

  const choose = (f: File | undefined) => {
    if (!f) return;
    setError("");
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
      setError(
        t(
          "فقط عکس JPG، PNG یا WebP قابل استفاده است.",
          "Only JPG, PNG or WebP photos can be used.",
        ),
      );
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(
        `${t("حجم عکس باید کمتر از", "The photo must be under")} ${num(MAX_MB)} ${t("مگابایت باشد.", "MB.")}`,
      );
      return;
    }
    setPhoto(URL.createObjectURL(f));
    setPlace(PLACE);
  };
  const removePhoto = () => {
    setPhoto(null);
    setPlace(PLACE);
    if (input.current) input.current.value = "";
    toast(t("عکس از این صفحه پاک شد", "Your photo was removed from this page"));
  };
  const reset = () => {
    setFit(START);
    setPlace(PLACE);
    setPhoto(null);
    setError("");
    setAsked(false);
    if (input.current) input.current.value = "";
  };
  const needSize = () => {
    if (fit.size) return false;
    setAsked(true);
    return true;
  };
  const save = () => {
    if (needSize() || !fit.size) return;
    const next: SavedFit = { ...fit, size: fit.size };
    const same = (a: SavedFit) =>
      a.model === next.model && a.id === next.id && a.color === next.color && a.size === next.size;
    setFits([next, ...fits.filter((x) => !same(x))].slice(0, 6));
    toast(t("استایل ذخیره شد", "Look saved"));
  };
  const add = () => {
    if (needSize() || !fit.size) return;
    dispatch({ type: "add", items: [{ id: fit.id, color: fit.color, size: fit.size }] });
    open({ type: "bag" });
  };

  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const nudge = (dx: number, dy: number) =>
    setPlace((s) => ({ ...s, x: clamp(s.x + dx), y: clamp(s.y + dy) }));

  return (
    <section id="fitting" aria-labelledby="fit-h" className="bg-cocoa text-pearl">
      <div className="shell section-y grid gap-7 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16">
        <div className="lg:col-start-2 lg:row-start-1">
          <h2 id="fit-h" className="h-display text-ivory">
            {t("پرو آنلاین لباس", "Virtual try-on")}
          </h2>
          <p className="mt-3 max-w-[52ch] text-pearl/85">
            {mode === "model"
              ? t(
                  "لباس را روی مدل ببینید. عکس‌ها از پیش ساخته شده‌اند و انتخاب سایز، تصویر را تغییر نمی‌دهد.",
                  "See the garment on a model. The photos are made in advance, and choosing a size does not change the picture.",
                )
              : t(
                  "عکس خودتان را باز کنید و لباس را رویش جابه‌جا کنید. این فقط یک برش روی عکس است و اندازه واقعی را نشان نمی‌دهد.",
                  "Open your own photo and move the garment over it. This is only a cut-out on a picture and does not show real fit.",
                )}
          </p>

          <div
            role="tablist"
            aria-label={t("روش پرو", "Try-on mode")}
            className="mt-6 flex border-b border-pearl/30"
          >
            {(["model", "photo"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                id={`tab-${m}`}
                aria-controls="fit-stage"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={cn(
                  "-mb-px min-h-12 border-b-2 px-4 text-base transition-colors duration-200",
                  mode === m
                    ? "border-pearl text-ivory"
                    : "border-transparent text-pearl/75 hover:text-pearl",
                )}
              >
                {m === "model" ? t("روی مدل", "On a model") : t("روی عکس خودم", "On my photo")}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div
            id="fit-stage"
            role="tabpanel"
            aria-labelledby={`tab-${mode}`}
            className="lg:sticky lg:top-24"
          >
            <div
              ref={stage}
              className="relative mx-auto aspect-[3/4] max-h-[86svh] w-full overflow-hidden rounded-md bg-ember"
            >
              {mode === "model" ? (
                <Reveal kind="settle" className="absolute inset-0">
                  <Pic
                    key={`${fit.model}${fit.id}${fit.color}`}
                    name={tryImage(fit.model, fit.id, fit.color)}
                    alt={`${t(p.name)}، ${colorName}، ${t(MODELS.find((m) => m.id === fit.model)?.name ?? p.name)}`}
                    className="anim-lapel"
                    style={{ objectPosition: "50% 0%" }}
                  />
                </Reveal>
              ) : photo ? (
                <>
                  <img
                    src={photo}
                    alt={t("عکس انتخابی شما", "Your chosen photo")}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ transform: `scale(${place.photo / 100})` }}
                  />
                  <button
                    type="button"
                    aria-label={t(
                      "جابه‌جایی لباس؛ با کلیدهای جهت هم حرکت می‌کند",
                      "Move garment; arrow keys work too",
                    )}
                    className="absolute cursor-grab touch-none active:cursor-grabbing"
                    style={{
                      left: `${place.x}%`,
                      top: `${place.y}%`,
                      width: `${place.scale}%`,
                      transform: `translate(-50%,-50%) rotate(${place.turn}deg)`,
                    }}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drag.current = { x: e.clientX, y: e.clientY, px: place.x, py: place.y };
                    }}
                    onPointerMove={(e) => {
                      const d = drag.current;
                      const r = stage.current?.getBoundingClientRect();
                      if (!d || !r) return;
                      setPlace({
                        ...place,
                        x: clamp(d.px + ((e.clientX - d.x) / r.width) * 100),
                        y: clamp(d.py + ((e.clientY - d.y) / r.height) * 100),
                      });
                    }}
                    onPointerUp={() => {
                      drag.current = null;
                    }}
                    onPointerCancel={() => {
                      drag.current = null;
                    }}
                    onKeyDown={(e) => {
                      const k = {
                        ArrowLeft: [-1, 0],
                        ArrowRight: [1, 0],
                        ArrowUp: [0, -1],
                        ArrowDown: [0, 1],
                      }[e.key];
                      if (!k) return;
                      e.preventDefault();
                      nudge(k[0] ?? 0, k[1] ?? 0);
                    }}
                  >
                    <img
                      src={img(`x-${fit.id}-${fit.color + 1}`)}
                      alt={t(p.name)}
                      draggable={false}
                      className="w-full"
                    />
                  </button>
                </>
              ) : (
                <div className="anim-fade absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center">
                  <ImagePlus className="size-9 stroke-1" />
                  <p className="max-w-[34ch] text-pearl/85">
                    {t(
                      "یک عکس تمام‌قد یا نیم‌تنه از روبه‌رو بهتر جواب می‌دهد. عکس روی دستگاه شما می‌ماند و جایی فرستاده نمی‌شود.",
                      "A front-facing full or half-length photo works best. It stays on your device and is not sent anywhere.",
                    )}
                  </p>
                  <Btn tone="pearl" onClick={() => input.current?.click()}>
                    {t("انتخاب عکس", "Choose a photo")}
                  </Btn>
                  {error && (
                    <p
                      role="alert"
                      className="rounded-sm bg-card px-3 py-2 text-sm text-destructive"
                    >
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              tabIndex={-1}
              aria-label={t("فایل عکس", "Photo file")}
              onChange={(e) => choose(e.target.files?.[0])}
            />

            {mode === "model" ? (
              <p className="mt-3 text-sm text-pearl/85">
                {t("همراه این لباس: ", "Shown with: ")}
                {(TRY_WITH[fit.id] ?? []).map((id, i) => (
                  <span key={id}>
                    {i > 0 && t("، ", ", ")}
                    <button
                      type="button"
                      className="min-h-8 underline decoration-pearl/40 underline-offset-4 hover:decoration-pearl"
                      onClick={() => open({ type: "product", id, color: 0 })}
                    >
                      {t(product(id).name)}
                    </button>
                  </span>
                ))}
              </p>
            ) : (
              photo && (
                <div className="mt-4 grid gap-4">
                  <p className="flex items-center gap-2 text-sm text-pearl/85">
                    <Move className="size-4" />
                    {t("لباس را بکشید تا جای درستش بنشیند.", "Drag the garment into place.")}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-3">
                    {(
                      [
                        ["scale", t("اندازه لباس", "Garment size"), 15, 110],
                        ["turn", t("چرخش", "Rotation"), -30, 30],
                        ["photo", t("بزرگ‌نمایی عکس", "Photo zoom"), 100, 220],
                      ] as const
                    ).map(([k, label, min, max]) => (
                      <div key={k} dir="ltr" className="grid gap-2">
                        <span className="text-center text-sm text-pearl/85">{label}</span>
                        <Slider
                          aria-label={label}
                          min={min}
                          max={max}
                          value={[place[k]]}
                          onValueChange={([v]) => setPlace({ ...place, [k]: v ?? min })}
                          className="h-11 [&_[role=slider]]:size-5 [&_[role=slider]]:border-pearl [&_[role=slider]]:bg-ember"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Btn tone="ghost" onClick={() => setPlace(PLACE)}>
                      {t("بازنشانی جای لباس", "Reset position")}
                    </Btn>
                    <Btn tone="ghost" onClick={removePhoto}>
                      <Trash2 className="size-4" />
                      {t("حذف عکس", "Remove photo")}
                    </Btn>
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <div className="grid content-start gap-6 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-wrap gap-x-10 gap-y-6">
            <Row label={t("مجموعه", "Collection")}>
              <div className="flex gap-2">
                <Choice
                  on={gender === "women"}
                  onClick={() => gender !== "women" && pickGender("women")}
                >
                  {t("زنانه", "Women")}
                </Choice>
                <Choice on={gender === "men"} onClick={() => gender !== "men" && pickGender("men")}>
                  {t("مردانه", "Men")}
                </Choice>
              </div>
            </Row>
            {mode === "model" && (
              <Row label={t("مدل", "Model")}>
                <div className="flex gap-2">
                  {MODELS.filter((m) => m.gender === gender).map((m) => (
                    <Choice
                      key={m.id}
                      on={fit.model === m.id}
                      onClick={() => setFit({ ...fit, model: m.id })}
                    >
                      {t(m.name)}
                    </Choice>
                  ))}
                </div>
              </Row>
            )}
          </div>
          <Row label={t("دسته و لباس", "Category and garment")}>
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => {
                const first = garments.find((x) => x.cat === c);
                const name = CATEGORIES[c];
                return first && name ? (
                  <Choice key={c} on={p.cat === c} onClick={() => pickGarment(first.id)}>
                    {t(name)}
                  </Choice>
                ) : null;
              })}
            </div>
            <div className="grid grid-cols-4 gap-2 sm:max-w-md">
              {garments.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={x.id === fit.id}
                  aria-label={t(x.name)}
                  title={t(x.name)}
                  onClick={() => pickGarment(x.id)}
                  className={cn(
                    "relative aspect-[3/4] overflow-hidden rounded-sm transition-[outline-color,opacity] duration-200",
                    x.id === fit.id
                      ? "outline-2 outline-offset-2 outline-pearl"
                      : "opacity-75 hover:opacity-100",
                  )}
                >
                  <Pic name={productImage(x.id, x.id === fit.id ? fit.color : 0)} alt="" />
                </button>
              ))}
            </div>
          </Row>
          <div className="grid gap-5 rounded-md bg-card p-4 text-card-foreground sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-medium">{t(p.name)}</h3>
              <div className="-me-2 flex items-center gap-1 text-sm text-muted-foreground">
                {colorName}
                <Swatches p={p} value={fit.color} onChange={(color) => setFit({ ...fit, color })} />
              </div>
            </div>
            <div>
              <Sizes p={p} value={fit.size} onChange={(size) => setFit({ ...fit, size })} />
              {asked && !sizeReady && (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  {t("اول سایز را انتخاب کنید.", "Choose a size first.")}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn onClick={add} className="flex-1 basis-40 px-4 max-sm:basis-full">
                {t("افزودن به سبد", "Add to bag")}
              </Btn>
              <Btn tone="line" onClick={save} className="flex-1 basis-32 px-4">
                <Bookmark className="size-4" />
                {t("ذخیره استایل", "Save look")}
              </Btn>
              <Btn
                tone="line"
                onClick={reset}
                className="px-4"
                aria-label={t("شروع دوباره", "Start over")}
                title={t("شروع دوباره", "Start over")}
              >
                <RotateCcw className="size-4" />
              </Btn>
            </div>
          </div>
        </div>

        {fits.length > 0 && (
          <div className="lg:col-span-2 lg:row-start-3">
            <h3 className="mb-3 font-medium text-ivory">
              {t("استایل‌های ذخیره‌شده", "Saved looks")}
            </h3>
            <ul className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {fits.map((f, i) => (
                <li
                  key={`${f.model}${f.id}${f.color}${f.size}`}
                  className="anim-line relative w-28 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMode("model");
                      setFit(f);
                    }}
                    className="block w-full text-start"
                  >
                    <span className="relative block aspect-[3/4] overflow-hidden rounded-sm">
                      <Pic name={tryImage(f.model, f.id, f.color)} alt="" />
                    </span>
                    <span className="mt-1 block truncate text-xs text-pearl/85">
                      {t(product(f.id).name)}
                    </span>
                    <span className="block text-xs text-pearl/85">
                      {t("سایز", "Size")} {sizeLabel(f.size)}
                    </span>
                  </button>
                  <IconBtn
                    label={`${t("حذف استایل", "Delete look")}: ${t(product(f.id).name)}`}
                    className="absolute end-0 top-0 bg-ember/70 text-ivory [&_svg]:size-4"
                    onClick={() => setFits(fits.filter((_, x) => x !== i))}
                  >
                    <Trash2 />
                  </IconBtn>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
