import type { ProvinceCode } from "@/types/database";

export type ProviderEnvironment = "sandbox" | "production";

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children?: number;
  infants?: number;
  cabinClass: "economy" | "premium_economy" | "business" | "first";
  operatingProvince: ProvinceCode;
}

export interface HotelSearchParams {
  destinationCode: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  rooms: number;
  operatingProvince: ProvinceCode;
}

export interface ProviderResult<T> {
  ok: boolean;
  provider: string;
  environment: ProviderEnvironment;
  errorCode?:
    | "PROVIDER_NOT_CONFIGURED"
    | "COMPLIANCE_BLOCKED"
    | "SUPPLIER_AGREEMENT_REQUIRED"
    | "NOT_IMPLEMENTED_LIVE";
  message: string;
  data?: T;
}

export interface FlightInventoryOffer {
  offerId: string;
  provider: string;
  airlineCode: string;
  currency: string;
  totalAmount: number;
  verifiedAt: string;
}

export interface HotelInventoryOffer {
  offerId: string;
  provider: string;
  hotelName: string;
  currency: string;
  totalAmount: number;
  verifiedAt: string;
}

export interface ReservationRequest {
  offerId: string;
  idempotencyKey: string;
  operatingProvince: ProvinceCode;
  customerEmail: string;
}

export interface ReservationOutcome {
  bookingReference: string;
  supplierConfirmationRef: string;
  status: "confirmed" | "pending_confirmation" | "cancelled";
  confirmedAt?: string;
}

export interface RefundStatusOutcome {
  refundReference: string;
  status: "pending" | "partially_refunded" | "refunded" | "denied";
  amount: number;
  currency: string;
}

export interface TravelBookingProvider {
  readonly code: "amadeus" | "travelport";
  readonly displayName: string;
  readonly environment: ProviderEnvironment;
  isConfigured(): boolean;
  searchFlights(params: FlightSearchParams): Promise<ProviderResult<FlightInventoryOffer[]>>;
  priceFlightOffer(offerId: string): Promise<ProviderResult<FlightInventoryOffer>>;
  searchHotels(params: HotelSearchParams): Promise<ProviderResult<HotelInventoryOffer[]>>;
  priceHotelOffer(offerId: string): Promise<ProviderResult<HotelInventoryOffer>>;
  createReservation(req: ReservationRequest): Promise<ProviderResult<ReservationOutcome>>;
  confirmBooking(bookingRef: string): Promise<ProviderResult<ReservationOutcome>>;
  cancelBooking(bookingRef: string, reason: string): Promise<ProviderResult<ReservationOutcome>>;
  getRefundStatus(refundRef: string): Promise<ProviderResult<RefundStatusOutcome>>;
}
