import { AdminPublisher } from "@/components/admin-publisher";
import { PublicIntro, PublicShell } from "@/components/public-shell";

export default function AdminPage() {
  return <PublicShell><PublicIntro eyebrow="Owner publishing" title="Admin publishing desk">Sign in to create a text, photo or video post for the Recent Updates page.</PublicIntro>
    <section className="public-section"><div className="public-container admin-page-content">
      <p className="public-card admin-local-note">This owner page is separate from the public GitHub Pages site. Hosted publishing requires the private admin password.</p>
      <AdminPublisher />
    </div></section>
  </PublicShell>;
}
