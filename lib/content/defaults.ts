import type {
  AboutContent,
  ApproachContent,
  ContactContent,
  FaqContent,
  HeroContent,
  ServicesContent,
  StudioEssentialsContent,
  TestimonialsContent,
  TimetableContent,
  WorkshopsContent,
} from "@/lib/validations/content";

/*
 * What each content block shows until the admin first saves it. Once a block
 * is saved, the database row wins and these are never read for it again.
 */

export const defaultHeroContent: HeroContent = {
  eyebrow: "Yoga · Pilates · Breathwork · Sound healing",
  headline: "Yoga, movement & holistic *wellness*",
  description:
    "Build strength, cultivate awareness and reconnect with yourself through yoga, Pilates, breathwork and sound healing.",
  assurances: ["Beginners welcome", "Group & one-to-one sessions", "Workshops & retreats"],
  videoSource: "",
  videoOrientation: "landscape",
  posterSource: "",
  posterAlternativeText: "",
};

export const defaultServicesContent: ServicesContent = {
  items: [
    {
      slug: "yoga",
      title: "Yoga classes",
      description:
        "Hatha and Vinyasa classes that build strength and flexibility while steadying the breath and the mind.",
      iconName: "flower",
    },
    {
      slug: "mat-pilates",
      title: "Mat Pilates",
      description:
        "Controlled, mindful movement for a strong core, better posture and a body that feels supported.",
      iconName: "person-standing",
    },
    {
      slug: "sound-healing",
      title: "Sound healing",
      description:
        "Restorative sessions with singing bowls and resonance, to quiet the mind and settle the body.",
      iconName: "audio-waveform",
    },
    {
      slug: "workshops-and-retreats",
      title: "Workshops & retreats",
      description:
        "Immersive sessions for groups, retreat venues, hotels and teams — designed around your space and people.",
      iconName: "tent",
    },
  ],
};

export const defaultAboutContent: AboutContent = {
  headline: "Hello, I'm *Shradha*",
  biography: [
    "I teach Hatha and Vinyasa yoga, Mat Pilates, breathwork, meditation and sound healing — each one a different doorway into the same practice of strength, steadiness and awareness.",
    "My classes are unhurried and attentive. Whether you are stepping onto a mat for the first time or returning after years, we start where you are and build from there.",
  ],
  disciplines: [
    "Hatha & Vinyasa yoga",
    "Mat Pilates",
    "Breathwork & meditation",
    "Sound healing",
  ],
  photoSource: "",
  photoAlternativeText: "",
};

export const defaultApproachContent: ApproachContent = {
  quote: "The mat is not a stage. It is a place to come home to *yourself*.",
  principles: [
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
      description: "Classical practice, taught clearly for modern bodies and busy lives.",
    },
  ],
};

export const defaultWorkshopsContent: WorkshopsContent = {
  headline: "Bring the practice to your *space*",
  description:
    "Yoga, breathwork and sound healing sessions designed for your venue, your team or your gathering.",
  formats: [
    "Retreat venues & hotels",
    "Corporate wellness",
    "Private groups & celebrations",
    "Sound healing circles",
  ],
};

// Genuine student feedback only. The section stays hidden while this is empty.
export const defaultTestimonialsContent: TestimonialsContent = { items: [] };

// Empty, so no made-up class times show before she enters her real ones.
export const defaultTimetableContent: TimetableContent = { classes: [] };

export const defaultStudioEssentialsContent: StudioEssentialsContent = {
  introduction: "The mats, props and instruments I use myself and recommend to students.",
  disclosure:
    "Some links on this page are affiliate links. If you buy through them, I may earn a small commission at no extra cost to you. I only recommend things I use.",
  items: [],
};

export const defaultFaqContent: FaqContent = {
  items: [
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
  ],
};

// Each empty value hides its link on the site.
export const defaultContactContent: ContactContent = {
  whatsappNumber: "",
  email: "",
  instagramUrl: "",
  youtubeUrl: "",
  location: "",
};
