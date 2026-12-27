"use client";

import { useState } from "react";
import { testimonials } from "@/data/public-content";

export function TestimonialSection() {
  const [index, setIndex] = useState(0);
  const review = testimonials[index];
  return <div className="testimonial-section">
    <div className="public-section-heading"><p className="public-kicker">Community</p><h2>Client perspectives</h2><span className="public-ornament" aria-hidden="true">— ✧ —</span></div>
    {review ? <div className="testimonial-card" aria-live="polite">
      <span className="quote-mark" aria-hidden="true">“</span>
      <blockquote>{review.quote}</blockquote><p>{review.name}{review.location ? ` · ${review.location}` : ""}</p>
      {testimonials.length > 1 && <div className="testimonial-controls">
        <button type="button" aria-label="Previous testimonial" onClick={() => setIndex((index + testimonials.length - 1) % testimonials.length)}>←</button>
        <span>{index + 1} / {testimonials.length}</span>
        <button type="button" aria-label="Next testimonial" onClick={() => setIndex((index + 1) % testimonials.length)}>→</button>
      </div>}
    </div> : <div className="testimonial-card"><span className="quote-mark" aria-hidden="true">“</span><p>Client stories will appear here when approved testimonials are available.</p></div>}
  </div>;
}

