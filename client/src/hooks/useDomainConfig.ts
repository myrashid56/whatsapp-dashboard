import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// Hook to get the current domain configuration
export function useDomainConfig() {
  return useQuery({
    queryKey: ['/api/domain'],
    retry: false
  });
}

// Hook to update domain configuration
export function useUpdateDomainConfig() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { domain: string, sslEnabled?: boolean }) => {
      return apiRequest('/api/domain', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/domain'] });
    },
  });
}

// Hook to verify a domain
export function useVerifyDomain() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => {
      return apiRequest('/api/domain/verify', {
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/domain'] });
    },
  });
}

// Hook to delete a domain configuration
export function useDeleteDomain() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => {
      return apiRequest('/api/domain', {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/domain'] });
    },
  });
}

// Hook to export the application package
export function useExportApplication() {
  return useMutation({
    mutationFn: () => {
      return apiRequest('/api/domain/export');
    }
  });
}