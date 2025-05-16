import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import StatusBadge from "@/components/shared/StatusBadge";

interface Message {
  id: string;
  contact: {
    id: string;
    name: string;
    phone: string;
    initials: string;
    avatarColor: string;
  };
  content: string;
  timestamp: string;
  status: "read" | "delivered" | "sent" | "replied" | "failed";
}

export default function RecentMessages() {
  const { data: messages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages/recent"],
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "read":
        return "fas fa-check-double";
      case "delivered":
        return "fas fa-check";
      case "sent":
        return "fas fa-paper-plane";
      case "replied":
        return "fas fa-reply";
      case "failed":
        return "fas fa-exclamation-circle";
      default:
        return "fas fa-clock";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "read":
        return "bg-green-100 text-green-800";
      case "delivered":
        return "bg-yellow-100 text-yellow-800";
      case "sent":
        return "bg-blue-100 text-blue-800";
      case "replied":
        return "bg-blue-100 text-blue-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 mb-6">
      <div className="border-b border-neutral-200 p-4">
        <h2 className="font-heading font-semibold">Recent Messages</h2>
      </div>
      <div className="p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left text-neutral-500 text-sm">
                <th className="pb-3 font-medium">Contact</th>
                <th className="pb-3 font-medium">Message</th>
                <th className="pb-3 font-medium">Time</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-neutral-500">
                    Loading recent messages...
                  </td>
                </tr>
              ) : !messages || messages.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-neutral-500">
                    No recent messages to display
                  </td>
                </tr>
              ) : (
                messages.map((message) => (
                  <tr key={message.id} className="border-t border-neutral-100">
                    <td className="py-3 pr-4">
                      <div className="flex items-center">
                        <div className={`h-8 w-8 rounded-full ${message.contact.avatarColor} flex items-center justify-center mr-3`}>
                          <span className="text-sm font-medium">{message.contact.initials}</span>
                        </div>
                        <div>
                          <p className="font-medium text-neutral-800">{message.contact.name}</p>
                          <p className="text-xs text-neutral-500">{message.contact.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-neutral-600 text-sm">{message.content}</td>
                    <td className="py-3 pr-4 text-neutral-500 text-sm">{message.timestamp}</td>
                    <td className="py-3">
                      <StatusBadge 
                        status={message.status}
                        icon={getStatusIcon(message.status)}
                        color={getStatusColor(message.status)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-center">
          <Link href="/messages">
            <a className="text-primary-dark text-sm font-medium hover:text-primary">
              View all messages
            </a>
          </Link>
        </div>
      </div>
    </div>
  );
}
