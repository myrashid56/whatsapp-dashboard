import { useQuery } from "@tanstack/react-query";

interface ApiStatusData {
  status: "connected" | "disconnected" | "pending";
  lastChecked: string;
  businessProfile: string;
  phoneNumber: string;
  apiVersion: string;
  webhook: "active" | "inactive" | "error";
}

export default function ApiStatus() {
  const { data: apiStatus, isLoading } = useQuery<ApiStatusData>({
    queryKey: ["/api/whatsapp/status"],
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 animate-pulse">
        <div className="border-b border-neutral-200 p-4">
          <div className="h-5 bg-gray-200 rounded w-3/4"></div>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          </div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!apiStatus) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <div className="border-b border-neutral-200 p-4">
          <h2 className="font-heading font-semibold">WhatsApp API Status</h2>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <span className="inline-flex h-3 w-3 rounded-full bg-red-500 mr-2"></span>
            <span className="text-sm font-medium text-neutral-800">Not Connected</span>
          </div>
          <p className="text-sm text-neutral-600 mb-4">WhatsApp Business API is not configured</p>
          <a 
            href="/settings/api" 
            className="text-primary hover:text-primary-dark text-sm font-medium"
          >
            Configure API
          </a>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected":
        return "bg-green-500";
      case "disconnected":
        return "bg-red-500";
      case "pending":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getWebhookStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-600";
      case "inactive":
        return "text-yellow-600";
      case "error":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
      <div className="border-b border-neutral-200 p-4">
        <h2 className="font-heading font-semibold">WhatsApp API Status</h2>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <span className={`inline-flex h-3 w-3 rounded-full ${getStatusColor(apiStatus.status)} mr-2`}></span>
            <span className="text-sm font-medium text-neutral-800 capitalize">{apiStatus.status}</span>
          </div>
          <span className="text-xs text-neutral-500">Last checked: {apiStatus.lastChecked}</span>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-neutral-600">Business Profile:</span>
            <span className="text-sm font-medium text-neutral-800">{apiStatus.businessProfile}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-neutral-600">Phone Number:</span>
            <span className="text-sm font-medium text-neutral-800">{apiStatus.phoneNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-neutral-600">API Version:</span>
            <span className="text-sm font-medium text-neutral-800">{apiStatus.apiVersion}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-neutral-600">Webhook:</span>
            <span className={`text-sm font-medium ${getWebhookStatusColor(apiStatus.webhook)} capitalize`}>
              {apiStatus.webhook}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
