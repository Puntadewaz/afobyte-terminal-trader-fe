"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createAlert, deleteAlert, fetchAlerts, sendAlertTest } from "@/services/api/alerts";

export function useAlertsQuery() {
  return useQuery({ queryKey: ["alerts"], queryFn: fetchAlerts });
}

export function useCreateAlertMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAlert,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

export function useDeleteAlertMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAlert,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alerts"] }),
  });
}

export function useAlertTestMutation() {
  return useMutation({ mutationFn: sendAlertTest });
}
