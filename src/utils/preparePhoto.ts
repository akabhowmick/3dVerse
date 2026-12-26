// The server accepts about 4.5MB per order, so each of the 5 photos has to
// stay under this. Smaller files are sent untouched.
const MAX_SENT_BYTES = 800_000;
const LONGEST_EDGES = [2400, 1800, 1200];

// Rejects if the browser can't read the image.
export async function preparePhoto(photo: File): Promise<File> {
  if (photo.size <= MAX_SENT_BYTES) return photo;

  const image = await createImageBitmap(photo);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  for (const edge of LONGEST_EDGES) {
    const scale = Math.min(1, edge / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    // JPEG has no transparency; without this a clear background turns black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
    if (blob && blob.size <= MAX_SENT_BYTES) {
      return new File([blob], photo.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
    }
  }
  throw new Error("The photo could not be made small enough.");
}
