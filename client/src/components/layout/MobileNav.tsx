import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function MobileNav() {
  const [location] = useLocation();
  
  const navItems = [
    { icon: "fas fa-tachometer-alt", label: "Dashboard", href: "/dashboard" },
    { icon: "fas fa-paper-plane", label: "Messages", href: "/send-message" },
    { icon: "fas fa-bullhorn", label: "Broadcast", href: "/broadcasts" },
    { icon: "fas fa-address-book", label: "Contacts", href: "/contacts" },
    { icon: "fas fa-ellipsis-h", label: "More", href: "/more" },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-4 py-2 z-10">
      <div className="flex justify-between">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <a className={cn(
              "flex flex-col items-center",
              location === item.href ? "text-primary-dark" : "text-neutral-600"
            )}>
              <i className={`${item.icon} text-lg`}></i>
              <span className="text-xs mt-1">{item.label}</span>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}
