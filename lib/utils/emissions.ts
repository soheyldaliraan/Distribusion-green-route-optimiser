// Emissions calculation utilities
import { Route, TransportMode, EmissionsComparison } from '@/types';

// Average CO2 emissions per passenger per km (in kg)
// Sources: European Environment Agency, DEFRA
const EMISSIONS_FACTORS: Record<TransportMode, number> = {
  bus: 0.068,      // Modern coach/bus
  train: 0.041,    // Electric train (European average)
  flight: 0.255,   // Domestic flight including radiative forcing
  car: 0.171,      // Average car with 1.5 passengers
};

// Calculate distance between two coordinates using Haversine formula
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  // If coordinates are missing (0,0) fall back to a reasonable average distance (e.g. 500 km)
  if (!lat1 || !lon1 || !lat2 || !lon2) {
    return 500;
  }

  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Calculate CO2 emissions for a route
export function calculateEmissions(
  mode: TransportMode,
  distanceKm: number,
  passengers: number = 1
): number {
  const emissionsFactor = EMISSIONS_FACTORS[mode];
  return emissionsFactor * distanceKm * passengers;
}

// Generate mock routes for other transport modes
export function generateComparisonRoutes(
  origin: any,
  destination: any,
  departureDate: string,
  busRoutes: Route[]
): Route[] {
  const distance = calculateDistance(
    origin.coordinates.lat,
    origin.coordinates.lng,
    destination.coordinates.lat,
    destination.coordinates.lng
  );

  const baseDate = new Date(departureDate);
  const comparisonRoutes: Route[] = [];

  const fallbackOrigin = busRoutes[0]?.origin || origin;
  const fallbackDestination = busRoutes[0]?.destination || destination;

  // Generate train routes
  comparisonRoutes.push(
    {
      id: 'db-ice-001',
      mode: 'train' as TransportMode,
      carrier: 'Deutsche Bahn (ICE)',
      origin: fallbackOrigin,
      destination: fallbackDestination,
      departure: new Date(baseDate.setHours(7, 15)).toISOString(),
      arrival: new Date(baseDate.setHours(11, 30)).toISOString(),
      duration: 255,
      price: { amount: 89.00, currency: 'EUR' },
      co2Emissions: calculateEmissions('train', distance),
      availableSeats: 50,
      amenities: ['WiFi', 'Restaurant', 'Power outlets', 'First class available'],
    },
    {
      id: 'db-ic-002',
      mode: 'train' as TransportMode,
      carrier: 'Deutsche Bahn (IC)',
      origin: fallbackOrigin,
      destination: fallbackDestination,
      departure: new Date(baseDate.setHours(13, 45)).toISOString(),
      arrival: new Date(baseDate.setHours(19, 15)).toISOString(),
      duration: 330,
      price: { amount: 59.00, currency: 'EUR' },
      co2Emissions: calculateEmissions('train', distance),
      availableSeats: 30,
      amenities: ['WiFi', 'Power outlets'],
    }
  );

  // Generate flight routes
  comparisonRoutes.push(
    {
      id: 'lh-001',
      mode: 'flight' as TransportMode,
      carrier: 'Lufthansa',
      origin: {
        ...fallbackOrigin,
        name: 'Berlin Brandenburg Airport',
        id: 'ber'
      },
      destination: {
        ...fallbackDestination,
        name: 'Munich Airport',
        id: 'muc'
      },
      departure: new Date(baseDate.setHours(9, 30)).toISOString(),
      arrival: new Date(baseDate.setHours(10, 45)).toISOString(),
      duration: 75,
      price: { amount: 125.00, currency: 'EUR' },
      co2Emissions: calculateEmissions('flight', distance),
      amenities: ['In-flight service'],
    },
    {
      id: 'ew-002',
      mode: 'flight' as TransportMode,
      carrier: 'Eurowings',
      origin: {
        ...fallbackOrigin,
        name: 'Berlin Brandenburg Airport',
        id: 'ber'
      },
      destination: {
        ...fallbackDestination,
        name: 'Munich Airport',
        id: 'muc'
      },
      departure: new Date(baseDate.setHours(18, 15)).toISOString(),
      arrival: new Date(baseDate.setHours(19, 30)).toISOString(),
      duration: 75,
      price: { amount: 89.00, currency: 'EUR' },
      co2Emissions: calculateEmissions('flight', distance),
      amenities: ['Basic service'],
    }
  );

  // Generate car route
  comparisonRoutes.push({
    id: 'car-001',
    mode: 'car' as TransportMode,
    carrier: 'Private Car',
    origin: fallbackOrigin,
    destination: fallbackDestination,
    departure: departureDate,
    arrival: new Date(new Date(departureDate).getTime() + 6 * 60 * 60 * 1000).toISOString(),
    duration: 360,
    price: { 
      amount: distance * 0.35, // Estimated cost per km including fuel, tolls, wear
      currency: 'EUR' 
    },
    co2Emissions: calculateEmissions('car', distance),
    amenities: ['Flexible departure', 'Door-to-door', 'Privacy'],
  });

  return comparisonRoutes;
}

// Calculate green score and comparisons
export function calculateGreenScore(route: Route, allRoutes: Route[]): EmissionsComparison {
  const flightRoute = allRoutes.find(r => r.mode === 'flight');
  const maxEmissions = Math.max(...allRoutes.map(r => r.co2Emissions));
  const minEmissions = Math.min(...allRoutes.map(r => r.co2Emissions));
  
  const savingsVsFlight = flightRoute 
    ? flightRoute.co2Emissions - route.co2Emissions 
    : 0;
  
  const savingsPercentage = flightRoute 
    ? ((savingsVsFlight / flightRoute.co2Emissions) * 100) 
    : 0;
  
  // Green score: 100 for lowest emissions, 0 for highest
  const greenScore = maxEmissions === minEmissions 
    ? 100 
    : Math.round(((maxEmissions - route.co2Emissions) / (maxEmissions - minEmissions)) * 100);

  return {
    mode: route.mode,
    totalEmissions: route.co2Emissions,
    savingsVsFlight,
    savingsPercentage,
    greenScore
  };
}

// Format emissions for display
export function formatEmissions(emissions: number): string {
  if (emissions < 1) {
    return `${(emissions * 1000).toFixed(0)}g CO₂`;
  }
  return `${emissions.toFixed(1)}kg CO₂`;
}

// Get emoji for transport mode
export function getTransportEmoji(mode: TransportMode): string {
  const emojis: Record<TransportMode, string> = {
    bus: '🚌',
    train: '🚆',
    flight: '✈️',
    car: '🚗'
  };
  return emojis[mode] || '🚌';
}

// Get color for green score
export function getGreenScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-lime-600';
  if (score >= 40) return 'text-yellow-600';
  if (score >= 20) return 'text-orange-600';
  return 'text-red-600';
}

// Get background color for green score badge
export function getGreenScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
  if (score >= 60) return 'bg-lime-100 text-lime-800 border-lime-200';
  if (score >= 40) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  if (score >= 20) return 'bg-orange-100 text-orange-800 border-orange-200';
  return 'bg-red-100 text-red-800 border-red-200';
}
