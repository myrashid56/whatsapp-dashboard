import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import ProgressBar from "@/components/shared/ProgressBar";

interface SubscriptionDetails {
  plan: string;
  renewalDate: string;
  usage: {
    templates: {
      used: number;
      total: number;
      percentage: number;
    };
    messages: {
      used: number;
      total: number;
      percentage: number;
    };
    workflows: {
      used: number;
      total: number;
      percentage: number;
    };
    webhooks: {
      used: number;
      total: number;
      percentage: number;
    };
  };
}

export default function SubscriptionInfo() {
  const { data: subscription, isLoading } = useQuery<SubscriptionDetails>({
    queryKey: ["/api/subscription"],
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6 p-4">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-24 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
        <div className="border-b border-neutral-200 p-4">
          <h2 className="font-heading font-semibold">Your Subscription</h2>
        </div>
        <div className="p-4 text-center">
          <p className="text-neutral-500 mb-4">No subscription information available</p>
          <Link href="/pricing">
            <a className="inline-block bg-primary hover:bg-primary-dark text-white font-medium py-2 px-4 rounded transition-colors">
              View Plans
            </a>
          </Link>
        </div>
      </div>
    );
  }

  const getPlanColorClass = (plan: string) => {
    switch (plan.toLowerCase()) {
      case "free":
        return "bg-gray-50 border-gray-200";
      case "pro":
        return "bg-yellow-50 border-yellow-200";
      case "business":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getPlanIconClass = (plan: string) => {
    switch (plan.toLowerCase()) {
      case "free":
        return "bg-gray-400";
      case "pro":
        return "bg-yellow-400";
      case "business":
        return "bg-blue-500";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
      <div className="border-b border-neutral-200 p-4">
        <h2 className="font-heading font-semibold">Your Subscription</h2>
      </div>
      <div className="p-4">
        <div className={`border rounded-lg p-4 mb-4 ${getPlanColorClass(subscription.plan)}`}>
          <div className="flex">
            <div className="flex-shrink-0">
              <span className={`inline-flex items-center justify-center h-8 w-8 rounded-md ${getPlanIconClass(subscription.plan)} text-white`}>
                <i className="fas fa-crown"></i>
              </span>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-neutral-800 capitalize">{subscription.plan} Plan</h3>
              <p className="mt-1 text-sm text-neutral-700">Your subscription renews on {subscription.renewalDate}</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-neutral-600">Templates</span>
            <div className="flex items-center">
              <span className="text-sm font-medium text-neutral-700">
                {subscription.usage.templates.used} / {subscription.usage.templates.total}
              </span>
              <div className="w-24 ml-3">
                <ProgressBar percentage={subscription.usage.templates.percentage} />
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-neutral-600">Bulk Messages</span>
            <div className="flex items-center">
              <span className="text-sm font-medium text-neutral-700">
                {subscription.usage.messages.used.toLocaleString()} / {subscription.usage.messages.total.toLocaleString()}
              </span>
              <div className="w-24 ml-3">
                <ProgressBar percentage={subscription.usage.messages.percentage} />
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-neutral-600">Workflows</span>
            <div className="flex items-center">
              <span className="text-sm font-medium text-neutral-700">
                {subscription.usage.workflows.used} / {subscription.usage.workflows.total}
              </span>
              <div className="w-24 ml-3">
                <ProgressBar percentage={subscription.usage.workflows.percentage} />
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-neutral-600">Webhooks</span>
            <div className="flex items-center">
              <span className="text-sm font-medium text-neutral-700">
                {subscription.usage.webhooks.used} / {subscription.usage.webhooks.total}
              </span>
              <div className="w-24 ml-3">
                <ProgressBar percentage={subscription.usage.webhooks.percentage} />
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-5">
          <Link href="/pricing">
            <a className="block w-full bg-primary hover:bg-primary-dark text-white font-medium py-2 px-4 rounded text-center transition-colors">
              {subscription.plan.toLowerCase() === "business" ? "Manage Subscription" : "Upgrade Plan"}
            </a>
          </Link>
        </div>
      </div>
    </div>
  );
}
