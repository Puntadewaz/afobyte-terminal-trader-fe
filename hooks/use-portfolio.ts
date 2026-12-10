"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { invalidateInvestmentViews } from "@/hooks/use-investment";
import {
  commitTransactionImport,
  fetchPortfolio,
  fetchPortfolioAnalytics,
  fetchTransactions,
  previewTransactionImport,
  saveHolding,
  saveTransaction,
  type ImportRequest,
  type PortfolioHoldingInput,
  type PortfolioTransactionInput,
} from "@/services/api/portfolio";

export function usePortfolioQuery() {
  return useQuery({ queryKey: ["portfolio"], queryFn: fetchPortfolio });
}

export function usePortfolioAnalyticsQuery() {
  return useQuery({ queryKey: ["portfolio", "analytics"], queryFn: fetchPortfolioAnalytics });
}

export function useTransactionsQuery() {
  return useQuery({ queryKey: ["portfolio", "transactions"], queryFn: fetchTransactions });
}

export function useSaveHoldingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PortfolioHoldingInput) => saveHolding(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["portfolio"] }),
  });
}

export function useSaveTransactionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PortfolioTransactionInput) => saveTransaction(input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["portfolio"] }),
        invalidateInvestmentViews(queryClient),
      ]),
  });
}

export function useImportPreviewMutation() {
  return useMutation({
    mutationFn: (input: ImportRequest) => previewTransactionImport(input),
  });
}

export function useCommitImportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ImportRequest) => commitTransactionImport(input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["portfolio"] }),
        invalidateInvestmentViews(queryClient),
      ]),
  });
}
