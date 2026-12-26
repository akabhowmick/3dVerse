import { z } from "zod";
import { calculateOrderTotal, centsToDollarString } from "../../shared/pricing";
import { jsonResponse, paypalRequest, type PayPalOrder } from "./_shared/paypal";

const SHOP_EMAIL = "print3dverse@gmail.com";
// print3dverse.com has to be verified in Resend for this sender to work.
const FROM = "Print3Dverse Orders <orders@print3dverse.com>";
const MAX_PHOTOS = 5;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

const DetailsSchema = z
  .record(z.string().max(60), z.string().max(5000))
  .refine((details) => Object.keys(details).length <= 80);
const KnownDetailsSchema = z.object({
  "Order-Number": z.string().regex(/^[\w-]{1,64}$/),
  "PayPal-Order-ID": z.string().regex(/^[\w-]{1,64}$/),
  "Email-Address": z.email(),
});

type PaidOrder = PayPalOrder & {
  purchase_units: Array<{ payments?: { captures?: Array<{ create_time: string }> } }>;
};

// Emails the order and its photos to the shop, with a copy to the customer.
// Only a recently paid PayPal order can trigger an email, so this can't be
// used to send mail to arbitrary people.
export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." }, { Allow: "POST" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("send-order-email: RESEND_API_KEY is not set");
    return jsonResponse(503, { error: "Email is not set up." });
  }

  const request = await readRequest(req);
  if (!request) return jsonResponse(400, { error: "Invalid request." });
  const { details, orderNumber, paypalOrderId, customerEmail, attachments } = request;

  try {
    const order = await paypalRequest<PaidOrder>(
      `/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`,
      { method: "GET" }
    );
    const unit = order.purchase_units[0];
    const paidAt = Date.parse(unit?.payments?.captures?.[0]?.create_time ?? "");
    if (order.status !== "COMPLETED" || !(Date.now() - paidAt < MAX_AGE_MS)) {
      return jsonResponse(409, { error: "Order could not be verified." });
    }

    // What was bought and paid comes from PayPal, never from the browser.
    const { items } = calculateOrderTotal(
      (unit.items ?? []).map((item) => ({ id: item.sku, quantity: Number(item.quantity) }))
    );
    const rows = {
      ...details,
      "Total-Cost": `$${unit.amount.value}`,
      "Paid-For": items
        .map(
          (item) => `${item.name} x ${item.quantity} ($${centsToDollarString(item.lineTotalCents)})`
        )
        .join("\n"),
    };

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // A retry of the same order is delivered once.
        "Idempotency-Key": `order/${paypalOrderId}`,
      },
      body: JSON.stringify({
        from: FROM,
        to: [SHOP_EMAIL],
        cc: [customerEmail],
        reply_to: [customerEmail, SHOP_EMAIL],
        subject: `Order Summary for Print3Dverse Order N. - ${orderNumber}`,
        html: orderHtml(rows),
        attachments,
      }),
    });
    if (!response.ok) {
      console.error("send-order-email: Resend refused", response.status, await response.text());
      return jsonResponse(502, { error: "Unable to send the email." });
    }
    return jsonResponse(200, { success: true });
  } catch (error) {
    console.error("send-order-email: failed", error);
    return jsonResponse(502, { error: "Unable to send the email." });
  }
};

async function readRequest(req: Request) {
  try {
    const form = await req.formData();
    const all = DetailsSchema.parse(JSON.parse(String(form.get("details"))));
    const known = KnownDetailsSchema.parse(all);
    const photos = form.getAll("photos");
    if (photos.length > MAX_PHOTOS) return null;

    const attachments = [];
    for (const photo of photos) {
      if (typeof photo === "string") return null;
      const bytes = Buffer.from(await photo.arrayBuffer());
      if (!isPhoto(bytes)) return null;
      attachments.push({
        filename: photo.name.replace(/[^\w. -]/g, "_").slice(-100),
        content: bytes.toString("base64"),
      });
    }

    return {
      // Names starting with "_" are FormSubmit settings, not order details.
      details: Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith("_"))),
      orderNumber: known["Order-Number"],
      paypalOrderId: known["PayPal-Order-ID"],
      customerEmail: known["Email-Address"],
      attachments,
    };
  } catch {
    return null;
  }
}

function isPhoto(bytes: Buffer): boolean {
  const signature = bytes.subarray(0, 4).toString("hex");
  return signature.startsWith("ffd8ff") || signature === "89504e47";
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function orderHtml(rows: Record<string, string>): string {
  const cell = 'style="padding:10px;border:1px solid #dfe2e7;text-align:left;vertical-align:top"';
  const body = Object.entries(rows)
    .map(
      ([name, value]) =>
        `<tr><th ${cell}>${escapeHtml(name.replace(/-/g, " "))}</th>` +
        `<td ${cell}>${escapeHtml(value).replace(/\n/g, "<br>")}</td></tr>`
    )
    .join("");
  return (
    '<div style="font-family:Arial,sans-serif;color:#0e0f12"><h1 style="font-size:20px">New Print3Dverse order</h1>' +
    `<table style="border-collapse:collapse">${body}</table></div>`
  );
}
