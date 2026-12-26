// The separate upload page posts one photo to FormSubmit, which allows 10MB
// per email. Checkout shrinks large photos before sending them.
const MAX_MEGABYTES = 9;
export const MAX_PHOTOS = 5;
const ACCEPTED_TYPES = ["image/png", "image/jpeg"];

export const photoAccept = ACCEPTED_TYPES.join(", ");

export const photoRequirements = (maxPhotos: number) => [
  { label: "File types", detail: "JPEG (.jpg) or PNG (.png). HEIC, PDF and other files won't work." },
  {
    label: "Size",
    detail:
      maxPhotos === 1
        ? `up to ${MAX_MEGABYTES} MB.`
        : `up to ${maxPhotos} photos, ${MAX_MEGABYTES} MB each.`,
  },
  { label: "Best results", detail: "clear, high-resolution photos, centered and in focus." },
];

export function photoProblem(photos: File[]): string | null {
  if (photos.some((photo) => !ACCEPTED_TYPES.includes(photo.type))) {
    return "Photos need to be PNG or JPEG files. Please choose a different file, or save it as a JPEG first.";
  }
  if (photos.length > MAX_PHOTOS) {
    return `You can add up to ${MAX_PHOTOS} photos here.`;
  }
  if (photos.some((photo) => photo.size > MAX_MEGABYTES * 1_000_000)) {
    return `Each photo can be up to ${MAX_MEGABYTES} MB. Please choose a smaller version.`;
  }
  return null;
}
