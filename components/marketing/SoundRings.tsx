const RING_RADII = [46, 82, 118, 154, 190];

/** Concentric rings — a nod to sound healing. Decorative stand-in until real photographs exist. */
export function SoundRings() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="size-full"
      fill="none"
      aria-hidden="true"
    >
      {RING_RADII.map((radius, index) => (
        <circle
          key={radius}
          cx="200"
          cy="200"
          r={radius}
          stroke="currentColor"
          strokeWidth={index === 0 ? 1.5 : 1}
          className="text-saffron"
          style={{ opacity: 1 - index * 0.16 }}
        />
      ))}
      <circle cx="200" cy="200" r="10" className="fill-saffron" />
    </svg>
  );
}
