import { useRef } from "react";
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import Swal from "sweetalert2";
import type { Product } from "../../../Types/interfaces";
import type { CaptureSummary } from "../../../../shared/pricing";
const style = { layout: "vertical" };

const GENERIC_PAYMENT_ERROR =
  "We couldn't process your payment. Please try again, or contact us if the problem continues.";

const showPaymentError = (text: string = GENERIC_PAYMENT_ERROR) => {
  Swal.fire({ icon: "error", title: "Payment failed", text });
};

// The script options (client id, currency) are set once on PayPalScriptProvider.
// Resetting them here would load PayPal's script twice, which can leave the
// page with no button.
const ButtonWrapper = ({
  cartItems,
  currency,
  showSpinner,
  onCaptureSuccess,
}: {
  cartItems: Product[];
  currency: string;
  showSpinner: boolean;
  onCaptureSuccess: (summary: CaptureSummary) => void;
}) => {
  const [{ isPending }] = usePayPalScriptReducer();
  // A successful payment moves on and removes this button, which PayPal can
  // report as an error. That must not tell a paid customer their payment failed.
  const isPaid = useRef(false);

  return (
    <>
      {showSpinner && isPending && <div className="spinner" />}
      <PayPalButtons
        style={{ layout: "horizontal" }}
        disabled={false}
        forceReRender={[currency, style]}
        fundingSource={undefined}
        createOrder={async () => {
          const items = cartItems
            .filter((item): item is Product & { skuId: string } => typeof item.skuId === "string")
            .map((item) => ({ id: item.skuId, quantity: item.quantity }));

          let response: Response;
          try {
            response = await fetch("/.netlify/functions/create-paypal-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ items }),
            });
          } catch {
            showPaymentError("We couldn't reach the payment server. Please check your connection and try again.");
            throw new Error("create-order-network-error");
          }

          if (!response.ok) {
            showPaymentError();
            throw new Error("create-order-failed");
          }

          const data = (await response.json()) as { orderId: string };
          return data.orderId;
        }}
        onApprove={async (data) => {
          let response: Response;
          try {
            response = await fetch("/.netlify/functions/capture-paypal-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: data.orderID }),
            });
          } catch {
            showPaymentError("We couldn't reach the payment server. Please check your connection and try again.");
            return;
          }

          if (!response.ok) {
            showPaymentError();
            return;
          }

          const summary = (await response.json()) as CaptureSummary;
          isPaid.current = true;
          onCaptureSuccess(summary);
        }}
        onCancel={() => {
          Swal.fire({
            icon: "info",
            title: "Payment cancelled",
            text: "Your payment was cancelled. No charge was made.",
          });
        }}
        onError={() => {
          if (isPaid.current) return;
          showPaymentError();
        }}
      />
    </>
  );
};

export default ButtonWrapper;
