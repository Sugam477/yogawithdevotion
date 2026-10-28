import { joinClassNames } from "@/lib/class-names";

/** Inner to outer: each ring fades a little more. */
const RINGS = [
  { radius: 46, className: "opacity-100" },
  { radius: 82, className: "opacity-[0.84]" },
  { radius: 118, className: "opacity-[0.68]" },
  { radius: 154, className: "opacity-[0.52]" },
  { radius: 190, className: "opacity-[0.36]" },
];

/** Concentric rings — a nod to sound healing. Decorative stand-in until real photographs exist. */
export function SoundRings() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="size-full"
      fill="none"
      aria-hidden="true"
    >
      {RINGS.map((ring, index) => (
        <circle
          key={ring.radius}
          cx="200"
          cy="200"
          r={ring.radius}
          stroke="currentColor"
          strokeWidth={index === 0 ? 1.5 : 1}
          className={joinClassNames("text-saffron", ring.className)}
        />
      ))}
      <circle cx="200" cy="200" r="10" className="fill-saffron" />
    </svg>
  );
}
