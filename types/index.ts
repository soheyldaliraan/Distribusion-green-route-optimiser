// Types for the Green Route Optimizer application

export interface Location {
  id: string;
  name: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers: number;
}

export type TransportMode = 'bus' | 'train' | 'flight' | 'car';

export interface Route {
  id: string;
  mode: TransportMode;
  carrier: string;
  origin: Location;
  destination: Location;
  departure: string;
  arrival: string;
  duration: number; // in minutes
  price: {
    amount: number;
    currency: string;
  };
  co2Emissions: number; // in kg
  availableSeats?: number;
  amenities?: string[];
  stops?: Location[];
}

export interface ComparisonResult {
  searchParams: SearchParams;
  routes: Route[];
  timestamp: string;
}

export interface EmissionsComparison {
  mode: TransportMode;
  totalEmissions: number;
  savingsVsFlight: number;
  savingsPercentage: number;
  greenScore: number; // 0-100
}

export interface DistribusionApiResponse {
  marketing_carriers: Array<{
    id: string;
    name: string;
    logo: string;
  }>;
  connections: Array<{
    id: string;
    duration: number;
    departure: {
      station: string;
      city: string;
      country: string;
      time: string;
    };
    arrival: {
      station: string;
      city: string;
      country: string;
      time: string;
    };
    segments: Array<{
      segment_id: string;
      marketing_carrier: string;
      departure: {
        station: string;
        time: string;
      };
      arrival: {
        station: string;
        time: string;
      };
    }>;
    prices: {
      adult: {
        total: number;
        currency: string;
      };
    };
  }>;
}
