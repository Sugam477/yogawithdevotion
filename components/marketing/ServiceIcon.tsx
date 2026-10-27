import {
  AudioWaveform,
  Flower2,
  HeartHandshake,
  PersonStanding,
  Sunrise,
  Tent,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIconName } from "@/lib/content/service-icons";

// The database stores a name; only this map turns it into a component.
const iconsByName: Record<ServiceIconName, LucideIcon> = {
  flower: Flower2,
  "person-standing": PersonStanding,
  "audio-waveform": AudioWaveform,
  tent: Tent,
  sunrise: Sunrise,
  "heart-handshake": HeartHandshake,
  users: Users,
};

type ServiceIconProps = {
  iconName: ServiceIconName;
  size?: number;
};

export function ServiceIcon({ iconName, size = 22 }: ServiceIconProps) {
  const Icon = iconsByName[iconName];
  return <Icon size={size} strokeWidth={1.75} aria-hidden />;
}
