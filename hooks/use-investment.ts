"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import {
  createThesis,
  fetchAllocation,
  fetchAllocationTargets,
  fetchMonthlyReport,
  fetchPendingBuys,
  fetchPerformance,
  fetchTheses,
  reviewThesis,
  saveAllocationTargets,
  type AssetClass,
  type BenchmarkId,
  type ThesisInput,
} from "@/services/api/investment";

export function usePerformanceQuery(benchmark: BenchmarkId) {
  return useQuery({
    queryKey: ["performance", benchmark],
    queryFn: () => fetchPerformance(benchmark),
  });
}

export function useAllocationQuery(budget?: number) {
  return useQuery({
    queryKey: ["allocation", budget ?? "default"],
    queryFn: () => fetchAllocation(budget),
  });
}

export function useAllocationTargetsQuery() {
  return useQuery({ queryKey: ["allocation", "targets"], queryFn: fetchAllocationTargets });
}

export function useSaveAllocationTargetsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (targets: { asset_class: AssetClass; target_pct: number }[]) => saveAllocationTargets(targets),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["allocation"] }),
  });
}

export function useThesesQuery(options: { dueOnly?: boolean } = {}) {
  return useQuery({
    queryKey: ["theses", options.dueOnly ? "due" : "all"],
    queryFn: () => fetchTheses(options),
  });
}

export function usePendingBuysQuery() {
  return useQuery({ queryKey: ["theses", "pending-buys"], queryFn: fetchPendingBuys });
}

export function useCreateThesisMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ThesisInput) => createThesis(input),
    onSuccess: () => invalidateThesisViews(queryClient),
  });
}

export function useReviewThesisMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) => reviewThesis(id, note),
    onSuccess: () => invalidateThesisViews(queryClient),
  });
}

function invalidateThesisViews(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["theses"] }),
    queryClient.invalidateQueries({ queryKey: ["reports"] }),
  ]);
}

/** Called after any portfolio transaction change, since every investment view is derived from the ledger. */
export function invalidateInvestmentViews(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["performance"] }),
    queryClient.invalidateQueries({ queryKey: ["allocation"] }),
    queryClient.invalidateQueries({ queryKey: ["reports"] }),
    queryClient.invalidateQueries({ queryKey: ["theses"] }),
  ]);
}

export function useMonthlyReportQuery(month: string) {
  return useQuery({
    queryKey: ["reports", "monthly", month],
    queryFn: () => fetchMonthlyReport(month),
  });
}
