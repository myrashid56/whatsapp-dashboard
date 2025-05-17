import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { DomainConfig } from "@shared/schema";

// Helper function to make API requests with proper options
const makeApiRequest = async (url: string, options = {}) => {
  return apiRequest(url, options);
};

// Get domain configuration
export function useDomainConfig() {
  return useQuery({
    queryKey: ["/api/domain"],
    retry: false,
  });
}

// Add or update domain configuration
export function useUpdateDomainConfig() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { domain: string; sslEnabled?: boolean }) => {
      return makeApiRequest("/api/domain", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/domain"] });
    },
  });
}

// Verify domain
export function useVerifyDomain() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      return makeApiRequest("/api/domain/verify", {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/domain"] });
    },
  });
}

// Delete domain configuration
export function useDeleteDomain() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      return makeApiRequest("/api/domain", {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/domain"] });
    },
  });
}

// Export application for self-hosting
export function useExportApplication() {
  return useMutation({
    mutationFn: async () => {
      return makeApiRequest("/api/domain/export");
    },
  });
}