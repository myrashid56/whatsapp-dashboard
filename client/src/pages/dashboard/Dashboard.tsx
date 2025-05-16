import { useQuery } from "@tanstack/react-query";
import StatsCard from "@/components/dashboard/StatsCard";
import RecentMessages from "@/components/dashboard/RecentMessages";
import RecentBroadcasts from "@/components/dashboard/RecentBroadcasts";
import SubscriptionInfo from "@/components/dashboard/SubscriptionInfo";
import QuickActions from "@/components/dashboard/QuickActions";
import ApiStatus from "@/components/dashboard/ApiStatus";
import { useAuth } from "@/hooks/useAuth";

interface DashboardStats {
  messages: {
    total: number;
    change: string;
    isPositive: boolean;
  };
  deliveryRate: {
    percentage: string;
    change: string;
    isPositive: boolean;
  };
  contacts: {
    total: number;
    change: string;
    isPositive: boolean;
  };
  templates: {
    used: number;
    total: number;
    available: number;
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold text-neutral-800">Dashboard</h1>
        <p className="text-neutral-600">
          Welcome back, {user?.name?.split(' ')[0] || 'User'}! Here's your WhatsApp activity overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm p-4 border border-neutral-200 animate-pulse">
                <div className="flex items-start justify-between">
                  <div className="w-2/3">
                    <div className="h-4 bg-gray-200 rounded mb-3 w-3/4"></div>
                    <div className="h-6 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <StatsCard
              title="Total Messages"
              value={stats?.messages.total.toLocaleString() || "0"}
              change={{
                value: stats?.messages.change || "0%",
                isPositive: stats?.messages.isPositive || false,
              }}
              icon="fas fa-comment"
              iconColor="text-primary"
              iconBgColor="bg-green-100"
            />
            
            <StatsCard
              title="Delivered Rate"
              value={stats?.deliveryRate.percentage || "0%"}
              change={{
                value: stats?.deliveryRate.change || "0%",
                isPositive: stats?.deliveryRate.isPositive || false,
              }}
              icon="fas fa-check-double"
              iconColor="text-secondary"
              iconBgColor="bg-blue-100"
            />
            
            <StatsCard
              title="Active Contacts"
              value={stats?.contacts.total.toLocaleString() || "0"}
              change={{
                value: stats?.contacts.change || "0%",
                isPositive: stats?.contacts.isPositive || false,
              }}
              icon="fas fa-user-friends"
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
            
            <StatsCard
              title="Templates"
              value={`${stats?.templates.used || 0} / ${stats?.templates.total || 0}`}
              icon="fas fa-file-alt"
              iconColor="text-yellow-600"
              iconBgColor="bg-yellow-100"
            />
          </>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentMessages />
          <RecentBroadcasts />
        </div>
        
        <div>
          <SubscriptionInfo />
          <QuickActions />
          <ApiStatus />
        </div>
      </div>
    </div>
  );
}
