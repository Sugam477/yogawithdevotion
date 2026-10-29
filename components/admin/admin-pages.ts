export type AdminPage = {
  label: string;
  href: string;
  description: string;
};

/** Every content editor, in the order the sections appear on the home page. */
export const contentEditorPages: AdminPage[] = [
  {
    label: "Hero",
    href: "/admin/content/hero",
    description: "Headline, introduction and background video at the top of the home page.",
  },
  {
    label: "Services",
    href: "/admin/content/services",
    description: "The service cards: yoga, Pilates, sound healing and more.",
  },
  {
    label: "About",
    href: "/admin/content/about",
    description: "Your introduction, what you teach and your portrait.",
  },
  {
    label: "Approach",
    href: "/admin/content/approach",
    description: "The quote and the principles behind your teaching.",
  },
  {
    label: "Free practice",
    href: "/admin/content/free-practice",
    description: "Your free YouTube videos, shown as cards. Hidden until there is at least one.",
  },
  {
    label: "Weekly classes",
    href: "/admin/content/timetable",
    description: "Your regular classes: days, times and where. Hidden until there is at least one.",
  },
  {
    label: "Workshops",
    href: "/admin/content/workshops",
    description: "The workshops and retreats invitation.",
  },
  {
    label: "Testimonials",
    href: "/admin/content/testimonials",
    description: "What students say. Hidden until there is at least one.",
  },
  {
    label: "FAQ",
    href: "/admin/content/faq",
    description: "Questions and answers near the bottom of the home page.",
  },
  {
    label: "Contact details",
    href: "/admin/content/contact",
    description: "WhatsApp, email, Instagram, YouTube and location — used across the site.",
  },
];

export const coursesPage: AdminPage = {
  label: "Courses",
  href: "/admin/courses",
  description: "Video courses, their lessons and prices. Drafts stay hidden until published.",
};

export const schedulePage: AdminPage = {
  label: "Schedule",
  href: "/admin/schedule",
  description: "Workshops, retreats and live classes, with dates, venue and price.",
};

export const pdfProgramsPage: AdminPage = {
  label: "PDF programs",
  href: "/admin/pdf-programs",
  description: "Downloadable guides: the PDF, its cover and price.",
};

export const sessionsPage: AdminPage = {
  label: "Sessions",
  href: "/admin/sessions",
  description: "Paid one-to-one sessions: prices, Cal.com events and who has booked.",
};

export const studioEssentialsPage: AdminPage = {
  label: "Studio essentials",
  href: "/admin/studio-essentials",
  description: "Products you recommend, with your affiliate links.",
};

export const studentsPage: AdminPage = {
  label: "Students",
  href: "/admin/students",
  description: "Everyone with an account and what they've bought.",
};

export const salesPage: AdminPage = {
  label: "Sales",
  href: "/admin/sales",
  description: "Money in: totals this month and every purchase.",
};

export const servicePagesPage: AdminPage = {
  label: "Service pages",
  href: "/admin/service-pages",
  description: "The yoga, Pilates, sound healing and workshops pages — what Google shows and what they say.",
};

export const legalPagesPage: AdminPage = {
  label: "Legal pages",
  href: "/admin/legal",
  description: "Privacy policy, terms and refund policy.",
};

export const adminOverviewPage: AdminPage = {
  label: "Overview",
  href: "/admin",
  description: "Everything you can manage.",
};
