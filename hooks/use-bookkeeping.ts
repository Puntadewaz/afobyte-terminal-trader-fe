"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchBookkeepingEntries,
  fetchBookkeepingReport,
  saveBookkeepingEntry,
} from "@/services/api/bookkeeping";

export function useBookkeepingReportQuery() {
  return useQuery({ queryKey: ["bookkeeping", "report"], queryFn: fetchBookkeepingReport });
}

export function useBookkeepingEntriesQuery() {
  return useQuery({ queryKey: ["bookkeeping", "entries"], queryFn: fetchBookkeepingEntries });
}

export function useSaveBookkeepingEntryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveBookkeepingEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookkeeping"] }),
  });
}
