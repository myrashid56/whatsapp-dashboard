import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

type SidebarItem = {
  icon: string;
  label: string;
  href: string;
  badge?: {
    count: number;
    color: string;
  };
};

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const menuItems: SidebarItem[] = [
    { icon: "fas fa-tachometer-alt", label: "Dashboard", href: "/dashboard" },
    { icon: "fab fa-whatsapp", label: "Connect WhatsApp", href: "/settings/api" },
    { icon: "fas fa-file-alt", label: "Templates", href: "/templates" },
    { icon: "fas fa-paper-plane", label: "Send Message", href: "/send-message" },
    { icon: "fas fa-bullhorn", label: "Broadcast", href: "/broadcasts" },
    { icon: "fas fa-calendar", label: "Schedule", href: "/schedule" },
    { 
      icon: "fas fa-comments", 
      label: "Live Chat", 
      href: "/chat",
      badge: { count: 12, color: "bg-red-500 text-white" }
    },
    { icon: "fas fa-address-book", label: "Contacts", href: "/contacts" },
    { icon: "fas fa-robot", label: "AI Tools", href: "/ai-tools" },
    { icon: "fas fa-cog", label: "Settings", href: "/settings" },
  ];

  const isActive = (path: string) => {
    if (path === "/dashboard" && location === "/dashboard") {
      return true;
    }
    // Check if the current location starts with the path (for nested routes)
    if (path !== "/dashboard") {
      return location.startsWith(path);
    }
    return false;
  };

  return (
    <aside className="w-16 md:w-64 dashboard-height bg-white border-r border-neutral-200 hidden md:block overflow-y-auto">
      <nav className="py-4">
        <ul>
          {menuItems.map((item) => (
            <li key={item.href} className="mb-1 px-3">
              <Link href={item.href}>
                <a className={cn(
                  "flex items-center gap-3 p-2 rounded-lg",
                  isActive(item.href)
                    ? "bg-primary-light text-primary-dark font-medium"
                    : "hover:bg-neutral-100 text-neutral-700"
                )}>
                  <i className={cn(item.icon, "w-5 text-center")}></i>
                  <span className="hidden md:inline">{item.label}</span>
                  {item.badge && (
                    <span className={cn(
                      "text-xs px-1.5 py-0.5 rounded-full ml-auto",
                      item.badge.color
                    )}>
                      {item.badge.count}
                    </span>
                  )}
                </a>
              </Link>
            </li>
          ))}
          
          {/* Upgrade Plan */}
          <li className="mb-1 px-3 mt-4">
            <Link href="/pricing">
              <a className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-100 text-neutral-700">
                <i className="fas fa-arrow-circle-up w-5 text-center"></i>
                <span className="hidden md:inline">Upgrade Plan</span>
                <span className="bg-yellow-400 text-yellow-800 text-xs px-1.5 py-0.5 rounded-full ml-auto">
                  {user?.subscription?.plan.toUpperCase() || "FREE"}
                </span>
              </a>
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
