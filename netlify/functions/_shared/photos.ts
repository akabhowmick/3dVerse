// Goes by the file's own first bytes, since its name and type can say anything.
export function isPhoto(bytes: Buffer): boolean {
  const signature = bytes.subarray(0, 4).toString("hex");
  return signature.startsWith("ffd8ff") || signature === "89504e47";
}
