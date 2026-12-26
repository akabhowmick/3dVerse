// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { calculateOrderTotal } from "../shared/pricing";
import Checkout from "../src/Components/CheckoutProcess/Checkout/Checkout";
import { UploadImageForm } from "../src/Pages/UploadImage/UploadImage";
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
  Payment: ({ onCaptureSuccess }: { onCaptureSuccess: (summary: unknown) => void }) => (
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
  ),
}));

const CART_KEY = "3dPrintVerseCart";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const stubEmail = (...accepted: boolean[]) => {
  const bodies: BodyInit[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    bodies.push(init.body as BodyInit);
    const success = accepted[bodies.length - 1];
    return new Response(JSON.stringify({ success: String(success) }));
  });
  return bodies;
};

const startCheckout = () => {
  localStorage.setItem(CART_KEY, JSON.stringify([{ id: 3, skuId: "3", quantity: 1 }]));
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
};

const addPhoto = (file = new File(["front"], "front.jpg", { type: "image/jpeg" })) =>
  fireEvent.change(screen.getByLabelText(/photos or logo/i), { target: { files: [file] } });

const pay = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /^continue/i }));
  fireEvent.click(screen.getByText("pay"));
};

test("photos chosen before paying are sent with the order, with no further clicks", async () => {
  const bodies = stubEmail(true);
  startCheckout();
  addPhoto();
  await screen.findByRole("button", { name: /remove/i });
  await pay();

  await screen.findByRole("heading", { name: /order confirmed/i });
  expect(bodies).toHaveLength(1);
  expect(((bodies[0] as FormData).get("photos") as File).name).toBe("front.jpg");
});

test("a photo that can't be sent is refused before payment", async () => {
  startCheckout();
  addPhoto(new File(["x"], "plans.pdf", { type: "application/pdf" }));

  expect((await screen.findByRole("alert")).textContent).toMatch(/PNG or JPEG/);
  expect(screen.queryByText("front.jpg")).toBeNull();
});

test("customers see the allowed file types and sizes before choosing a photo", () => {
  startCheckout();

  const input = screen.getByLabelText(/photos or logo/i);
  const rules = document.getElementById(input.getAttribute("aria-describedby") ?? "");
  expect(rules?.textContent).toMatch(/JPEG.*PNG/);
  expect(rules?.textContent).toMatch(/9 MB/);
  expect(rules?.textContent).toMatch(/5 photos/);
});

test("the cart is emptied once the order is paid", async () => {
  stubEmail(true);
  startCheckout();
  await pay();

  await screen.findByRole("heading", { name: /order confirmed/i });
  expect(localStorage.getItem(CART_KEY)).toBeNull();
  expect(screen.getByText("Business Card Holder")).toBeTruthy();
});

test("if the photos fail to send, the customer gets an upload link that knows the order", async () => {
  stubEmail(false, true);
  startCheckout();
  addPhoto();
  await screen.findByRole("button", { name: /remove/i });
  await pay();

  const link = await screen.findByRole("link", { name: /upload your photos/i });
  expect(link.getAttribute("href")).toMatch(/^\/upload-image\?order=[0-9a-f-]{36}$/);
});

test("if every email fails, the customer can still send the order details", async () => {
  stubEmail(false, false);
  startCheckout();
  await pay();

  await waitFor(() => screen.getByRole("button", { name: /send my order details/i }));
  const field = document.querySelector<HTMLInputElement>('input[name="PayPal-Order-ID"]');
  expect(field?.value).toBe("PAYPAL-1");
});

test("the upload page refuses a photo that is too large to send", () => {
  render(
    <MemoryRouter>
      <UserProvider>
        <UploadImageForm />
      </UserProvider>
    </MemoryRouter>
  );
  const big = new File(["x"], "big.jpg", { type: "image/jpeg" });
  Object.defineProperty(big, "size", { value: 12_000_000 });
  const input = screen.getByLabelText(/image for customization/i) as HTMLInputElement;
  fireEvent.change(input, { target: { files: [big] } });

  expect(input.validationMessage).toMatch(/9 MB/);
});

test("the upload page fills in the order number from the link", () => {
  render(
    <MemoryRouter initialEntries={["/upload-image?order=ORDER-1"]}>
      <UserProvider>
        <UploadImageForm />
      </UserProvider>
    </MemoryRouter>
  );

  expect((screen.getByLabelText("Order Number") as HTMLInputElement).value).toBe("ORDER-1");
});
