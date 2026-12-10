import { http } from "@/services/api/http";

export interface UsdIdrRate {
  base: "USD";
  quote: "IDR";
  rate: number;
  rate_date: string;
  fetched_at: string;
  source: string;
  cache: "hit" | "miss";
}

export function fetchUsdIdrRate(): Promise<UsdIdrRate> {
  return http<UsdIdrRate>("/api/v1/fx/usd-idr");
}
