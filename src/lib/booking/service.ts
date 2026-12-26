import { evaluateCompliance } from "@/lib/compliance/engine";
import {
  getGlobalComplianceState,
  getJurisdictionProfile,
} from "@/lib/data/store";
import type { CustomerProvinceCode, ProvinceCode } from "@/types/database";
import { AmadeusAdapter } from "./adapters/amadeus";
import { TravelportAdapter } from "./adapters/travelport";
import type {
  FlightInventoryOffer,
  FlightSearchParams,
  ProviderResult,
  TravelBookingProvider,
} from "./types";

export function getProviderRegistry(): TravelBookingProvider[] {
  return [new AmadeusAdapter(), new TravelportAdapter()];
}

export async function runComplianceGatedFlightSearch(
  providerCode: "amadeus" | "travelport",
  params: FlightSearchParams,
  customerProvince: CustomerProvinceCode = "AB"
): Promise<ProviderResult<FlightInventoryOffer[]>> {
  const provider =
    providerCode === "travelport" ? new TravelportAdapter() : new AmadeusAdapter();

  const [profile, globalState] = await Promise.all([
    getJurisdictionProfile(params.operatingProvince as ProvinceCode),
    getGlobalComplianceState(),
  ]);

  const check = evaluateCompliance({
    operatingProvince: params.operatingProvince,
    customerProvince,
    requestedAction: "commercial_booking",
    profile,
    globalState,
  });

  if (!check.allowed) {
    return {
      ok: false,
      provider: provider.code,
      environment: provider.environment,
      errorCode: "COMPLIANCE_BLOCKED",
      message: check.message,
    };
  }

  return provider.searchFlights(params);
}
