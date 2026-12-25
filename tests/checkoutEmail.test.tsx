// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { calculateOrderTotal } from "../shared/pricing";
import Checkout from "../src/Components/CheckoutProcess/Checkout/Checkout";
import { CartProvider } from "../src/providers/CartProvider";
import { UserProvider } from "../src/providers/UserProvider";

// PayPal's button and the address form are external/irrelevant here: each
// stand-in just reports the step finished, the way the real one does.
vi.mock("../src/Components/CheckoutProcess/Shipping/Shipping", () => ({
  Shipping: ({ handleNext }: { handleNext: () => void }) => (
    <button onClick={handleNext}>address done</button>
  ),
}));
vi.mock("../src/Components/CheckoutProcess/Payment/Payment", () => ({
  Payment: ({
    handleNext,
    onCaptureSuccess,
  }: {
    handleNext: () => void;
    onCaptureSuccess: (summary: unknown) => void;
  }) => (
    <>
      <button
        onClick={() =>
          onCaptureSuccess({
            orderId: "PAYPAL-1",
            status: "COMPLETED",
            ...calculateOrderTotal([{ id: "3", quantity: 1 }]),
          })
        }
      >
        pay
      </button>
      <button onClick={handleNext}>continue</button>
    </>
  ),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const payFor = (emailAccepted: boolean) => {
  const fetchSpy = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => new Response(JSON.stringify({ success: String(emailAccepted) }))
  );
  vi.stubGlobal("fetch", fetchSpy);
  localStorage.setItem("3dPrintVerseCart", JSON.stringify([{ id: 3, skuId: "3", quantity: 1 }]));
  render(
    <MemoryRouter>
      <UserProvider>
        <CartProvider>
          <Checkout />
        </CartProvider>
      </UserProvider>
    </MemoryRouter>
  );
  fireEvent.click(screen.getByText("address done"));
  fireEvent.click(screen.getByText("pay"));
  return fetchSpy;
};

test("the shop is emailed as soon as payment succeeds, with no further clicks", async () => {
  const fetchSpy = payFor(true);

  await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
  const [url, init] = fetchSpy.mock.calls[0];
  expect(url).toContain("formsubmit.co/ajax/");
  expect(JSON.parse(String(init.body))["PayPal-Order-ID"]).toBe("PAYPAL-1");
});

test("once emailed, the review step only links to the upload page", async () => {
  payFor(true);
  fireEvent.click(screen.getByText("continue"));

  const link = await screen.findByRole("link", { name: /upload images/i });
  expect(link.getAttribute("href")).toBe("/upload-image");
  expect(document.querySelector("form")).toBeNull();
});

test("if the email fails, the customer can still send the order from the review step", async () => {
  const fetchSpy = payFor(false);
  await waitFor(() => expect(fetchSpy).toHaveBeenCalled());
  fireEvent.click(screen.getByText("continue"));

  expect(await screen.findByRole("button", { name: /upload images/i })).toBeTruthy();
  const field = document.querySelector<HTMLInputElement>('input[name="PayPal-Order-ID"]');
  expect(field?.value).toBe("PAYPAL-1");
});
