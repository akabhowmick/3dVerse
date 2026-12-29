import "../ContactUs/Contact.css";
import { useState, type FormEvent } from "react";
import { companyEmail } from "../../utils/config";
import { useNavigate, useSearchParams } from "react-router-dom";
import { preparePhoto } from "../../utils/preparePhoto";
import { sendForm } from "../../utils/sendForm";
import { useUserContext } from "../../providers/UserProvider";
import { PageHero } from "../../Components/PageHero/PageHero";
import { PhotoRequirements } from "../../Components/PhotoRequirements/PhotoRequirements";
import { photoAccept, photoProblem } from "../../utils/photos";
import { fullDetailedDetails } from "../../utils/HelpfulText";

const photoGuidelines =
  fullDetailedDetails.find((group) => group.title === "Photo guidelines")?.items ?? [];

export const UploadImageForm = () => {
  const [searchParams] = useSearchParams();
  const { user } = useUserContext();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    body.set("form", "upload");
    setStatus("sending");
    try {
      const photo = body.get("photo") as File;
      body.set("photo", await preparePhoto(photo), photo.name);
      if (await sendForm(body)) return navigate("/thanks");
    } catch {
      // The photo couldn't be read or shrunk.
    }
    setStatus("failed");
  };

  // Customers arriving from their order confirmation don't retype anything.
  const knownValues: Record<string, string> = {
    from_name: `${user.firstName} ${user.lastName}`.trim(),
    reply_to: user.email,
    phone_number: user.phone,
    order_number: searchParams.get("order") ?? "",
  };

  const contactFormInput: {
    name: string;
    label: string;
    type: string;
    autoComplete: string;
    inputMode?: "email" | "tel";
  }[] = [
    { name: "Name", label: "from_name", type: "text", autoComplete: "name" },
    { name: "Email", label: "reply_to", type: "email", autoComplete: "email", inputMode: "email" },
    {
      name: "Phone Number",
      label: "phone_number",
      type: "tel",
      autoComplete: "tel",
      inputMode: "tel",
    },
    { name: "Order Number", label: "order_number", type: "text", autoComplete: "off" },
  ];

  const contactFormInputs = contactFormInput.map(({ name, label, type, autoComplete, inputMode }) => {
    return (
      <div key={name} className="field">
        <label htmlFor={label}>{name}</label>
        <input
          className="field-input"
          id={label}
          name={label}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          defaultValue={knownValues[label]}
          placeholder={`Your ${name.toLowerCase()}`}
          required
        />
      </div>
    );
  });

  return (
    <>
      <PageHero
        kicker="Customize your order"
        title="Send us your photos"
        lead="Upload a photo or logo and our designers will build a rendering for you to approve before anything is printed."
      />
      <div className="section form-layout">
        <aside className="form-aside">
          <h2 className="form-aside-title">Photo guidelines</h2>
          <ul className="form-aside-list">
            {photoGuidelines.map((guideline) => (
              <li key={guideline}>{guideline}</li>
            ))}
          </ul>
          <p className="form-aside-label">Prefer email?</p>
          <p>
            <a href="mailto:print3Dverse@gmail.com">print3Dverse@gmail.com</a>
          </p>
        </aside>

        <form className="form-card" onSubmit={handleSubmit}>
          <input
            type="text"
            name="_honey"
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <div className="form-grid">
            {contactFormInputs}
            <div className="field form-grid-full">
              <label htmlFor="message">Message</label>
              <textarea
                className="field-input"
                id="message"
                name="message"
                placeholder="Colors, lettering, anything we should know"
                required
              />
            </div>
            <div className="field form-grid-full">
              <label htmlFor="Image-for-Customization">Image for customization</label>
              <PhotoRequirements id="image-hint" maxPhotos={1} />
              <input
                id="Image-for-Customization"
                className="file-input"
                type="file"
                name="photo"
                accept={photoAccept}
                aria-describedby="image-hint"
                onChange={(event) => {
                  const input = event.target;
                  input.setCustomValidity(photoProblem(Array.from(input.files ?? [])) ?? "");
                  input.reportValidity();
                }}
                required
              />
            </div>
          </div>
          <button
            id="contact-submit-btn"
            type="submit"
            className="btn-primary form-submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Submit to our designers"}
          </button>
          {status === "failed" && (
            <p role="alert">
              Sorry, that didn&rsquo;t send. Please try again, or email{" "}
              <a href={`mailto:${companyEmail}`}>{companyEmail}</a>.
            </p>
          )}
          <p className="policy-note">
            We&rsquo;ll only use these details and your photos to work on your order. See our{" "}
            <a href="/privacy">Privacy Policy</a>.
          </p>
        </form>
      </div>
    </>
  );
};
