import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Contact,
  FileText,
  Globe,
  HandCoins,
  House,
  IndianRupee,
  LayoutDashboard,
  type LucideIcon,
  Newspaper,
  Package,
  Scale,
  ShoppingBag,
  Users,
  Video,
} from "lucide-react";
import { features } from "@/lib/features";

export type AdminPage = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

/** Every section editor: the home page in page order, then sections shown on /about and /classes. */
export const contentEditorPages: AdminPage[] = [
  {
    label: "Hero",
    href: "/admin/content/hero",
    description: "Headline, introduction and background video at the top of the home page.",
    icon: House,
  },
  {
    label: "Services",
    href: "/admin/content/services",
    description: "The service cards: yoga, Pilates, sound healing and more.",
    icon: House,
  },
  {
    label: "About",
    href: "/admin/content/about",
    description: "Your introduction, what you teach and your portrait.",
    icon: House,
  },
  {
    label: "Approach",
    href: "/admin/content/approach",
    description: "The quote and the principles behind your teaching, on your About page.",
    icon: House,
  },
  {
    label: "Free practice",
    href: "/admin/content/free-practice",
    description: "Your free YouTube videos, shown as cards. Hidden until there is at least one.",
    icon: House,
  },
  {
    label: "Weekly classes",
    href: "/admin/content/timetable",
    description: "Your regular classes: days, times and where, on the Classes page.",
    icon: House,
  },
  {
    label: "Workshops",
    href: "/admin/content/workshops",
    description: "The workshops and retreats invitation.",
    icon: House,
  },
  {
    label: "Testimonials",
    href: "/admin/content/testimonials",
    description: "What students say. Hidden until there is at least one.",
    icon: House,
  },
  {
    label: "FAQ",
    href: "/admin/content/faq",
    description: "Questions and answers near the bottom of the home page.",
    icon: House,
  },
];

export const contactDetailsPage: AdminPage = {
  label: "Contact details",
  href: "/admin/content/contact",
  description: "WhatsApp, email, Instagram, YouTube and location — used across the site.",
  icon: Contact,
};

export const coursesPage: AdminPage = {
  label: "Courses",
  href: "/admin/courses",
  description: "Video courses, their lessons and prices. Drafts stay hidden until published.",
  icon: Video,
};

export const schedulePage: AdminPage = {
  label: "Schedule",
  href: "/admin/schedule",
  description: "Workshops, retreats and live classes, with dates, venue and price.",
  icon: CalendarDays,
};

export const pdfProgramsPage: AdminPage = {
  label: "PDF programs",
  href: "/admin/pdf-programs",
  description: "Downloadable guides: the PDF, its cover and price.",
  icon: FileText,
};

export const sessionsPage: AdminPage = {
  label: "Sessions",
  href: "/admin/sessions",
  description: "Paid one-to-one sessions: prices, Cal.com events and who has booked.",
  icon: HandCoins,
};

export const studioEssentialsPage: AdminPage = {
  label: "Studio essentials",
  href: "/admin/studio-essentials",
  description: "Products you recommend, with your affiliate links.",
  icon: ShoppingBag,
};

export const studentsPage: AdminPage = {
  label: "Students",
  href: "/admin/students",
  description: "Everyone with an account, their contact details and what they've bought.",
  icon: Users,
};

export const salesPage: AdminPage = {
  label: "Sales",
  href: "/admin/sales",
  description: "Money in: totals this month and every purchase.",
  icon: IndianRupee,
};

export const servicePagesPage: AdminPage = {
  label: "Service pages",
  href: "/admin/service-pages",
  description: "The yoga, Pilates, sound healing and workshops pages — what Google shows and what they say.",
  icon: Globe,
};

export const blogPage: AdminPage = {
  label: "Blog",
  href: "/admin/blog",
  description: "Articles that help people find you on Google.",
  icon: Newspaper,
};

export const legalPagesPage: AdminPage = {
  label: "Legal pages",
  href: "/admin/legal",
  description: "Privacy policy, terms and refund policy.",
  icon: Scale,
};

export const adminOverviewPage: AdminPage = {
  label: "Overview",
  href: "/admin",
  description: "What's happening, and everything you can manage.",
  icon: LayoutDashboard,
};

export type AdminPageGroup = {
  title: string;
  /** One line on the overview: what she does in this group. */
  summary: string;
  icon: LucideIcon;
  pages: AdminPage[];
  /** Shown as a compact list under the main pages, e.g. the home page sections. */
  subsection?: { title: string; pages: AdminPage[] };
};

/**
 * The admin, grouped by what she is doing: running the business, selling,
 * planning, or editing the website. The sidebar and the overview both read this.
 */
export const adminPageGroups: AdminPageGroup[] = [
  {
    title: "Business",
    summary: "Money in, your students and their one-to-one sessions.",
    icon: ClipboardList,
    pages: [salesPage, studentsPage, sessionsPage],
  },
  {
    title: "Products",
    summary: "What you sell and recommend: your video courses and more.",
    icon: Package,
    // Switched-off features (lib/features.ts) leave the menu too.
    pages: [
      coursesPage,
      ...(features.pdfPrograms ? [pdfProgramsPage] : []),
      ...(features.studioEssentials ? [studioEssentialsPage] : []),
    ],
  },
  {
    title: "Schedule",
    summary: "Workshops, retreats and live classes with dates and prices.",
    icon: CalendarDays,
    pages: [schedulePage],
  },
  {
    title: "Website",
    summary: "Every word and picture on the site. Edits go live as soon as you save.",
    icon: BookOpen,
    pages: [contactDetailsPage, servicePagesPage, blogPage, legalPagesPage],
    subsection: { title: "Page sections", pages: contentEditorPages },
  },
];
