import type { CaptureSummary } from "../../shared/pricing";
import { centsToDollarString } from "../../shared/pricing";
import type { Product, User } from "../Types/interfaces";
import { orderEmailEndpoint } from "./config";

interface OrderEmailInput {
  user: User;
  order: string;
  cartItems: Product[];
  summary: CaptureSummary;
  photos: File[];
  notes: string;
}

export type OrderEmailResult = "sent" | "sent-without-photos" | "failed";

const photoNames = (photos: File[]) => photos.map((photo) => photo.name).join(", ");

// What was bought and paid comes from the server's capture summary. The cart
// only supplies the customer's personalization text, which isn't priced.
export function buildOrderEmail({
  user,
  order,
  cartItems,
  summary,
  photos,
  notes,
}: OrderEmailInput): Record<string, string> {
  const email: Record<string, string> = {
    _template: "table",
    _subject: `Order Summary for Print3Dverse Order N. - ${order}!`,
    _cc: user.email,
    "Order-Number": order,
    "PayPal-Order-ID": summary.orderId,
    "Customer-Name": `${user.firstName} ${user.lastName}`,
    "Email-Address": user.email,
    "Phone-Number": user.phone,
    "Shipping-Address": [
      user.addressLine1,
      user.city,
      user.state,
      user.country,
      user.zipCode,
    ].join(", "),
    "Total-Cost": `$${centsToDollarString(summary.totalCents)}`,
    // Names every photo so the shop can tell if an attachment went missing.
    Photos: photos.length
      ? `${photos.length} attached: ${photoNames(photos)}`
      : "None added at checkout",
    "Customer-Notes": notes.trim() || "None",
  };

  summary.items.forEach((line, index) => {
    const cartItem = cartItems.find((item) => item.skuId === line.id);
    const customizations = (cartItem?.requiredCustomizations ?? []).map(
      ({ key, value }) => `${key}: ${value}`
    );
    email[`Item ${index + 1}`] = [
      line.name,
      `Quantity: ${line.quantity}`,
      ...customizations,
    ].join("\n");
  });

  return email;
}

async function postOrderEmail(init: RequestInit): Promise<boolean> {
  try {
    const response = await fetch(orderEmailEndpoint, { method: "POST", ...init });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: string | boolean };
    return String(result.success) === "true";
  } catch {
    return false;
  }
}

// Never throws: the customer has already paid, so a failed email must not
// look like a failed order. If the photos can't be sent, the order details
// still go on their own.
export async function sendOrderEmail(
  email: Record<string, string>,
  photos: File[]
): Promise<OrderEmailResult> {
  if (photos.length > 0) {
    const body = new FormData();
    Object.entries(email).forEach(([name, value]) => body.append(name, value));
    photos.forEach((photo, index) => body.append(`Photo-${index + 1}`, photo, photo.name));
    // No Content-Type here: the browser has to add the multipart boundary.
    if (await postOrderEmail({ headers: { Accept: "application/json" }, body })) return "sent";
  }

  const details = photos.length
    ? { ...email, Photos: `Could not be attached. Ask the customer for: ${photoNames(photos)}` }
    : email;
  const sent = await postOrderEmail({
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(details),
  });
  if (!sent) return "failed";
  return photos.length ? "sent-without-photos" : "sent";
}
