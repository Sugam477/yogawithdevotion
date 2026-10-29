import type { ServicePageContent } from "@/lib/validations/content";

/*
 * What each service page shows until the admin first saves it. Written in the
 * teacher's voice; she can change every word from Admin → Service pages.
 * Each page targets a few phrases people search for (noted above each one).
 */

// Targets: online yoga classes India · yoga for beginners online · hatha yoga online class
export const defaultYogaPageContent: ServicePageContent = {
  seoTitle: "Online Yoga Classes for Beginners & All Levels | YogaWithDevotion",
  metaDescription:
    "Live online Hatha and Vinyasa yoga classes for beginners and regular practitioners. Small groups and one-to-one sessions, from anywhere in India or abroad.",
  headline: "Online yoga classes, taught with *care*",
  introduction: [
    "Yoga is not about touching your toes. It is about learning to move, breathe and rest with attention — and that can begin at any age, with any body. I teach live online Hatha and Vinyasa yoga classes for complete beginners and for students who have practised for years, in small groups and one to one.",
    "I have been teaching yoga for 6 years. Every class is live, so I can see you, guide you and adjust the practice to how you feel that day.",
  ].join("\n\n"),
  sections: [
    {
      heading: "Who these classes are for",
      points: [
        "Complete beginners who want to start safely, without feeling lost or rushed",
        "Busy professionals looking for a steady routine that fits around work",
        "Students returning to practice after a break, an injury or pregnancy — with your doctor's approval",
        "Regular practitioners who want to refine alignment and deepen their breath work",
      ],
    },
    {
      heading: "What you can expect",
      points: [
        "Better flexibility and strength, built gradually — no forcing",
        "A calmer mind, through breath-led movement and a few minutes of stillness in every class",
        "Better posture, especially helpful if you sit at a desk all day",
        "Better sleep and lower stress — the change students mention most often",
      ],
    },
    {
      heading: "How an online class works",
      points: [
        "Choose a group class from the weekly timetable, or book a one-to-one session",
        "You receive a video call link by email",
        "All you need is a mat, a quiet corner and your phone or laptop. A cushion and a belt help, but are not essential",
        "Each class moves through breathing, a warm-up, postures and a short relaxation at the end",
      ],
    },
  ],
  note: "",
  questions: [
    {
      question: "Can I learn yoga online as a complete beginner?",
      answer:
        "Yes. Because classes are live and small, I can watch your practice and give you simpler options wherever you need them.",
    },
    {
      question: "Hatha or Vinyasa — which should I choose?",
      answer:
        "Hatha is slower, holding each posture for a few breaths — a good place to start. Vinyasa flows from one posture to the next with the breath, so it feels more dynamic. Many students enjoy both.",
    },
    {
      question: "How many classes a week should I take?",
      answer:
        "Two or three a week is enough to feel a real difference within a month. Regular short practice works better than an occasional long one.",
    },
    {
      question: "I have a health condition. Can I still join?",
      answer:
        "Please tell me before your first class and check with your doctor. Yoga can often be adapted, but your safety comes first.",
    },
  ],
};

// Targets: mat pilates online India · online pilates class · pilates for beginners at home
export const defaultMatPilatesPageContent: ServicePageContent = {
  seoTitle: "Online Mat Pilates Classes for Core Strength | YogaWithDevotion",
  metaDescription:
    "Live online Mat Pilates classes for a strong core, better posture and back support. Beginner-friendly, no equipment needed — join from home.",
  headline: "Mat Pilates for a *strong*, supported body",
  introduction: [
    "Mat Pilates builds deep core strength through slow, controlled movement. There is no jumping and no heavy equipment — just a mat, your breath and careful attention to how you move. It is one of the kindest ways to make your body stronger, and one of the most effective.",
    "I have been teaching for 6 years, and I teach Mat Pilates live online, in small groups and one to one. Every class suits beginners, with stronger options for students who are ready for more.",
  ].join("\n\n"),
  sections: [
    {
      heading: "Who it is for",
      points: [
        "Anyone with a stiff or aching back from long hours at a desk — with your doctor's approval",
        "Beginners who want a low-impact way to get stronger",
        "Runners, dancers and yoga students who want more core stability",
        "New mothers returning to exercise, once cleared by their doctor",
      ],
    },
    {
      heading: "What you can expect",
      points: [
        "A stronger core — the muscles that support your spine and pelvis",
        "Better posture, standing and sitting",
        "Improved balance and body awareness",
        "Toned, functional strength without strain on the joints",
      ],
    },
    {
      heading: "How an online class works",
      points: [
        "Book a group class or a one-to-one session",
        "You receive a video call link by email",
        "You need a mat and a little floor space. No machines, no weights",
        "Each class moves through breathing and a warm-up, core work, full-body strength and a gentle stretch to finish",
      ],
    },
  ],
  note: "",
  questions: [
    {
      question: "Is Mat Pilates good for beginners?",
      answer:
        "Yes. Every exercise starts with a simple version, and you only progress when your body is ready.",
    },
    {
      question: "What is the difference between yoga and Pilates?",
      answer:
        "Yoga moves with the breath through postures, often with a meditative focus. Mat Pilates concentrates on core strength, control and alignment. They complement each other beautifully.",
    },
    {
      question: "Do I need any equipment?",
      answer: "Only a mat. A small ball or resistance band can add variety later, but is not needed to start.",
    },
  ],
};

// Targets: sound healing session online · sound bath India · singing bowl healing
export const defaultSoundHealingPageContent: ServicePageContent = {
  seoTitle: "Sound Healing Sessions & Sound Baths | YogaWithDevotion",
  metaDescription:
    "Relaxing sound healing with singing bowls — online one-to-one sessions and group sound baths, for stress, sleep and a quieter mind.",
  headline: "Sound healing to *quiet* the mind",
  introduction: [
    "In a sound healing session, you simply lie down and listen. The long, layered tones of singing bowls slow the breath and invite the body into deep rest. Many people find it the easiest way to relax when meditation feels difficult.",
    "I offer one-to-one sound healing sessions online, and group sound baths for retreats, studios and teams. Sound healing has been part of my teaching throughout my 6 years as a teacher.",
  ].join("\n\n"),
  sections: [
    {
      heading: "Who it is for",
      points: [
        "People who feel stressed, anxious or overwhelmed and find it hard to switch off",
        "Anyone struggling with sleep",
        "Meditation beginners who find sitting in silence difficult",
        "Yoga students who want to deepen their relaxation practice",
      ],
    },
    {
      heading: "What students often notice",
      points: [
        "A deep sense of calm and relaxation",
        "Easier, deeper sleep on the night of the session",
        "A quieter, clearer mind",
        "Feeling lighter and more grounded afterwards",
      ],
    },
    {
      heading: "How an online session works",
      points: [
        "Book a session and choose a time that suits you",
        "You receive a video call link by email",
        "Find a quiet room, lie down comfortably and use headphones for the best sound",
        "We begin with a short conversation and gentle breathing, then the sound journey, and a few quiet minutes to return",
      ],
    },
  ],
  note: "Sound healing is a relaxation practice. It supports wellbeing but is not a substitute for medical or psychological treatment.",
  questions: [
    {
      question: "Does sound healing work online?",
      answer:
        "Yes. With good headphones, the sound is close and immersive. Many students find it easier to relax in their own home.",
    },
    {
      question: "What do I need to do during a session?",
      answer: "Nothing at all. Lie down, close your eyes and listen. There is no right or wrong way to experience it.",
    },
    {
      question: "What is a sound bath?",
      answer:
        "A sound bath is a group sound healing session — everyone lies down together and is \"bathed\" in sound. I offer them for retreats, events and teams.",
    },
  ],
};

// Targets: yoga retreat India · corporate yoga sessions · yoga workshop for groups
export const defaultWorkshopsAndRetreatsPageContent: ServicePageContent = {
  seoTitle: "Yoga Workshops, Retreats & Corporate Wellness | YogaWithDevotion",
  metaDescription:
    "Yoga, breathwork and sound healing workshops for retreat venues, hotels, corporate teams and private groups — online or in person, designed for you.",
  headline: "Bring the practice to your *space*",
  introduction: [
    "I design yoga, breathwork and sound healing sessions for groups — retreat venues and hotels, corporate teams, private celebrations and community gatherings. Each one is built around your people, your space and what you hope they will feel by the end.",
    "In 6 years of teaching, I have learned that a good group session meets people where they are. Sessions can be held in person or online, for teams spread across locations.",
  ].join("\n\n"),
  sections: [
    {
      heading: "Formats",
      points: [
        "Retreat venues and hotels — morning yoga, evening sound baths, or full multi-day programmes for your guests",
        "Corporate wellness — desk-friendly yoga, breathwork for stress, and sound healing for team wellbeing days",
        "Private groups and celebrations — pre-wedding yoga, birthdays, friends' getaways",
        "Sound healing circles — group sound baths for studios and communities",
      ],
    },
    {
      heading: "Why groups choose these sessions",
      points: [
        "Suitable for every level — no experience needed",
        "Designed for your group, not a fixed script",
        "Calm, professional delivery — on time, well prepared, easy to work with",
        "Online or in person",
      ],
    },
    {
      heading: "How it works",
      points: [
        "Send me an enquiry with your group size, venue and preferred dates",
        "We plan the session together — length, focus and format",
        "I arrive prepared, or send a video call link for online sessions",
      ],
    },
  ],
  note: "",
  questions: [
    {
      question: "Do participants need any experience?",
      answer: "No. Every session is designed so complete beginners can join comfortably.",
    },
    {
      question: "Can sessions be held online?",
      answer: "Yes. Online sessions work well for teams in different cities, and can include larger groups.",
    },
    {
      question: "How do I book a workshop?",
      answer:
        "Send an enquiry with your group size, venue and preferred dates. I will reply to plan the session with you.",
    },
  ],
};
