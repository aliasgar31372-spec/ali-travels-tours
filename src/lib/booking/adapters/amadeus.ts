import type {
  FlightInventoryOffer,
  FlightSearchParams,
  HotelInventoryOffer,
  HotelSearchParams,
  ProviderEnvironment,
  ProviderResult,
  RefundStatusOutcome,
  ReservationOutcome,
  ReservationRequest,
  TravelBookingProvider,
} from "../types";

/**
 * Amadeus GDS Adapter Skeleton (Phase 2).
 * NEVER fabricates live flight or hotel availability.
 * Fails closed unless credentials, supplier agreement, and compliance approvals are active.
 */
export class AmadeusAdapter implements TravelBookingProvider {
  readonly code = "amadeus" as const;
  readonly displayName = "Amadeus GDS";
  readonly environment: ProviderEnvironment;

  constructor(env?: ProviderEnvironment) {
    this.environment =
      env ??
      (process.env.TRAVEL_PROVIDER_ENV === "production" ? "production" : "sandbox");
  }

  isConfigured(): boolean {
    return Boolean(
      process.env.AMADEUS_CLIENT_ID?.trim() &&
        process.env.AMADEUS_CLIENT_SECRET?.trim()
    );
  }

  private notReady<T>(action: string): ProviderResult<T> {
    if (!this.isConfigured()) {
      return {
        ok: false,
        provider: this.code,
        environment: this.environment,
        errorCode: "PROVIDER_NOT_CONFIGURED",
        message: `Amadeus ${action} is disabled: API credentials (AMADEUS_CLIENT_ID / AMADEUS_CLIENT_SECRET) are not configured.`,
      };
    }
    return {
      ok: false,
      provider: this.code,
      environment: this.environment,
      errorCode: "SUPPLIER_AGREEMENT_REQUIRED",
      message: `Amadeus ${action} requires an active commercial supplier agreement, certification testing, and compliance authorization.`,
    };
  }

  async searchFlights(_params: FlightSearchParams): Promise<ProviderResult<FlightInventoryOffer[]>> {
    return this.notReady("flight search");
  }
  async priceFlightOffer(_offerId: string): Promise<ProviderResult<FlightInventoryOffer>> {
    return this.notReady("flight pricing");
  }
  async searchHotels(_params: HotelSearchParams): Promise<ProviderResult<HotelInventoryOffer[]>> {
    return this.notReady("hotel search");
  }
  async priceHotelOffer(_offerId: string): Promise<ProviderResult<HotelInventoryOffer>> {
    return this.notReady("hotel pricing");
  }
  async createReservation(_req: ReservationRequest): Promise<ProviderResult<ReservationOutcome>> {
    return this.notReady("reservation creation");
  }
  async confirmBooking(_bookingRef: string): Promise<ProviderResult<ReservationOutcome>> {
    return this.notReady("booking confirmation");
  }
  async cancelBooking(_bookingRef: string, _reason: string): Promise<ProviderResult<ReservationOutcome>> {
    return this.notReady("booking cancellation");
  }
  async getRefundStatus(_refundRef: string): Promise<ProviderResult<RefundStatusOutcome>> {
    return this.notReady("refund status lookup");
  }
}
