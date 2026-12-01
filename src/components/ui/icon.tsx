import {
  BadgeCheck,
  Boxes,
  BriefcaseBusiness,
  CakeSlice,
  Contact,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Music4,
  PackageSearch,
  PlugZap,
  ReceiptText,
  Settings,
  ShoppingBag,
  Sparkles,
  Truck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Heart,
  Sparkles,
  BriefcaseBusiness,
  CakeSlice,
  GraduationCap,
  Music4,
  LayoutDashboard,
  ShoppingBag,
  UsersRound,
  Boxes,
  Truck,
  BadgeCheck,
  Contact,
  PackageSearch,
  ReceiptText,
  PlugZap,
  Settings,
};

export function Icon({
  name,
  className,
  strokeWidth = 1.8,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Component = icons[name] ?? Sparkles;
  return <Component className={className} strokeWidth={strokeWidth} />;
}
