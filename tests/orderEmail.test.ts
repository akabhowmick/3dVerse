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

const build = (photos: File[] = [], notes = "") =>
  buildOrderEmail({ user, order: "ORDER-1", cartItems, summary, photos, notes });

const photo = new File(["front"], "front.jpg", { type: "image/jpeg" });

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

// The shop can spot a dropped attachment because the text names each photo.
test("the order email names the photos and includes the customer's notes", () => {
  const email = build([photo], "Blue lettering please");

  expect(email.Photos).toBe("1 attached: front.jpg");
  expect(email["Customer-Notes"]).toBe("Blue lettering please");
  expect(build().Photos).toBe("None added at checkout");
});

type Reply = { success: string; status?: number } | "offline";

const replyWith = (...replies: Reply[]) => {
  const requests: RequestInit[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    requests.push(init);
    const reply = replies[requests.length - 1];
    if (reply === "offline") throw new TypeError("offline");
    return new Response(JSON.stringify({ success: reply.success }), { status: reply.status ?? 200 });
  });
  return requests;
};

test("sends the photos and the order details in one request", async () => {
  const requests = replyWith({ success: "true" });

  expect(await sendOrderEmail(build([photo]), [photo])).toBe("sent");

  expect(requests).toHaveLength(1);
  const body = requests[0].body as FormData;
  expect((body.get("Photo-1") as File).name).toBe("front.jpg");
  expect(body.get("PayPal-Order-ID")).toBe("PAYPAL-1");
});

test("still sends the order details when the photos can't be sent", async () => {
  const requests = replyWith({ success: "false" }, { success: "true" });

  expect(await sendOrderEmail(build([photo]), [photo])).toBe("sent-without-photos");

  const email = JSON.parse(String(requests[1].body));
  expect(email["PayPal-Order-ID"]).toBe("PAYPAL-1");
  expect(email.Photos).toBe("Could not be attached. Ask the customer for: front.jpg");
});

test.each<[string, Reply]>([
  ["the email service declines the order", { success: "false" }],
  ["the email service has a server error", { success: "true", status: 500 }],
  ["the network is down", "offline"],
])("reports failure when %s", async (_label, reply) => {
  replyWith(reply, reply);
  expect(await sendOrderEmail(build(), [])).toBe("failed");
});
