// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Payment } from "../src/Components/CheckoutProcess/Payment/Payment";
import { CartProvider } from "../src/providers/CartProvider";

afterEach(cleanup);

// Loading PayPal's script a second time while the first is still loading can
// leave the payment step with no PayPal button.
test("the payment step loads PayPal's script once and leaves it in place", async () => {
  const removed: string[] = [];
  const added: string[] = [];
  const observer = new MutationObserver((changes) => {
    const paypalScripts = (nodes: NodeList) =>
      [...nodes]
        .filter((node): node is HTMLScriptElement => node instanceof HTMLScriptElement)
        .map((script) => script.src)
        .filter((src) => src.includes("paypal.com/sdk/js"));
    for (const change of changes) {
      added.push(...paypalScripts(change.addedNodes));
      removed.push(...paypalScripts(change.removedNodes));
    }
  });
  observer.observe(document, { childList: true, subtree: true });

  render(
    <CartProvider>
      <Payment handleBack={vi.fn()} onCaptureSuccess={vi.fn()} />
    </CartProvider>
  );
  await vi.waitFor(() => expect(added.length).toBeGreaterThan(0));
  await new Promise((resolve) => setTimeout(resolve, 50));
  observer.disconnect();

  expect(added).toHaveLength(1);
  expect(removed).toEqual([]);
});
