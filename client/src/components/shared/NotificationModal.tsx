import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface Notification {
  id: string;
  type: "message" | "alert" | "success";
  title: string;
  content: string;
  timestamp: string;
  read: boolean;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationModal({ isOpen, onClose }: NotificationModalProps) {
  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: isOpen,
  });

  const getNotificationTypeIcon = (type: string) => {
    switch (type) {
      case "message":
        return "fas fa-bell";
      case "alert":
        return "fas fa-exclamation-triangle";
      case "success":
        return "fas fa-check-circle";
      default:
        return "fas fa-bell";
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case "message":
        return "bg-blue-50 border-blue-100";
      case "alert":
        return "bg-yellow-50 border-yellow-100";
      case "success":
        return "bg-green-50 border-green-100";
      default:
        return "bg-gray-50 border-gray-100";
    }
  };

  const getNotificationIconColor = (type: string) => {
    switch (type) {
      case "message":
        return "bg-blue-100 text-blue-600";
      case "alert":
        return "bg-yellow-100 text-yellow-600";
      case "success":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getNotificationTitleColor = (type: string) => {
    switch (type) {
      case "message":
        return "text-blue-800";
      case "alert":
        return "text-yellow-800";
      case "success":
        return "text-green-800";
      default:
        return "text-gray-800";
    }
  };

  const getNotificationContentColor = (type: string) => {
    switch (type) {
      case "message":
        return "text-blue-700";
      case "alert":
        return "text-yellow-700";
      case "success":
        return "text-green-700";
      default:
        return "text-gray-700";
    }
  };

  const getNotificationTimestampColor = (type: string) => {
    switch (type) {
      case "message":
        return "text-blue-500";
      case "alert":
        return "text-yellow-500";
      case "success":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogTitle className="flex justify-between items-center">
          <span>Notifications</span>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800">
            <i className="fas fa-times"></i>
          </button>
        </DialogTitle>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-3 bg-gray-100 rounded-lg">
                  <div className="flex">
                    <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                    <div className="ml-3 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 text-gray-500 mb-4">
                <i className="fas fa-bell-slash text-xl"></i>
              </div>
              <p className="text-neutral-600">No notifications to display</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div key={notification.id} className={`p-3 rounded-lg border ${getNotificationTypeColor(notification.type)}`}>
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center justify-center h-8 w-8 rounded-full ${getNotificationIconColor(notification.type)}`}>
                      <i className={getNotificationTypeIcon(notification.type)}></i>
                    </span>
                  </div>
                  <div className="ml-3">
                    <h3 className={`text-sm font-medium ${getNotificationTitleColor(notification.type)}`}>
                      {notification.title}
                    </h3>
                    <p className={`mt-1 text-sm ${getNotificationContentColor(notification.type)}`}>
                      {notification.content}
                    </p>
                    <p className={`mt-1 text-xs ${getNotificationTimestampColor(notification.type)}`}>
                      {notification.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <DialogFooter className="flex gap-2 mt-2">
          <Button variant="outline" onClick={onClose} className="flex-1 sm:flex-none">
            Close
          </Button>
          <Link href="/notifications">
            <Button className="flex-1 sm:flex-none">View All</Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
