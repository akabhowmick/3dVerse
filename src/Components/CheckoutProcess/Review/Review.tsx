import * as React from "react";
import { Link } from "react-router-dom";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useCartContext } from "../../../providers/CartProvider";
import { useUserContext } from "../../../providers/UserProvider";
import { orderReviewFormId, uploadImagePage } from "../../../utils/config";
import { buildOrderEmail } from "../../../utils/orderEmail";
import { centsToDollarString, type CaptureSummary } from "../../../../shared/pricing";

export default function Review({
  orderSummary,
  orderEmailed,
}: {
  orderSummary: CaptureSummary | null;
  orderEmailed: boolean;
}) {
  const { cartItems, clearCart } = useCartContext();
  const { user, order } = useUserContext();

  // The confirmation email and the totals shown here come from the capture
  // function's authoritative response, never from cart state -- cartItems is
  // only used below for cosmetic details (images, descriptions) that don't
  // affect money.
  const totalDisplay = orderSummary ? centsToDollarString(orderSummary.totalCents) : "0.00";
  const lineItemFor = (skuId: string | undefined) =>
    orderSummary?.items.find((line) => line.id === skuId);

  const addresses = [
    user?.addressLine1 || "",
    user?.city || "",
    user?.state || "",
    user?.country || "",
    user?.zipCode || "",
  ];

  const orderEmail: Record<string, string> = orderSummary
    ? { ...buildOrderEmail({ user, order, cartItems, summary: orderSummary }), _next: uploadImagePage }
    : {};

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.submit(); // Manually submits the form
    clearCart(); // Clears cart only after form submission
  };

  return (
    <React.Fragment>
      <Typography variant="h6" gutterBottom>
        Order summary
      </Typography>
      <List disablePadding>
        {(cartItems || []).map((cartItem) => {
          const lineItem = lineItemFor(cartItem.skuId);
          const priceDisplay = lineItem
            ? centsToDollarString(lineItem.unitPriceCents)
            : cartItem.price.toFixed(2);
          return (
            <ListItem key={cartItem.name} sx={{ py: 1, px: 0 }}>
              <img
                src={cartItem.images?.[0] || ""}
                alt={cartItem.name || "Product image"}
                loading="lazy"
                style={{
                  maxWidth: "60px",
                  margin: "0.5rem",
                  borderRadius: "10px",
                }}
              />
              <ListItemText primary={cartItem.name} secondary={cartItem.desc} />
              <Typography variant="body2" className="num" sx={{ fontSize: "1.05rem" }}>
                ${priceDisplay}
              </Typography>
            </ListItem>
          );
        })}

        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Total (including shipping and taxes)" />
          <Typography variant="subtitle1" className="num" sx={{ fontSize: "1.35rem" }}>
            ${totalDisplay}
          </Typography>
        </ListItem>
      </List>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Shipping
          </Typography>
          <Typography gutterBottom>{`${user?.firstName || ""} ${user?.lastName || ""}`}</Typography>
          <Typography gutterBottom>{addresses.join(", ")}</Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="h6" id="order-number">
            Order Number: #{order}
          </Typography>
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            Please save this number for future reference and for us to use when sending us your
            customizations!!!
          </Typography>
        </Grid>
      </Grid>

      <Box>
        {orderEmailed ? (
          <Button component={Link} to="/upload-image" fullWidth variant="contained" color="primary">
            <Typography>Upload Images and Personalizations!</Typography>
          </Button>
        ) : (
          // Fallback for when the automatic order email didn't go through.
          <form action={orderReviewFormId} method="POST" onSubmit={handleSubmit}>
            <input
              type="text"
              name="_honey"
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            {Object.entries(orderEmail).map(([name, value]) => (
              <input type="hidden" key={name} name={name} value={value} />
            ))}
            <Button fullWidth type="submit" variant="contained" color="primary">
              <Typography>Upload Images and Personalizations!</Typography>
            </Button>
          </form>
        )}
      </Box>
    </React.Fragment>
  );
}
