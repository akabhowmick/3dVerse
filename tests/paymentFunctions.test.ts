import { beforeEach, expect, test, vi } from "vitest";

type Handler = (req: Request) => Promise<Response>;
type PurchaseUnit = { amount: { currency_code: string; value: string }; items: unknown[] };

// Stands in for PayPal's REST API: remembers the order it was sent and
// counts captures, so the tests check what our functions ask PayPal to do.
let paypal: { units: PurchaseUnit[]; status: string; captures: number };
let create: Handler;
let capture: Handler;

beforeEach(async () => {
  vi.stubEnv("PAYPAL_CLIENT_ID", "test-id");
  vi.stubEnv("PAYPAL_SECRET", "test-secret");
  vi.stubEnv("PAYPAL_ENV", "sandbox");
  vi.spyOn(console, "error").mockImplementation(() => {});
  paypal = { units: [], status: "APPROVED", captures: 0 };
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const json = (body: unknown) => new Response(JSON.stringify(body));
    if (url.endsWith("/v1/oauth2/token")) return json({ access_token: "t", expires_in: 3600 });
    if (url.endsWith("/v2/checkout/orders")) {
      paypal.units = JSON.parse(String(init.body)).purchase_units;
      return json({ id: "O1" });
    }
    if (url.endsWith("/capture")) {
      paypal.captures += 1;
      paypal.status = "COMPLETED";
    }
    return json({ id: "O1", status: paypal.status, purchase_units: paypal.units });
  });
  create = (await import("../netlify/functions/create-paypal-order")).default;
  capture = (await import("../netlify/functions/capture-paypal-order")).default;
});

const post = (handler: Handler, body: unknown) =>
  handler(new Request("http://localhost", { method: "POST", body: JSON.stringify(body) }));

const cardHolder = { id: "3", quantity: 1 };

test("charges the catalog price, tax and shipping", async () => {
  const response = await post(create, { items: [{ id: "1-10in", quantity: 1 }] });

  expect(await response.json()).toEqual({ orderId: "O1" });
  expect(paypal.units[0].amount.value).toBe("304.06");
});

test.each([
  ["a price on an item", { items: [{ ...cardHolder, price: 1 }] }],
  ["a client-supplied total", { items: [cardHolder], total: 1 }],
  ["an unknown product", { items: [{ id: "nope", quantity: 1 }] }],
  ["a negative quantity", { items: [{ id: "3", quantity: -1 }] }],
  ["an over-limit quantity split across lines", { items: [{ id: "3", quantity: 20 }, { id: "3", quantity: 6 }] }],
])("refuses an order with %s", async (_label, body) => {
  const response = await post(create, body);

  expect(response.status).toBe(400);
  expect(paypal.units).toEqual([]);
});

test("refuses to capture an order whose amount was changed", async () => {
  await post(create, { items: [cardHolder] });
  paypal.units[0].amount.value = "1.00";

  const response = await post(capture, { orderId: "O1" });

  expect(response.status).toBe(409);
  expect(paypal.captures).toBe(0);
});

test("capturing the same order twice charges once", async () => {
  await post(create, { items: [cardHolder] });

  const first = await post(capture, { orderId: "O1" });
  const second = await post(capture, { orderId: "O1" });

  expect([first.status, second.status]).toEqual([200, 200]);
  expect(paypal.captures).toBe(1);
});
