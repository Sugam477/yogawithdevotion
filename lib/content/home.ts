import {
  AudioWaveform,
  CirclePlay,
  HeartHandshake,
  Users,
  type LucideIcon,
} from "lucide-react";

/*
 * Interim home page copy. Rule 7 says content comes from the database — this
 * moves to `ContentBlock` rows in Phase 2, once Prisma exists. Keep the shapes
 * here identical to what those queries will return so the components don't change.
 */

export type NavigationLink = { label: string; href: string };

export type Offering = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export type Principle = { title: string; description: string };

export type Step = { title: string; description: string };

export const navigationLinks: NavigationLink[] = [
  { label: "Ways to practise", href: "/#offerings" },
  { label: "Our approach", href: "/#approach" },
  { label: "How it begins", href: "/#how-it-begins" },
  { label: "Sign in", href: "/sign-in" },
];

export const heroAssurances = [
  "Lifetime access to every course",
  "Beginner friendly",
  "Live from India, open worldwide",
];

export const offerings: Offering[] = [
  {
    title: "Video courses",
    description:
      "Structured courses you buy once and keep for life. Practise at dawn, at midnight, on repeat.",
    icon: CirclePlay,
  },
  {
    title: "Live group classes",
    description:
      "Practise together online, in real time, with guidance and gentle correction as you move.",
    icon: Users,
  },
  {
    title: "1:1 sessions",
    description:
      "A practice shaped around your body, your goals and the pace of your life.",
    icon: HeartHandshake,
  },
  {
    title: "Sound healing",
    description:
      "Restorative sessions with singing bowls and resonance, to quiet the mind and settle the body.",
    icon: AudioWaveform,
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

export const steps: Step[] = [
  {
    title: "Choose your path",
    description:
      "Start with a course at your own pace, or join a live class and practise with others.",
  },
  {
    title: "Practise anywhere",
    description:
      "On your phone, laptop or TV. Your courses stay in your library, ready whenever you are.",
  },
  {
    title: "Grow with guidance",
    description:
      "Go deeper with personal sessions and sound healing as your practice matures.",
  },
];
