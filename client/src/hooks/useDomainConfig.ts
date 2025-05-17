import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { DomainConfig } from "@shared/schema";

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
      return apiRequest("POST", "/api/domain", data);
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
      return apiRequest("POST", "/api/domain/verify");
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
      return apiRequest("DELETE", "/api/domain");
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
      return apiRequest("GET", "/api/domain/export");
    },
  });
}