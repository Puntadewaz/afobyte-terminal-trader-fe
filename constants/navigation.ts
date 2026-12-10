import type { LucideIcon } from "lucide-react";
import {
  Bell,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  PieChart,
  Receipt,
  Scale,
  Settings,
  Star,
  TrendingUp,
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
  { label: "Performance", href: "/performance", icon: TrendingUp },
  { label: "Allocation", href: "/allocation", icon: PieChart },
  { label: "Theses", href: "/theses", icon: ClipboardCheck },
  { label: "Monthly Report", href: "/reports", icon: FileText },
  { label: "Guide", href: "/guide", icon: GraduationCap },
  { label: "Settings", href: "/settings", icon: Settings },
];
