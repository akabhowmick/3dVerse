import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import ButtonWrapper from "./ButtonWrapper.js";
import { useCartContext } from "../../../providers/CartProvider.js";
import { Button } from "@mui/material";
import { paypalClientId } from "../../../utils/config";
import "../Checkout/Checkout.css";
import type { CaptureSummary } from "../../../../shared/pricing";

export const Payment = ({
  handleBack,
  onCaptureSuccess,
}: {
  handleBack: () => void;
  onCaptureSuccess: (summary: CaptureSummary) => void;
}) => {
  const { cartItems, finalTotal } = useCartContext();
  const currency = "USD";

  return (
    <div>
      <div className="payment-info">
        <h2 className="page-title">Payment</h2>
        <p className="payment-estimated-total">Estimated total: ${finalTotal.toFixed(2)}</p>
        <div className="paypal-buttons">
          <h3>Complete the payment!</h3>
          <p className="policy-note">
            By paying, you agree to our <a href="/terms">Terms of Service</a> and{" "}
            <a href="/shipping-returns">Shipping &amp; Returns</a> policy. Custom pieces can&rsquo;t
            be returned, but production defects are replaced free. See our{" "}
            <a href="/privacy">Privacy Policy</a> for how we use your information.
          </p>
          <PayPalScriptProvider
            options={{
              clientId: paypalClientId,
              components: "buttons",
              currency: "USD",
            }}
          >
            <ButtonWrapper
              cartItems={cartItems}
              currency={currency}
              showSpinner={true}
              onCaptureSuccess={onCaptureSuccess}
            />
          </PayPalScriptProvider>
        </div>
      </div>
      <Button fullWidth variant="outlined" color="primary" onClick={handleBack}>
        Back to photos
      </Button>
    </div>
  );
};
