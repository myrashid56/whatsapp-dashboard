import { Link } from "wouter";

interface QuickAction {
  icon: string;
  iconBg: string;
  title: string;
  description: string;
  href: string;
}

export default function QuickActions() {
  const actions: QuickAction[] = [
    {
      icon: "fas fa-paper-plane",
      iconBg: "bg-secondary",
      title: "Send New Message",
      description: "Start conversation with contacts",
      href: "/send-message"
    },
    {
      icon: "fas fa-bullhorn",
      iconBg: "bg-green-600",
      title: "Create Broadcast",
      description: "Send to multiple contacts at once",
      href: "/broadcasts/new"
    },
    {
      icon: "fas fa-robot",
      iconBg: "bg-purple-600",
      title: "AI Message Writer",
      description: "Generate perfect responses with AI",
      href: "/ai-tools/writer"
    },
    {
      icon: "fas fa-calendar-alt",
      iconBg: "bg-red-600",
      title: "Schedule Message",
      description: "Set up timed messages",
      href: "/schedule/new"
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
      <div className="border-b border-neutral-200 p-4">
        <h2 className="font-heading font-semibold">Quick Actions</h2>
      </div>
      <div className="p-4 space-y-3">
        {actions.map((action, index) => (
          <Link key={index} href={action.href}>
            <a className="flex items-center p-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors">
              <span className={`inline-flex items-center justify-center h-8 w-8 rounded ${action.iconBg} text-white mr-3`}>
                <i className={action.icon}></i>
              </span>
              <div>
                <h3 className="text-sm font-medium text-neutral-800">{action.title}</h3>
                <p className="text-xs text-neutral-500">{action.description}</p>
              </div>
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
}
