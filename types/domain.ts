export type Service = {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  includes: string[];
  suitableFor: string;
  active: boolean;
};

export type ConsultantProfile = {
  name: string;
  introduction: string;
  experience: string;
  qualifications: string[];
  specialties: string[];
  languages: string[];
  photoUrl: string;
  availabilitySummary: string;
};

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
};

export type BirthProfile = {
  id: string;
  customerId: string;
  label: string;
  birthDate: string;
  birthTime: string;
  birthplace: string;
};

export type Availability = {
  weekdays: number[];
  slots: string[];
  blockedDates: string[];
  timezone: string;
};

export type BookingStatus = "confirmed" | "cancelled" | "completed";

export type CurrencyCode = "INR";

export type BookedServiceSnapshot = {
  serviceId: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  currency: CurrencyCode;
  includes: string[];
  suitableFor: string;
};

export type Booking = {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceId: string;
  serviceSnapshot: BookedServiceSnapshot;
  date: string;
  time: string;
  status: BookingStatus;
  birthDate: string;
  birthTime: string;
  birthplace: string;
  goals: string;
  createdAt: string;
};

export type ConsultationNote = {
  id: string;
  bookingId: string;
  customerId: string;
  text: string;
  updatedAt: string;
};

export type Report = {
  id: string;
  bookingId: string;
  customerId: string;
  title: string;
  body: string;
  published: boolean;
  updatedAt: string;
};

export type Review = {
  id: string;
  customerId: string;
  customerName: string;
  quote: string;
  rating: number;
  visible: boolean;
};

export type Notification = {
  id: string;
  customerId: string;
  bookingId?: string;
  message: string;
  createdAt: string;
  read: boolean;
};

export type LocalData = {
  schemaVersion: 2;
  activeCustomerId: string;
  consultant: ConsultantProfile;
  services: Service[];
  customers: CustomerProfile[];
  birthProfiles: BirthProfile[];
  availability: Availability;
  bookings: Booking[];
  notes: ConsultationNote[];
  reports: Report[];
  reviews: Review[];
  notifications: Notification[];
};
