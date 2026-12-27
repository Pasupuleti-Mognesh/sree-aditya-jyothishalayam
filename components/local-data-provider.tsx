"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createBookingRecord,
  createDemoData,
  isLocalData,
  LEGACY_STORAGE_KEY,
  loadStoredLocalData,
  migrateLocalData,
  rescheduleBookingRecord,
  saveReportForBooking,
  STORAGE_KEY,
  updateBookingStatus,
  type NewBookingInput,
} from "@/data/demo-data";
import type {
  Availability,
  Booking,
  ConsultantProfile,
  LocalData,
  Service,
} from "@/types/domain";

type LocalDataContextValue = {
  data: LocalData;
  ready: boolean;
  storageIssue: string;
  resetDemoData: () => void;
  setActiveCustomer: (customerId: string) => void;
  updateProfile: (profile: ConsultantProfile) => void;
  saveService: (service: Service) => void;
  saveAvailability: (availability: Availability) => void;
  createBooking: (booking: NewBookingInput) => { ok: true; booking: Booking } | { ok: false; reason: string };
  cancelBooking: (bookingId: string) => void;
  setBookingStatus: (bookingId: string, status: Booking["status"]) => void;
  rescheduleBooking: (bookingId: string, date: string, time: string) => { ok: boolean; reason?: string };
  saveNote: (bookingId: string, text: string) => void;
  saveReport: (bookingId: string, title: string, body: string, published: boolean) => void;
  toggleReview: (reviewId: string) => void;
};

const LocalDataContext = createContext<LocalDataContextValue | null>(null);

function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function LocalDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LocalData>(() => createDemoData());
  const [ready, setReady] = useState(false);
  const [storageIssue, setStorageIssue] = useState("");
  const currentData = useRef(data);

  const write = useCallback((next: LocalData) => {
    currentData.current = next;
    setData(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageIssue("");
      return true;
    } catch {
      setStorageIssue("This browser could not save the local demo data. Changes may be lost when this tab closes.");
      return false;
    }
  }, []);

  useEffect(() => {
    try {
      const loaded = loadStoredLocalData(
        window.localStorage.getItem(STORAGE_KEY),
        window.localStorage.getItem(LEGACY_STORAGE_KEY),
      );
      let issue = loaded.storageIssue;
      if (loaded.migratedFromLegacy && loaded.persistMigration) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded.data));
        } catch {
          issue = "Older demo data was loaded for this visit, but the upgraded copy could not be saved. The original remains available in browser storage.";
        }
      }
      if (loaded.source !== "fresh") {
        currentData.current = loaded.data;
        // Browser storage is intentionally loaded after the first SSR-safe render.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData(loaded.data);
      }
      if (issue) setStorageIssue(issue);
    } catch {
      setStorageIssue("Saved demo data could not be read. The page is showing fresh sample data; use Reset demo data to replace the saved copy.");
    }
    setReady(true);

    function syncStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = migrateLocalData(JSON.parse(event.newValue));
        if (parsed && isLocalData(parsed)) {
          currentData.current = parsed;
          setData(parsed);
        }
      } catch {
        setStorageIssue("Another tab wrote unreadable demo data. Reset the demo data to return to a known state.");
      }
    }
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);

  const resetDemoData = useCallback(() => {
    if (!write(createDemoData())) return;
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      setStorageIssue("Starter data was restored, but the older saved copy could not be removed from browser storage.");
    }
  }, [write]);
  const setActiveCustomer = useCallback((customerId: string) => {
    const base = currentData.current;
    if (!base.customers.some((customer) => customer.id === customerId)) return;
    write({ ...base, activeCustomerId: customerId });
  }, [write]);
  const updateProfile = useCallback((profile: ConsultantProfile) => {
    write({ ...currentData.current, consultant: profile });
  }, [write]);
  const saveService = useCallback((service: Service) => {
    const old = currentData.current.services;
    const found = old.some((item) => item.id === service.id);
    write({ ...currentData.current, services: found ? old.map((item) => item.id === service.id ? service : item) : [...old, service] });
  }, [write]);
  const saveAvailability = useCallback((availability: Availability) => {
    write({ ...currentData.current, availability });
  }, [write]);

  const createBooking = useCallback((input: NewBookingInput) => {
    const result = createBookingRecord(currentData.current, input);
    if (!result.ok) return result;
    write(result.data);
    return { ok: true as const, booking: result.booking };
  }, [write]);

  const cancelBooking = useCallback((bookingId: string) => {
    write(updateBookingStatus(currentData.current, bookingId, "cancelled"));
  }, [write]);
  const setBookingStatus = useCallback((bookingId: string, status: Booking["status"]) => {
    write(updateBookingStatus(currentData.current, bookingId, status));
  }, [write]);
  const rescheduleBooking = useCallback((bookingId: string, date: string, time: string) => {
    const result = rescheduleBookingRecord(currentData.current, bookingId, date, time);
    if (!result.ok) return result;
    write(result.data);
    return { ok: true as const };
  }, [write]);
  const saveNote = useCallback((bookingId: string, text: string) => {
    const base = currentData.current;
    const booking = base.bookings.find((item) => item.id === bookingId);
    if (!booking) return;
    const updated = { id: base.notes.find((item) => item.bookingId === bookingId)?.id ?? createId("note"), bookingId, customerId: booking.customerId, text, updatedAt: new Date().toISOString() };
    write({ ...base, notes: [...base.notes.filter((item) => item.bookingId !== bookingId), updated] });
  }, [write]);
  const saveReport = useCallback((bookingId: string, title: string, body: string, published: boolean) => {
    write(saveReportForBooking(currentData.current, bookingId, title, body, published));
  }, [write]);
  const toggleReview = useCallback((reviewId: string) => {
    const base = currentData.current;
    write({ ...base, reviews: base.reviews.map((item) => item.id === reviewId ? { ...item, visible: !item.visible } : item) });
  }, [write]);

  return (
      <LocalDataContext.Provider value={{ data, ready, storageIssue, resetDemoData, setActiveCustomer, updateProfile, saveService, saveAvailability, createBooking, cancelBooking, setBookingStatus, rescheduleBooking, saveNote, saveReport, toggleReview }}>
      {children}
    </LocalDataContext.Provider>
  );
}

export function useLocalData() {
  const value = useContext(LocalDataContext);
  if (!value) throw new Error("useLocalData must be used inside LocalDataProvider");
  return value;
}
