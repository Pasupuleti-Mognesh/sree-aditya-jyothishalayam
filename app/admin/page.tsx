import { AdminPublisher } from "@/components/admin-publisher";
import { PublicIntro, PublicShell } from "@/components/public-shell";

export default function AdminPage() {
  return <PublicShell><PublicIntro eyebrow="Owner publishing" title="Admin publishing desk">Create a text, photo or video post for the Recent Updates page.</PublicIntro>
    <section className="public-section"><div className="public-container admin-page-content">
      <p className="public-card admin-local-note">This publishing desk is available only while the development website is running on this computer. It is not part of the public GitHub Pages build.</p>
      <AdminPublisher />
    </div></section>
  </PublicShell>;
}
