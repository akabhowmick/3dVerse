// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { CartItem } from "../src/Pages/Cart/CartItem";
import { CartProvider, useCartContext } from "../src/providers/CartProvider";

const CART_KEY = "3dPrintVerseCart";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const seedCart = (quantity: number) =>
  localStorage.setItem(CART_KEY, JSON.stringify([{ id: 3, skuId: "3", quantity }]));

const renderCart = () => renderHook(() => useCartContext(), { wrapper: CartProvider });

test("increasing quantity stops at 25 and keeps the real total", () => {
  seedCart(25);
  const { result } = renderCart();

  act(() => result.current.changeItemQuantity(3, "addOne"));

  expect(result.current.cartItems[0].quantity).toBe(25);
  // 25 x $15 + 8.75% tax + $5 shipping
  expect(result.current.finalTotal).toBe(412.81);
});

test("a saved cart above the limit is brought down to 25", () => {
  seedCart(40);
  const { result } = renderCart();

  expect(result.current.cartItems[0].quantity).toBe(25);
  expect(result.current.finalTotal).toBe(412.81);
});

test("a saved cart with a fractional quantity still shows a real total", () => {
  seedCart(2.5);
  const { result } = renderCart();

  expect(result.current.cartItems[0].quantity).toBe(2);
  expect(result.current.total).toBe(30);
});

test("the increase button is disabled at the limit", () => {
  seedCart(25);
  const Line = () => {
    const { cartItems } = useCartContext();
    return cartItems[0] ? <CartItem cartItem={cartItems[0]} /> : null;
  };
  render(<Line />, { wrapper: CartProvider });

  const button = screen.getByRole("button", { name: /increase quantity/i });
  expect((button as HTMLButtonElement).disabled).toBe(true);
});
