import {
  AudioWaveform,
  Flower2,
  PersonStanding,
  Tent,
  type LucideIcon,
} from "lucide-react";

/*
 * Interim home page copy. Rule 7 says content comes from the database — this
 * moves to `ContentBlock` rows in Phase 2, once Prisma exists and the admin can
 * edit it. Keep the shapes here identical to what those queries will return so
 * the components don't change.
 */

export type NavigationLink = { label: string; href: string };

export type Service = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export type Principle = { title: string; description: string };

export type Testimonial = { quote: string; studentName: string; context?: string };

export type FrequentQuestion = { question: string; answer: string };

/** Empty values are hidden on the page. Fill them in, never invent them. */
export type ContactDetails = {
  whatsappNumber: string; // international format, digits only: 9198XXXXXXXX
  email: string;
  instagramUrl: string;
  youtubeUrl: string;
  location: string;
};

export const instructor = {
  name: "Shradha",
  disciplines: [
    "Hatha & Vinyasa yoga",
    "Mat Pilates",
    "Breathwork & meditation",
    "Sound healing",
  ],
  // Replace with her own words: experience, training, what she loves about teaching.
  biography: [
    "I teach Hatha and Vinyasa yoga, Mat Pilates, breathwork, meditation and sound healing — each one a different doorway into the same practice of strength, steadiness and awareness.",
    "My classes are unhurried and attentive. Whether you are stepping onto a mat for the first time or returning after years, we start where you are and build from there.",
  ],
};

/** Where "Enquire now" and workshop enquiries go. Booking lives in lib/booking.ts. */
export const contactLink: NavigationLink = { label: "Contact", href: "/#contact" };

export const navigationLinks: NavigationLink[] = [
  { label: "About me", href: "/#about" },
  { label: "Yoga", href: "/#yoga" },
  { label: "Mat Pilates", href: "/#mat-pilates" },
  { label: "Sound healing", href: "/#sound-healing" },
  { label: "Workshops & retreats", href: "/#workshops" },
  { label: "Contact", href: "/#contact" },
];

/**
 * Hero background. The poster shows first (and alone, for reduced-motion users);
 * the video plays over it once loaded. Empty values fall back to the sound rings.
 * Host the video on Bunny or in /public — a short, silent, compressed loop.
 */
export const heroMedia = {
  videoSrc: "",
  posterSrc: "",
  posterAlt: "",
};

export const heroAssurances = [
  "Beginners welcome",
  "Group & one-to-one sessions",
  "Workshops & retreats",
];

export const services: Service[] = [
  {
    id: "yoga",
    title: "Yoga classes",
    description:
      "Hatha and Vinyasa classes that build strength and flexibility while steadying the breath and the mind.",
    icon: Flower2,
  },
  {
    id: "mat-pilates",
    title: "Mat Pilates",
    description:
      "Controlled, mindful movement for a strong core, better posture and a body that feels supported.",
    icon: PersonStanding,
  },
  {
    id: "sound-healing",
    title: "Sound healing",
    description:
      "Restorative sessions with singing bowls and resonance, to quiet the mind and settle the body.",
    icon: AudioWaveform,
  },
  {
    id: "workshops-and-retreats",
    title: "Workshops & retreats",
    description:
      "Immersive sessions for groups, retreat venues, hotels and teams — designed around your space and people.",
    icon: Tent,
  },
];

export const principles: Principle[] = [
  {
    title: "Slow, by design",
    description:
      "Every sequence leaves room to notice. Depth comes from attention, not speed.",
  },
  {
    title: "Breath before shape",
    description:
      "The pose follows the breath. When the breath is steady, the body finds its way.",
  },
  {
    title: "Rooted in tradition",
    description:
      "Classical practice, taught clearly for modern bodies and busy lives.",
  },
];

export const workshopFormats = [
  "Retreat venues & hotels",
  "Corporate wellness",
  "Private groups & celebrations",
  "Sound healing circles",
];

// Genuine student feedback only. The section stays hidden while this is empty.
export const testimonials: Testimonial[] = [];

export const frequentQuestions: FrequentQuestion[] = [
  {
    question: "I have never done yoga before. Can I join?",
    answer:
      "Yes. Every class offers simpler and stronger options, and you are always encouraged to work at your own pace.",
  },
  {
    question: "What is the difference between yoga and Mat Pilates?",
    answer:
      "Yoga moves with the breath through postures, often with a meditative focus. Mat Pilates concentrates on core strength, control and alignment. Many students enjoy both.",
  },
  {
    question: "What happens in a sound healing session?",
    answer:
      "You rest comfortably while the sound of singing bowls washes over you. There is nothing to do except listen and let the body settle.",
  },
  {
    question: "How do I book?",
    answer:
      "Send a message on WhatsApp or by email with what you are looking for, and we will find a time that suits you.",
  },
];

// TODO: fill in before launch — each empty value hides its link.
export const contactDetails: ContactDetails = {
  whatsappNumber: "",
  email: "",
  instagramUrl: "",
  youtubeUrl: "",
  location: "",
};
