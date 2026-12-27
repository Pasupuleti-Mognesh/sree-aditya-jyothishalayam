import { PublicIntro, PublicShell } from "@/components/public-shell";
import { contactDetails, directionsUrl, siteName, whatsappUrl } from "@/data/public-content";

export default function ContactPage() {
  const { phone, additionalPhone, email, address } = contactDetails;
  return <PublicShell><PublicIntro eyebrow="Contact" title="Contact the practice">Find the available contact channels for {siteName}.</PublicIntro>
    <section className="public-section"><div className="public-container public-reading"><h2>Contact details</h2>
      {phone && <p>Phone · <a className="public-text-link" href={`tel:${phone}`}>{phone}</a></p>}
      <p>Additional phone · <a className="public-text-link" href={`tel:${additionalPhone}`}>{additionalPhone}</a></p>
      {email && <p>Email · <a className="public-text-link" href={`mailto:${email}`}>{email}</a></p>}
      <p><a className="public-text-link" href={whatsappUrl}>Message on WhatsApp ↗</a></p>
      <h2>Visit the practice</h2>
      <p>{address}</p>
      <p><a className="public-text-link" href={directionsUrl}>Get directions ↗</a></p>
    </div></section></PublicShell>;
}

