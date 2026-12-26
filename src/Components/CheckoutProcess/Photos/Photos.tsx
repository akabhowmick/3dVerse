import { ChangeEvent, useState } from "react";
import { Button, Typography } from "@mui/material";
import "../../../Pages/ContactUs/Contact.css";
import { companyEmail } from "../../../utils/config";
import { PhotoRequirements } from "../../PhotoRequirements/PhotoRequirements";
import { preparePhoto } from "../../../utils/preparePhoto";
import { MAX_PHOTOS, photoAccept, photoProblem } from "../../../utils/photos";

export const Photos = ({
  photos,
  notes,
  onPhotosChange,
  onNotesChange,
  handleNext,
}: {
  photos: File[];
  notes: string;
  onPhotosChange: (photos: File[]) => void;
  onNotesChange: (notes: string) => void;
  handleNext: () => void;
}) => {
  const [problem, setProblem] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  // New picks are added to the earlier ones; a pick that breaks a limit is
  // refused whole, so what's listed is always safe to send.
  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    const nextProblem = photoProblem([...photos, ...picked]);
    setProblem(nextProblem);
    if (nextProblem) return;

    setIsPreparing(true);
    try {
      onPhotosChange([...photos, ...(await Promise.all(picked.map(preparePhoto)))]);
    } catch {
      setProblem("We couldn't read that photo. Please try a different file.");
    }
    setIsPreparing(false);
  };

  const removePhoto = (index: number) => {
    setProblem(null);
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="checkout-photos">
      <Typography variant="h6" component="h2">
        Your photos
      </Typography>
      <p>
        Add photos of the house, or your logo, and we&rsquo;ll send them to our designers with your
        order. You&rsquo;ll approve a rendering before we print anything.
      </p>

      <div className="field">
        <label htmlFor="checkout-photos">Photos or logo (optional)</label>
        <PhotoRequirements id="checkout-photos-hint" maxPhotos={MAX_PHOTOS} />
        <input
          id="checkout-photos"
          className="file-input"
          type="file"
          accept={photoAccept}
          multiple
          disabled={isPreparing}
          aria-describedby="checkout-photos-hint"
          onChange={handleFiles}
        />
        <p className="file-input-hint">
          No photo yet? You can still order and email it to {companyEmail} later.
        </p>
      </div>

      {problem && (
        <p className="checkout-photos-problem" role="alert">
          {problem}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="checkout-photos-list" aria-label="Photos added">
          {photos.map((photo, index) => (
            <li key={`${photo.name}-${index}`}>
              <span>{photo.name}</span>
              <button type="button" className="cart-line-remove" onClick={() => removePhoto(index)}>
                Remove<span className="visually-hidden"> {photo.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="field">
        <label htmlFor="checkout-notes">Notes for our designers (optional)</label>
        <textarea
          id="checkout-notes"
          className="field-input"
          placeholder="Colors, lettering, anything we should know"
          value={notes}
          onChange={(event) => onNotesChange(event.target.value)}
        />
      </div>

      <Button
        fullWidth
        variant="contained"
        color="primary"
        disabled={isPreparing}
        onClick={handleNext}
      >
        {isPreparing
          ? "Adding your photos…"
          : photos.length > 0
            ? "Continue to payment"
            : "Continue without photos"}
      </Button>
    </div>
  );
};
