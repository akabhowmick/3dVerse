import { z } from "zod";
import { isPhoto } from "./_shared/photos";

const SHOP_EMAIL = "print3dverse@gmail.com";
const FROM = "Print3Dverse Website <orders@print3dverse.com>";

const jsonResponse = (status: number, body: unknown, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const line = (max: number) => z.string().trim().min(1).max(max);
const FieldsSchema = z.object({
  form: z.enum(["contact", "upload"]),
  from_name: line(100),
  reply_to: z.email().max(200),
  phone_number: line(40),
  message: line(5000),
  design_of_interest: z.string().max(100).optional(),
  order_number: z.string().max(80).optional(),
});

const LABELS = {
  from_name: "Name",
  reply_to: "Email",
  phone_number: "Phone",
  order_number: "Order number",
  design_of_interest: "Interested in",
  message: "Message",
} as const;

const SUBJECTS = {
  contact: "Inquiry for Print3Dverse",
  upload: "Customization for Print3Dverse order",
};

// Sends the contact and photo upload forms to the shop. Anyone can post here, so
// mail only ever goes to the shop's own inbox, never to the address typed in.
export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." }, { Allow: "POST" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("send-form: RESEND_API_KEY is not set");
    return jsonResponse(503, { error: "Email is not set up." });
  }

  const request = await readRequest(req);
  if (!request) return jsonResponse(400, { error: "Invalid request." });
  // Only a bot fills in the hidden field. Tell it nothing.
  if (request === "spam") return jsonResponse(200, { success: true });
  const { fields, attachments } = request;

  const rows = (Object.keys(LABELS) as Array<keyof typeof LABELS>)
    .filter((key) => fields[key])
    .map((key): [string, string] => [LABELS[key], fields[key]!]);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [SHOP_EMAIL],
        reply_to: [fields.reply_to],
        subject: `${SUBJECTS[fields.form]} from ${fields.from_name.replace(/\s+/g, " ")}`,
        text: rows.map(([name, value]) => `${name}: ${value}`).join("\n"),
        attachments,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("send-form: Resend refused", response.status);
      return jsonResponse(502, { error: "Unable to send the message." });
    }
    return jsonResponse(200, { success: true });
  } catch (error) {
    console.error("send-form: failed", error);
    return jsonResponse(502, { error: "Unable to send the message." });
  }
};

async function readRequest(req: Request) {
  try {
    const form = await req.formData();
    if (form.get("_honey")) return "spam" as const;

    const text = [...form.entries()].filter(([, value]) => typeof value === "string");
    const fields = FieldsSchema.parse(Object.fromEntries(text));

    const attachments = [];
    for (const photo of form.getAll("photo")) {
      if (typeof photo === "string" || attachments.length) return null;
      const bytes = Buffer.from(await photo.arrayBuffer());
      if (!isPhoto(bytes)) return null;
      attachments.push({
        filename: photo.name.replace(/[^\w. -]/g, "_").slice(-100),
        content: bytes.toString("base64"),
      });
    }
    return { fields, attachments };
  } catch {
    return null;
  }
}

// A custom path is required for rate limiting. It keeps a script from using up
// the daily Resend allowance that order emails also depend on.
export const config = {
  path: "/api/send-form",
  rateLimit: { windowLimit: 3, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
