import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Globe, 
  Settings as SettingsIcon, 
  Key, 
  CreditCard, 
  Bell, 
  UserCircle,
  Shield, 
  Users, 
  Bot
} from "lucide-react";

const settingsItems = [
  {
    title: "API Settings",
    description: "Connect to WhatsApp Business API",
    icon: <Key className="h-6 w-6 text-amber-500" />,
    href: "/settings/api"
  },
  {
    title: "AI Configuration",
    description: "Set up OpenAI integration",
    icon: <Bot className="h-6 w-6 text-blue-500" />,
    href: "/settings/ai"
  },
  {
    title: "Domain Settings",
    description: "Configure custom domain and self-hosting",
    icon: <Globe className="h-6 w-6 text-purple-500" />,
    href: "/settings/domain"
  },
  {
    title: "Billing",
    description: "Manage subscription and payments",
    icon: <CreditCard className="h-6 w-6 text-green-500" />,
    href: "/settings/billing"
  },
  {
    title: "Profile",
    description: "Update your account information",
    icon: <UserCircle className="h-6 w-6 text-cyan-500" />,
    href: "/settings/profile"
  },
  {
    title: "Team Members",
    description: "Manage team access and permissions",
    icon: <Users className="h-6 w-6 text-indigo-500" />,
    href: "/settings/team"
  },
  {
    title: "Notifications",
    description: "Configure email and app notifications",
    icon: <Bell className="h-6 w-6 text-yellow-500" />,
    href: "/settings/notifications"
  },
  {
    title: "Security",
    description: "Update password and security settings",
    icon: <Shield className="h-6 w-6 text-red-500" />,
    href: "/settings/security"
  }
];

export default function Settings() {
  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <SettingsIcon className="h-6 w-6 text-neutral-500" />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {settingsItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <a className="block h-full">
              <Card className="h-full cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="bg-neutral-100 p-4 rounded-full mb-4">
                    {item.icon}
                  </div>
                  <h3 className="font-medium text-lg mb-1">{item.title}</h3>
                  <p className="text-sm text-neutral-600">{item.description}</p>
                </CardContent>
              </Card>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}