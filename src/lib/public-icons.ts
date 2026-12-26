import { ArrowLeft, Clock, ExternalLink, Mail, MapPin, Phone, Send, Video } from 'lucide-static';
import { adaptLucideIcon } from './lucide-icon';

const RAW = {
  phone: Phone,
  mapPin: MapPin,
  clock: Clock,
  video: Video,
  mail: Mail,
  externalLink: ExternalLink,
  send: Send,
  arrowLeft: ArrowLeft,
} as const;

export type PublicIconName = keyof typeof RAW;

export function publicIconSvg(name: PublicIconName, size = 20): string {
  return adaptLucideIcon(RAW[name], { size, className: 'ico' });
}