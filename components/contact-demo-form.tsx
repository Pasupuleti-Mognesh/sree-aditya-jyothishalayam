"use client";

import { useState, type FormEvent } from "react";

export function ContactDemoForm() {
  const [sent, setSent] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }
  if (sent) return <section aria-live="polite" className="glass booking-panel confirmation-panel"><p className="eyebrow">Local demo only</p><h2>Your message preview is ready</h2><p className="confirmation-copy">No message was sent or saved. Connect a secure contact service in a later phase.</p><button className="button-white confirmation-reset" onClick={() => setSent(false)} type="button">Write another message</button></section>;
  return <form className="glass booking-panel contact-form" onSubmit={submit}>
    <p className="booking-demo-label">CONTACT · LOCAL PREVIEW ONLY</p>
    <label className="field-group"><span>Your name</span><input autoComplete="name" maxLength={100} required /></label>
    <label className="field-group"><span>Email address</span><input autoComplete="email" maxLength={200} required type="email" /></label>
    <label className="field-group"><span>What would you like to ask?</span><textarea maxLength={1500} required rows={5} /></label>
    <button className="button-white booking-submit" type="submit">Preview message</button>
    <p className="booking-disclaimer">This prototype has no email or external contact connection. Your message is not transmitted.</p>
  </form>;
}
