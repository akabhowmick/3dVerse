import { expect, test, vi } from "vitest";
import type { CaptureSummary } from "../shared/pricing";
import type { Product, User } from "../src/Types/interfaces";
import { buildOrderEmail, sendOrderEmail } from "../src/utils/orderEmail";

const user: User = {
  firstName: "Test",
  lastName: "Buyer",
  email: "buyer@example.com",
  phone: "555-0100",
  addressLine1: "1 Main St",
  city: "Queens",
  state: "NY",
  country: "USA",
  zipCode: "11101",
};
const summary: CaptureSummary = {
  orderId: "PAYPAL-1",
  status: "COMPLETED",
  currency: "USD",
  items: [
    {
      id: "1-10in",
      name: "Replica House - Full House - Medium Model (10in)",
      unitPriceCents: 27500,
      quantity: 2,
      lineTotalCents: 55000,
    },
  ],
  subtotalCents: 55000,
  taxCents: 4813,
  shippingCents: 500,
  totalCents: 60313,
};
const cartItems = [
  { skuId: "1-10in", requiredCustomizations: [{ key: "Roof color", value: "Red" }] },
] as Product[];

const build = () => buildOrderEmail({ user, order: "ORDER-1", cartItems, summary });

test("the order email has what the shop needs to make and ship the order", () => {
  const email = build();

  expect(email["Order-Number"]).toBe("ORDER-1");
  expect(email["PayPal-Order-ID"]).toBe("PAYPAL-1");
  expect(email["Customer-Name"]).toBe("Test Buyer");
  expect(email["Shipping-Address"]).toBe("1 Main St, Queens, NY, USA, 11101");
  expect(email["Total-Cost"]).toBe("$603.13");
  expect(email._cc).toBe("buyer@example.com");
  expect(email["Item 1"]).toBe(
    "Replica House - Full House - Medium Model (10in)\nQuantity: 2\nRoof color: Red"
  );
});

const reply = (body: unknown, status = 200) =>
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));

test("reports success when the email service accepts the order", async () => {
  reply({ success: "true" });
  expect(await sendOrderEmail(build())).toBe(true);
});

test("reports failure when the email service declines the order", async () => {
  reply({ success: "false", message: "needs activation" });
  expect(await sendOrderEmail(build())).toBe(false);
});

test("reports failure on a server error", async () => {
  reply({ success: "true" }, 500);
  expect(await sendOrderEmail(build())).toBe(false);
});

test("reports failure instead of throwing when the network is down", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("offline");
  });
  expect(await sendOrderEmail(build())).toBe(false);
});
