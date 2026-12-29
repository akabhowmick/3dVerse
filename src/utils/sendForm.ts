// Posts the contact or upload form to our own function, which emails the shop.
export async function sendForm(body: FormData): Promise<boolean> {
  try {
    // No Content-Type here: the browser has to add the multipart boundary.
    const response = await fetch("/api/send-form", { method: "POST", body });
    return response.ok;
  } catch {
    return false;
  }
}
