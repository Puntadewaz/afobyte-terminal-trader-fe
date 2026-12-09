import { http } from "@/services/api/http";

export interface CapitalSimulationInput {
  deposit_amount: number;
  target_amount: number;
  duration_days: number;
  assumed_net_return_per_trade_pct?: number;
}

export interface CapitalSimulationResult {
  deposit_amount: number;
  target_amount: number;
  duration_days: number;
  assumed_net_return_per_trade_pct: number;
  required_growth_pct: number;
  required_daily_growth_pct: number;
  required_trades: number;
  required_trades_per_day: number;
  feasibility: "possible" | "aggressive" | "very_aggressive";
}

export function simulateCapitalPlan(input: CapitalSimulationInput): Promise<CapitalSimulationResult> {
  return http<CapitalSimulationResult>("/api/v1/capital-planning/simulate", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
