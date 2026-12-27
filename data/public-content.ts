export const siteName = "SREE ADITYA JYOTHISHALAYAM";

// Details transcribed from the business materials supplied by the owner.
export const consultantProfile: {
  name?: string;
  portrait?: string;
  introduction: string;
  qualifications: string[];
  languages: string[];
  availability?: string;
} = {
  name: "Jyotish Ratna D.S.N. Murthy",
  portrait: "/dsn-murthy-portrait.webp",
  introduction: "D.S.N. Murthy is a Vedic astrologer and Vastu consultant based in Visakhapatnam. His practice includes astrology, numerology and guidance on residential and commercial spaces.",
  qualifications: ["MBA", "M.A. in Astrology", "Jyotish Visarada (ICAS)", "PG in Jyothirvastu"],
  languages: ["English", "Hindi", "Telugu"],
};

// Publish only testimonials the business has permission to share.
export const testimonials: { name: string; quote: string; location?: string }[] = [];

export const services = [
  { slug: "birth-chart", name: "Birth Chart Reading", category: "Vedic astrology", description: "A chart-based conversation about the patterns and priorities shaping your life.", details: "Your birth date, time and place form the chart. Choose a question you would like to examine together." },
  { slug: "marriage-guidance", name: "Marriage & Compatibility", category: "Relationships", description: "A traditional chart comparison for reflecting on a partnership.", details: "Both birth records are used to discuss areas of alignment, difference and communication." },
  { slug: "career-business", name: "Career & Business", category: "Life guidance", description: "A reflective look at professional choices and business transitions.", details: "Bring a current decision, your options and the questions you want to clarify." },
  { slug: "vastu", name: "Residential & Commercial Vastu", category: "Vastu Shastra", description: "A spatial review informed by traditional principles of direction and layout.", details: "A floor plan, compass directions and a description of daily use help frame the discussion." },
  { slug: "numerology", name: "Vedic Numerology", category: "Numerology", description: "A traditional reading of the numbers associated with a name or birth date.", details: "Bring the personal or business name you want to discuss, along with any relevant birth details." },
  { slug: "muhurtham", name: "Muhurtham Guidance", category: "Traditional timing", description: "A discussion of traditional timing considerations for an upcoming occasion.", details: "Share the occasion, location and dates you are considering so the discussion can stay specific." },
  { slug: "gemstones", name: "Gemstone Guidance", category: "Traditional practice", description: "An introduction to the role gemstones play in traditional astrology.", details: "Ask about the symbolism and practical considerations of wearing a gemstone. Seek independent advice before purchasing one." },
  { slug: "online-consultation", name: "Online Consultation", category: "Vedic astrology", description: "A personal astrology conversation from your own location.", details: "Have your birth details and questions ready. Contact the practice to ask about current arrangements." },
  { slug: "prosperity", name: "Wealth & Prosperity Themes", category: "Life guidance", description: "A traditional reading of chart themes related to resources and priorities.", details: "This interpretive discussion does not provide financial or investment advice." },
  { slug: "rituals", name: "Vedic Ritual Guidance", category: "Traditional practice", description: "A conversation about the cultural context of a Vedic observance.", details: "Share the occasion and your preferences to discuss its traditional meaning and preparation." },
];

export const zodiac = [
  { name: "Aries", vedic: "Mesha", symbol: "♈", dates: "Mar 21 – Apr 19", theme: "Initiative and courage" },
  { name: "Taurus", vedic: "Vrishabha", symbol: "♉", dates: "Apr 20 – May 20", theme: "Stability and patience" },
  { name: "Gemini", vedic: "Mithuna", symbol: "♊", dates: "May 21 – Jun 20", theme: "Curiosity and communication" },
  { name: "Cancer", vedic: "Karka", symbol: "♋", dates: "Jun 21 – Jul 22", theme: "Care and belonging" },
  { name: "Leo", vedic: "Simha", symbol: "♌", dates: "Jul 23 – Aug 22", theme: "Creativity and confidence" },
  { name: "Virgo", vedic: "Kanya", symbol: "♍", dates: "Aug 23 – Sep 22", theme: "Analysis and service" },
  { name: "Libra", vedic: "Tula", symbol: "♎", dates: "Sep 23 – Oct 22", theme: "Balance and partnership" },
  { name: "Scorpio", vedic: "Vrishchika", symbol: "♏", dates: "Oct 23 – Nov 21", theme: "Depth and transformation" },
  { name: "Sagittarius", vedic: "Dhanu", symbol: "♐", dates: "Nov 22 – Dec 21", theme: "Learning and exploration" },
  { name: "Capricorn", vedic: "Makara", symbol: "♑", dates: "Dec 22 – Jan 19", theme: "Discipline and purpose" },
  { name: "Aquarius", vedic: "Kumbha", symbol: "♒", dates: "Jan 20 – Feb 18", theme: "Ideas and community" },
  { name: "Pisces", vedic: "Meena", symbol: "♓", dates: "Feb 19 – Mar 20", theme: "Imagination and compassion" },
];

export const contactDetails: { phone: string; additionalPhone: string; email?: string; whatsapp: string; address: string } = {
  phone: "+91 95537 00356",
  additionalPhone: "+91 91335 83399",
  whatsapp: "+91 95537 00356",
  address: "50-50-14/2, behind Gurudwara, opposite IDBI Bank, Seethammadhara, Visakhapatnam, Andhra Pradesh 530013",
};

export const whatsappUrl = `https://wa.me/${contactDetails.whatsapp.replace(/\D/g, "")}`;
export const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactDetails.address)}`;

