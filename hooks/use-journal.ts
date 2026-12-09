"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJournal, fetchJournalStats, saveJournalEntry } from "@/services/api/journal";

export function useJournalQuery() {
  return useQuery({ queryKey: ["journal"], queryFn: fetchJournal });
}

export function useJournalStatsQuery() {
  return useQuery({ queryKey: ["journal", "stats"], queryFn: fetchJournalStats });
}

export function useSaveJournalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveJournalEntry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["journal"] }),
  });
}
