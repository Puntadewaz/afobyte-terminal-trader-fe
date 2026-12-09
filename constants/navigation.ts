import type { LucideIcon } from "lucide-react";
import {
  Bell,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Receipt,
  Scale,
  Settings,
  Star,
  Wallet,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const PLATFORM_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Portfolio", href: "/portfolio", icon: Wallet },
  { label: "Watchlist", href: "/watchlist", icon: Star },
  { label: "Alerts", href: "/alerts", icon: Bell },
  { label: "Journal", href: "/journal", icon: NotebookPen },
  { label: "Bookkeeping", href: "/bookkeeping", icon: Receipt },
  { label: "Capital Planning", href: "/capital-planning", icon: Scale },
  { label: "Guide", href: "/guide", icon: GraduationCap },
  { label: "Settings", href: "/settings", icon: Settings },
];
