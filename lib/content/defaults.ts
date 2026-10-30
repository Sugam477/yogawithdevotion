import type {
  AboutContent,
  ApproachContent,
  ContactContent,
  FaqContent,
  FreePracticeContent,
  HeroContent,
  LegalDocumentContent,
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
  mobileVideoSource: "",
  posterSource: "",
  posterAlternativeText: "",
  backgroundFraming: "",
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
  photoFraming: "",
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
  photoSource: "",
  photoAlternativeText: "",
  photoFraming: "",
};

// No videos until she adds her own; the section stays hidden while the list is empty.
export const defaultFreePracticeContent: FreePracticeContent = {
  headline: "Begin with a practice that's *completely free*",
  description:
    "Short, beginner-friendly sessions to experience my teaching, learn the foundations and start practising with confidence.",
  videos: [],
};

// Genuine student feedback only. The section stays hidden while this is empty.
export const defaultTestimonialsContent: TestimonialsContent = {
  ratingSummary: { averageRating: "", reviewCount: "", sourceName: "", reviewsUrl: "" },
  items: [],
};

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
  facebookUrl: "",
  instagramFollowersLabel: "",
  youtubeSubscribersLabel: "",
  facebookFollowersLabel: "",
  location: "",
};

/*
 * Starter drafts for the legal pages. Not legal advice: every [bracket] must be
 * filled in, and the whole text reviewed by the teacher before launch.
 */

export const defaultPrivacyPolicyContent: LegalDocumentContent = {
  lastUpdated: "[date]",
  sections: [
    {
      heading: "Who we are",
      body: "This website is run by [Instructor Name], offering yoga, Mat Pilates, breathwork and sound healing classes, courses and programs. For any question about your data, write to [contact email].",
    },
    {
      heading: "What we collect",
      body: "When you create an account: your name, email address and, if you choose to give it, your WhatsApp number. If you sign in with Google, we receive your name and email from Google.\n\nWhen you buy something: what you bought, the price and the payment reference. Card, UPI and bank details are handled by our payment provider and never reach us.\n\nWhile you study: which lessons you have opened and completed, so we can show your progress.",
    },
    {
      heading: "How we use it",
      body: "To give you access to what you bought, show your progress, send receipts and password-reset emails, and answer your questions. We do not sell your data, and we do not send marketing emails without your permission.",
    },
    {
      heading: "Services we rely on",
      body: "Payments: Razorpay. Session bookings: Cal.com. Emails: Resend. Course videos: Bunny. Files and images: Cloudflare. Hosting: Vercel. Sign-in with Google: Google. Each receives only what it needs to do its job.",
    },
    {
      heading: "Cookies",
      body: "We use a cookie to keep you signed in, and store your light or dark theme choice in your browser. We do not use advertising cookies.",
    },
    {
      heading: "Your choices",
      body: "You can update your name and WhatsApp number in your account. To get a copy of your data, or to have your account deleted, write to [contact email]. Purchase records are kept as long as the law requires.",
    },
  ],
};

export const defaultTermsContent: LegalDocumentContent = {
  lastUpdated: "[date]",
  sections: [
    {
      heading: "About these terms",
      body: "By using this website or buying a course, program or session from [Instructor Name], you agree to these terms. If you have questions, write to [contact email].",
    },
    {
      heading: "Your health comes first",
      body: "Yoga, Pilates and breathwork are physical practices. Check with a doctor before starting if you are pregnant, injured or have a medical condition. Move within your own limits; you practise at your own risk. Nothing on this website is medical advice.",
    },
    {
      heading: "Courses and programs",
      body: "A course or PDF program is bought once and is yours to access for as long as this website offers it. It is for your personal use only: please do not share your account, or copy, record or redistribute the videos or PDFs.",
    },
    {
      heading: "Live classes and sessions",
      body: "Live sessions are booked through the calendar on this website. Please join on time; sessions cannot always be extended for late arrivals. See the Refund & cancellation policy for changes and cancellations.",
    },
    {
      heading: "Prices and payment",
      body: "Prices are shown in Indian rupees (and US dollars for international students) and include any applicable taxes unless stated. Payments are processed securely by Razorpay. Access is given as soon as the payment is confirmed.",
    },
    {
      heading: "Delivery",
      body: "Everything sold here is digital. Courses and PDF programs are available in your account immediately after payment, and a receipt is emailed to you. Nothing is shipped.",
    },
    {
      heading: "Changes and governing law",
      body: "These terms may be updated; the date above shows the latest version. They are governed by the laws of India, and any dispute falls under the courts of [city].",
    },
  ],
};

export const defaultRefundPolicyContent: LegalDocumentContent = {
  lastUpdated: "[date]",
  sections: [
    {
      heading: "Video courses and PDF programs",
      body: "Because courses and PDFs are available instantly, [refund rule — e.g. “they can be refunded within 7 days of purchase if you have watched no more than two lessons”, or “all sales are final”].",
    },
    {
      heading: "Live classes and 1:1 sessions",
      body: "You can reschedule or cancel up to [24] hours before the session from the link in your booking email. [Rule for later cancellations and missed sessions.]",
    },
    {
      heading: "Workshops and retreats",
      body: "[Cancellation and refund rules for workshops and retreats, including any deposit.]",
    },
    {
      heading: "If a session is cancelled by us",
      body: "If [Instructor Name] has to cancel, you will be offered a new time or a full refund.",
    },
    {
      heading: "How refunds are paid",
      body: "Approved refunds go back to the original payment method within [5–7] working days. To ask for one, write to [contact email] with your payment reference from the receipt.",
    },
  ],
};
