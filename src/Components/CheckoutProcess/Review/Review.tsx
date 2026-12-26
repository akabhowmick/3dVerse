import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Button from "@mui/material/Button";
import { Link } from "react-router-dom";
import { useUserContext } from "../../../providers/UserProvider";
import { companyEmail, orderReviewFormId, uploadImagePage } from "../../../utils/config";
import type { OrderEmailResult } from "../../../utils/orderEmail";
import { centsToDollarString, type CaptureSummary } from "../../../../shared/pricing";

export interface PaidOrder {
  summary: CaptureSummary;
  email: Record<string, string>;
  photoCount: number;
  emailStatus: OrderEmailResult | "sending";
}

export default function Review({ paidOrder }: { paidOrder: PaidOrder }) {
  const { user, order } = useUserContext();
  const { summary, email, photoCount, emailStatus } = paidOrder;
  const orderQuery = `?order=${encodeURIComponent(order)}`;
  // Only once the team has the order. Before that, leaving the page would lose it.
  const delivered = emailStatus === "sent" || emailStatus === "sent-without-photos";

  return (
    <>
      <Typography variant="h5" component="h2" gutterBottom>
        Order confirmed
      </Typography>

      <div role="status">
        {emailStatus === "sending" && (
          <p>
            Your payment went through. We&rsquo;re sending your order to our team now, so please
            keep this page open for a moment.
          </p>
        )}
        {emailStatus === "sent" && (
          <p>
            Thank you! Your {photoCount > 0 ? "order and photos are" : "order is"} with our team, and
            a copy is on its way to {user.email}.
            {photoCount === 0 && (
              <>
                {" "}
                When your photos are ready, email them to {companyEmail} or{" "}
                <Link to={`/upload-image${orderQuery}`}>upload them here</Link>.
              </>
            )}
          </p>
        )}
        {emailStatus === "sent-without-photos" && (
          <p>
            Thank you! Our team has your order, but your photos didn&rsquo;t go through. Please send
            them again so we can start your design.
          </p>
        )}
        {emailStatus === "failed" && (
          <p>
            Your payment went through, but we couldn&rsquo;t send your order details to our team.
            Please send them with the button below.
          </p>
        )}
      </div>

      {emailStatus === "sent-without-photos" && (
        <Button
          component={Link}
          to={`/upload-image${orderQuery}`}
          fullWidth
          variant="contained"
          color="primary"
        >
          Upload your photos
        </Button>
      )}
      {emailStatus === "failed" && (
        <form action={orderReviewFormId} method="POST">
          <input
            type="text"
            name="_honey"
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          {Object.entries({
            ...email,
            ...(photoCount > 0 && { Photos: "Not sent yet. The customer was asked to upload them." }),
            _next: `${uploadImagePage}${orderQuery}`,
          }).map(([name, value]) => (
            <input type="hidden" key={name} name={name} value={value} />
          ))}
          <Button fullWidth type="submit" variant="contained" color="primary">
            Send my order details
          </Button>
        </form>
      )}

      {delivered && (
        <>
          <Typography variant="h6" component="h3" sx={{ mt: 2 }}>
            What happens next
          </Typography>
          <ol>
            <li>We look over your order and photos.</li>
            <li>We send you a rendering or mock-up to approve.</li>
            <li>
              Once you approve it, we make your piece and ship it. See{" "}
              <Link to="/shipping-returns">production times</Link>.
            </li>
          </ol>
        </>
      )}

      {/* What was bought and paid comes from the capture function's response. */}
      <List disablePadding>
        {summary.items.map((line) => (
          <ListItem key={line.id} sx={{ py: 1, px: 0 }}>
            <ListItemText primary={line.name} secondary={`Quantity: ${line.quantity}`} />
            <Typography variant="body2" className="num" sx={{ fontSize: "1.05rem" }}>
              ${centsToDollarString(line.lineTotalCents)}
            </Typography>
          </ListItem>
        ))}
        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Total (including shipping and taxes)" />
          <Typography variant="subtitle1" className="num" sx={{ fontSize: "1.35rem" }}>
            ${centsToDollarString(summary.totalCents)}
          </Typography>
        </ListItem>
      </List>

      <Typography variant="h6" component="h3" sx={{ mt: 2 }}>
        Shipping to
      </Typography>
      <p>
        {email["Customer-Name"]}
        <br />
        {email["Shipping-Address"]}
      </p>
      <p className="checkout-order-number">Order number: {order}</p>
      {delivered && (
        <Button component={Link} to="/" fullWidth variant="outlined" color="primary">
          Back to shop
        </Button>
      )}
    </>
  );
}
