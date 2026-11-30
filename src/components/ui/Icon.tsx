import {
  ArrowRight,
  ChartColumn,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  ExternalLink,
  Facebook,
  Gamepad2,
  Headphones,
  Headset,
  Heart,
  House,
  Info,
  Instagram,
  Laptop,
  Library,
  Lock,
  Mail,
  MapPin,
  Menu,
  Minus,
  Monitor,
  Moon,
  Newspaper,
  Package,
  Percent,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Tablet,
  Tag,
  Trash2,
  TriangleAlert,
  Truck,
  Undo2,
  User,
  Users,
  Wrench,
  X,
  Youtube,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'

/** One consistent icon set (Lucide). Decorative unless a title is given. */
const icons = {
  home: House,
  gamepad: Gamepad2,
  bag: ShoppingBag,
  wrench: Wrench,
  library: Library,
  heart: Heart,
  chart: ChartColumn,
  star: Star,
  mail: Mail,
  menu: Menu,
  close: X,
  arrowRight: ArrowRight,
  search: Search,
  cart: ShoppingCart,
  sparkles: Sparkles,
  shield: ShieldCheck,
  news: Newspaper,
  user: User,
  users: Users,
  sun: Sun,
  moon: Moon,
  cartridge: Package,
  truck: Truck,
  check: Check,
  info: Info,
  alert: TriangleAlert,
  external: ExternalLink,
  phone: Smartphone,
  call: Phone,
  tablet: Tablet,
  laptop: Laptop,
  headphones: Headphones,
  headset: Headset,
  monitor: Monitor,
  tag: Tag,
  percent: Percent,
  zap: Zap,
  clock: Clock,
  card: CreditCard,
  returns: Undo2,
  lock: Lock,
  chevronDown: ChevronDown,
  minus: Minus,
  plus: Plus,
  trash: Trash2,
  filter: SlidersHorizontal,
  pin: MapPin,
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons

export function Icon({
  name,
  className,
  title,
  strokeWidth = 1.75,
}: {
  name: IconName
  className?: string
  title?: string
  strokeWidth?: number
}) {
  const C = icons[name]
  return (
    <C
      aria-hidden={title ? undefined : true}
      aria-label={title}
      role={title ? 'img' : undefined}
      strokeWidth={strokeWidth}
      className={cn('size-5 shrink-0', className)}
    />
  )
}
