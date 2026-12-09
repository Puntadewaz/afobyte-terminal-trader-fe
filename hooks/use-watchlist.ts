"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addWatchlistItem,
  fetchWatchlist,
  removeWatchlistItem,
  type WatchlistItem,
} from "@/services/api/watchlist";

export function useWatchlistQuery() {
  return useQuery({ queryKey: ["watchlist"], queryFn: fetchWatchlist });
}

export function useAddWatchlistMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addWatchlistItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}

export function useRemoveWatchlistMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (item: Pick<WatchlistItem, "symbol" | "market">) => removeWatchlistItem(item),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}
