"use client";

import { useMutation } from "@tanstack/react-query";
import { simulateCapitalPlan } from "@/services/api/capital";

export function useSimulateCapitalPlanMutation() {
  return useMutation({ mutationFn: simulateCapitalPlan });
}
