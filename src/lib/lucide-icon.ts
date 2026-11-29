import {
  ChevronDown,
  ChevronLeft,
  Copy,
  Ellipsis,
  ExternalLink,
  EyeOff,
  File,
  Key,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-static';

export const ADMIN_ICONS = {
  file: File,
  mail: Mail,
  'mail-open': MailOpen,
  users: Users,
  user: User,
  logout: LogOut,
  menu: Menu,
  x: X,
  plus: Plus,
  search: Search,
  pencil: Pencil,
  ext: ExternalLink,
  more: Ellipsis,
  trash: Trash2,
  eyeoff: EyeOff,
  upload: Upload,
  send: Send,
  save: Save,
  left: ChevronLeft,
  down: ChevronDown,
  key: Key,
  copy: Copy,
  phone: Phone,
  refresh: RefreshCw,
} as const;

export type AdminIconName = keyof typeof ADMIN_ICONS;

/** Normalize lucide-static SVG strings for admin UI (18px, stroke 1.75, class ico). */
export function adaptLucideIcon(
  svg: string,
  opts?: { size?: number; className?: string },
): string {
  const size = opts?.size ?? 18;
  const className = opts?.className ?? 'ico';
  return svg
    .replace(/<svg\b/, `<svg class="${className}" width="${size}" height="${size}"`)
    .replace(/\s(width|height)="24"/g, '')
    .replace(/stroke-width="[^"]*"/g, 'stroke-width="1.75"');
}

export function adminIconSvg(name: AdminIconName, opts?: { size?: number; className?: string }): string {
  const raw = ADMIN_ICONS[name];
  if (!raw) throw new Error(`Unknown admin icon: ${name}`);
  return adaptLucideIcon(raw, opts);
}