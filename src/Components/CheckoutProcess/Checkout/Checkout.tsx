import * as React from "react";
import "./Checkout.css";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";

import { Shipping } from "../Shipping/Shipping";
import { Photos } from "../Photos/Photos";
import { Payment } from "../Payment/Payment";
import Review, { type PaidOrder } from "../Review/Review";
import type { CaptureSummary } from "../../../../shared/pricing";
import { useCartContext } from "../../../providers/CartProvider";
import { useUserContext } from "../../../providers/UserProvider";
import { buildOrderEmail, sendOrderEmail } from "../../../utils/orderEmail";
import { PageHero } from "../../PageHero/PageHero";

const steps = ["Shipping address", "Your photos", "Payment", "Confirmation"];

export default function Checkout() {
  const [activeStep, setActiveStep] = React.useState(0);
  const [photos, setPhotos] = React.useState<File[]>([]);
  const [notes, setNotes] = React.useState("");
  // Set once, from what the server actually captured, never from cart state.
  const [paidOrder, setPaidOrder] = React.useState<PaidOrder | null>(null);
  const { cartItems, clearCart } = useCartContext();
  const { user, order } = useUserContext();

  // Emails the shop the moment payment is captured, so an order is never
  // lost because the customer closed the tab.
  const handleCaptureSuccess = async (summary: CaptureSummary) => {
    const email = buildOrderEmail({ user, order, cartItems, summary, photos, notes });
    const paid = { summary, email, photoCount: photos.length };
    setPaidOrder({ ...paid, emailStatus: "sending" });
    clearCart();
    setPaidOrder({ ...paid, emailStatus: await sendOrderEmail(email, photos) });
  };

  const currentStep = paidOrder ? 3 : activeStep;

  return (
    <>
      <PageHero kicker="Almost there" title="Checkout" />
      <Container component="div" maxWidth="sm" sx={{ mb: 4 }} id="checkout-container">
        <Paper variant="outlined" sx={{ my: { xs: 3, md: 5 }, p: { xs: 2, md: 4 } }}>
          <Stepper id="check-out-stepper" activeStep={currentStep} sx={{ pt: 1, pb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {currentStep === 0 && <Shipping handleNext={() => setActiveStep(1)} />}
          {currentStep === 1 && (
            <Photos
              photos={photos}
              notes={notes}
              onPhotosChange={setPhotos}
              onNotesChange={setNotes}
              handleNext={() => setActiveStep(2)}
            />
          )}
          {currentStep === 2 && (
            <Payment handleBack={() => setActiveStep(1)} onCaptureSuccess={handleCaptureSuccess} />
          )}
          {paidOrder && <Review paidOrder={paidOrder} />}
        </Paper>
      </Container>
    </>
  );
}
