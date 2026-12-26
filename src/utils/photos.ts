// FormSubmit accepts up to 10MB per email, all attachments together. Staying
// under that leaves room for the rest of the message.
const MAX_TOTAL_MEGABYTES = 9;
export const MAX_PHOTOS = 5;
const ACCEPTED_TYPES = ["image/png", "image/jpeg"];

export const photoAccept = ACCEPTED_TYPES.join(", ");

export const photoRequirements = (maxPhotos: number) => [
  { label: "File types", detail: "JPEG (.jpg) or PNG (.png). HEIC, PDF and other files won't work." },
  {
    label: "Size",
    detail:
      maxPhotos === 1
        ? `up to ${MAX_TOTAL_MEGABYTES} MB.`
        : `up to ${maxPhotos} photos, ${MAX_TOTAL_MEGABYTES} MB in total.`,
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
  const totalBytes = photos.reduce((sum, photo) => sum + photo.size, 0);
  if (totalBytes > MAX_TOTAL_MEGABYTES * 1_000_000) {
    return `These photos are over ${MAX_TOTAL_MEGABYTES} MB in total. Remove one, or choose smaller versions.`;
  }
  return null;
}
