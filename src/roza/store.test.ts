import { describe, expect, it } from "vitest";

import { LOOKS, PRODUCTS, filterProducts, product, searchProducts } from "./catalog";
import { cartReducer } from "./store";

describe("demonstration bag", () => {
  it("keeps size and colour with each item and merges identical ones", () => {
    let s = cartReducer([], { type: "add", items: [{ id: "suit", color: 0, size: "50" }] });
    s = cartReducer(s, {
      type: "add",
      items: [
        { id: "suit", color: 1, size: "50" },
        { id: "suit", color: 0, size: "50" },
      ],
    });
    expect(s).toEqual([
      { id: "suit", color: 0, size: "50", qty: 2 },
      { id: "suit", color: 1, size: "50", qty: 1 },
    ]);
    expect(cartReducer(s, { type: "qty", index: 1, qty: 0 })).toHaveLength(1);
  });
});

describe("catalogue", () => {
  it("combines several filters", () => {
    const r = filterProducts({ gender: "women", cat: "coat", color: "brown" }, "fa");
    expect(r.map((x) => x.id)).toEqual(["w-coat"]);
    expect(filterProducts({ gender: "men", cat: "skirt" }, "fa")).toEqual([]);
  });
  it("finds products in both languages and with Arabic letter forms", () => {
    expect(
      searchProducts("پالتو")
        .map((x) => x.id)
        .sort(),
    ).toEqual(["m-coat", "w-coat"]);
    expect(searchProducts("كيف").length).toBe(2);
    expect(searchProducts("blazer women").map((x) => x.id)).toEqual(["w-blazer"]);
    expect(searchProducts("zzz")).toEqual([]);
  });
  it("carries no price and every outfit item exists", () => {
    expect(JSON.stringify(PRODUCTS)).not.toMatch(/price|تومان|ریال|قیمت/i);
    for (const look of LOOKS)
      for (const id of look.items) expect(product(id).gender).toBe(look.gender);
  });
});
