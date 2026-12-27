"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export const SELECT_BOOKING_SERVICE = "celestial:select-booking-service";

export function BookingLink({ children, className, inPage = false, serviceId }: {
  children: ReactNode;
  className?: string;
  inPage?: boolean;
  serviceId?: string;
}) {
  const href = inPage ? "#book" : serviceId ? `/book?service=${encodeURIComponent(serviceId)}` : "/book";
  return (
    <Link className={className} href={href} onClick={() => {
      if (inPage && serviceId) {
        window.dispatchEvent(new CustomEvent(SELECT_BOOKING_SERVICE, { detail: serviceId }));
      }
    }}>
      {children}
    </Link>
  );
}
