import type { CaptureSummary } from "../../shared/pricing";
import { centsToDollarString } from "../../shared/pricing";
import type { Product, User } from "../Types/interfaces";
import { orderEmailEndpoint } from "./config";

interface OrderEmailInput {
  user: User;
  order: string;
  cartItems: Product[];
  summary: CaptureSummary;
}

// What was bought and paid comes from the server's capture summary. The cart
// only supplies the customer's personalization text, which isn't priced.
export function buildOrderEmail({
  user,
  order,
  cartItems,
  summary,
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

// Resolves to false rather than throwing: the customer has already paid, so
// a failed email must never look like a failed order. The review step falls
// back to a regular form submission.
export async function sendOrderEmail(email: Record<string, string>): Promise<boolean> {
  try {
    const response = await fetch(orderEmailEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(email),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: string | boolean };
    return String(result.success) === "true";
  } catch {
    return false;
  }
}
