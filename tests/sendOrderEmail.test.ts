import { beforeEach, expect, test, vi } from "vitest";

type SentEmail = {
  to: string[];
  cc: string[];
  reply_to: string[];
  subject: string;
  html: string;
  attachments: { filename: string; content: string }[];
};

// Stands in for PayPal's order lookup and Resend's send endpoint.
let order: { status: string; capturedAt: string };
let resend: { emails: SentEmail[]; keys: string[]; status: number };
let handler: (req: Request) => Promise<Response>;

beforeEach(async () => {
  vi.stubEnv("PAYPAL_CLIENT_ID", "test-id");
  vi.stubEnv("PAYPAL_SECRET", "test-secret");
  vi.stubEnv("PAYPAL_ENV", "sandbox");
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.spyOn(console, "error").mockImplementation(() => {});
  order = { status: "COMPLETED", capturedAt: new Date().toISOString() };
  resend = { emails: [], keys: [], status: 200 };
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
    if (url.endsWith("/v1/oauth2/token")) return json({ access_token: "t", expires_in: 3600 });
    if (url === "https://api.resend.com/emails") {
      resend.emails.push(JSON.parse(String(init.body)));
      resend.keys.push(new Headers(init.headers).get("Idempotency-Key") ?? "");
      return json({ id: "E1" }, resend.status);
    }
    return json({
      id: "PAYPAL-1",
      status: order.status,
      purchase_units: [
        {
          amount: { currency_code: "USD", value: "603.13" },
          items: [{ sku: "1-10in", quantity: "2" }],
          payments: { captures: [{ create_time: order.capturedAt }] },
        },
      ],
    });
  });
  handler = (await import("../netlify/functions/send-order-email")).default;
});

const details = {
  _cc: "someone-else@example.com",
  "Order-Number": "ORDER-1",
  "PayPal-Order-ID": "PAYPAL-1",
  "Email-Address": "buyer@example.com",
  "Total-Cost": "$1.00",
  "Customer-Notes": "<b>Blue</b> lettering",
};
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

const send = (fields: object = details, photos: File[] = []) => {
  const body = new FormData();
  body.append("details", JSON.stringify(fields));
  photos.forEach((photo) => body.append("photos", photo));
  return handler(new Request("http://localhost", { method: "POST", body }));
};

test("emails the shop and the customer with the photo attached", async () => {
  const response = await send(details, [new File([jpeg], "front.jpg", { type: "image/jpeg" })]);

  expect(response.status).toBe(200);
  const [email] = resend.emails;
  expect(email.to).toEqual(["print3dverse@gmail.com"]);
  expect(email.cc).toEqual(["buyer@example.com"]);
  expect(email.reply_to).toContain("buyer@example.com");
  expect(email.subject).toContain("ORDER-1");
  expect(email.attachments).toHaveLength(1);
  expect(email.attachments[0].filename).toBe("front.jpg");
  expect(Buffer.from(email.attachments[0].content, "base64")).toEqual(Buffer.from(jpeg));
});

test("shows what PayPal says was bought and paid, not what the browser claims", async () => {
  await send();

  const { html } = resend.emails[0];
  expect(html).toContain("$603.13");
  expect(html).not.toContain("$1.00");
  expect(html).toContain("Medium Model (10in) x 2");
});

test("customer text can't add HTML to the email", async () => {
  await send();

  expect(resend.emails[0].html).toContain("&lt;b&gt;Blue&lt;/b&gt; lettering");
});

test("sending the same order twice uses the same key, so Resend delivers it once", async () => {
  await send();
  await send();

  expect(resend.keys).toEqual(["order/PAYPAL-1", "order/PAYPAL-1"]);
});

test("refuses to email for an order that isn't paid", async () => {
  order.status = "APPROVED";

  expect((await send()).status).toBe(409);
  expect(resend.emails).toEqual([]);
});

test("refuses to email for an order paid long ago", async () => {
  order.capturedAt = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();

  expect((await send()).status).toBe(409);
  expect(resend.emails).toEqual([]);
});

test("refuses a file that isn't really a photo", async () => {
  const fake = new File(["<script>"], "photo.jpg", { type: "image/jpeg" });

  expect((await send(details, [fake])).status).toBe(400);
  expect(resend.emails).toEqual([]);
});

test.each([
  ["Resend isn't set up yet", () => vi.stubEnv("RESEND_API_KEY", "")],
  ["Resend refuses the email", () => (resend.status = 403)],
])("reports failure when %s, so checkout can use its backup", async (_label, arrange) => {
  arrange();
  expect((await send()).ok).toBe(false);
});
