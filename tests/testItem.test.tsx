// @vitest-environment jsdom
// TEMPORARY: covers the 1-cent checkout test item. Remove with it.
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { calculateOrderTotal } from "../shared/pricing";
import { CartProvider, useCartContext } from "../src/providers/CartProvider";
import { products } from "../src/utils/Products";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("the test item alone costs 1 cent, with no tax or shipping", () => {
  expect(calculateOrderTotal([{ id: "99", quantity: 1 }]).totalCents).toBe(1);
});

test("adding the test item never waives shipping on a real order", () => {
  const order = calculateOrderTotal([
    { id: "99", quantity: 1 },
    { id: "3", quantity: 1 },
  ]);
  expect(order.shippingCents).toBe(500);
});

test("the test item is not listed in the shop", () => {
  expect(products.some((product) => product.id === 99)).toBe(false);
});

test("the test item can be bought and survives a page reload", () => {
  const cart = () => renderHook(() => useCartContext(), { wrapper: CartProvider }).result;
  const first = cart();
  act(() => first.current.addToCart(99));
  expect(first.current.finalTotal).toBe(0.01);

  expect(cart().current.finalTotal).toBe(0.01);
});
