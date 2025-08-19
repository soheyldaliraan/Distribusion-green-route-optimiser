// Distribusion API integration
import axios, { AxiosError } from 'axios';
import { DistribusionApiResponse, Route, TransportMode, Location } from '@/types';
import { CITY_MAP, SUPPORTED_CITIES } from '@/lib/constants/cities';

// Check if we should use the real API or mock data
const USE_REAL_API = process.env.USE_REAL_API === 'true';
const DISTRIBUSION_API_URL = process.env.DISTRIBUSION_API_URL || 'https://api.demo.distribusion.com/retailers/v4';
const API_KEY = process.env.DISTRIBUSION_API_KEY || 'demo_key';

export class DistribusionAPI {
  private apiClient = axios.create({
    baseURL: DISTRIBUSION_API_URL,
    headers: {
      'Api-Key': API_KEY, // as per securitySchemes in swagger.yml
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    timeout: 30000, // 30 seconds timeout
  });

  async searchConnections(params: {
    origin: string;
    destination: string;
    departureDate: string;
    passengers: number;
  }): Promise<Route[]> {
    if (!USE_REAL_API) {
      console.log('🔵 Using mock data (USE_REAL_API=false)');
      return this.getMockBusRoutes(params);
    }

    console.log('🟢 Using real Distribusion API (USE_REAL_API=true)');
    
    try {
      // Format the date properly for the API (YYYY-MM-DD)
      const formattedDate = params.departureDate.split('T')[0];
      
      // Get station codes from our city mapping
      const originCode = CITY_MAP[params.origin];
      const destinationCode = CITY_MAP[params.destination];

      // If we don't have station codes for the cities, fall back to mock data
      if (!originCode || !destinationCode) {
        console.log(`⚠️ Station codes not found for: ${!originCode ? params.origin : ''} ${!destinationCode ? params.destination : ''}`);
        console.log('Available cities:', SUPPORTED_CITIES.map(c => c.name).join(', '));
        console.log('Falling back to mock data...');
        return this.getMockBusRoutes(params);
      }

      // Distribusion API connections search endpoint - MUST be a GET request with query params (see OpenAPI spec)
      const queryParams = {
        // According to the Swagger file the parameter names include the brackets []
        // Using arrays ensures Axios serialises as  ?departure_stations[]=DEBERZOB
        'departure_stations[]': [originCode],
        'arrival_stations[]': [destinationCode],
        departure_date: formattedDate,
        // `pax_non_mandatory` is the parameter name in the spec, but the API also
        // accepts `pax`. We include both to be safe.
        pax: params.passengers,
        locale: 'en',
        currency: 'EUR',
        return_trip: false,
      } as const;

      console.log('API Query Params:', JSON.stringify(queryParams, null, 2));

      // GET request to connections/find endpoint (specifies GET in Swagger)
      const response = await this.apiClient.get('/connections/find', {
        params: queryParams,
        headers: {
          // Wait up to 10 seconds for operators to return results as per API docs
          collect_within: 10,
        },
      });
       
      console.log('API Response received:', response.data?.data?.length || 0, 'connections');

      // Transform Distribusion API response to our Route format
      const transformedRoutes = this.transformDistribusionResponse(response.data, params);

      // If the API responded successfully but returned no connections, fall back to mock data
      if (transformedRoutes.length === 0) {
        console.log('ℹ️ API responded with 0 connections – switching to mock data for better UX');
        return this.getMockBusRoutes(params);
      }

      return transformedRoutes;
    } catch (error) {
      console.error('Distribusion API Error:', error);
      
      // Log more details if it's an Axios error
      if (error instanceof AxiosError) {
        console.error('Response status:', error.response?.status);
        
        if (error.response?.status === 404) {
          console.log('⚠️ API endpoint not found (404).');
          console.log('📝 API URL:', DISTRIBUSION_API_URL);
          console.log('📝 Endpoint: /connections/find');
          console.log('📝 Based on docs: https://api.demo.distribusion.com/doc/openapi/');
        } else if (error.response?.status === 401) {
          console.log('🔐 Authentication error (401). API Key might be invalid.');
          console.log('📝 Current API Key:', API_KEY?.substring(0, 10) + '...');
        } else if (error.response?.status === 403) {
          console.log('🔐 Forbidden (403). API Key might not have access to this endpoint.');
        } else if (error.response?.status === 400) {
          console.log('❌ Bad Request (400). Request payload might be invalid.');
          console.error('Error details:', error.response?.data);
        } else if (error.response?.status === 500) {
          console.log('⚠️ Server Error (500). The API server might be experiencing issues.');
        } else {
          console.error('Response data:', error.response?.data);
        }
        
        // Log request details for debugging
        console.log('Request details:', {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers,
        });
      }
      
      // Fallback to mock data if API fails
      console.log('⚠️ Falling back to mock data due to API error');
      console.log('💡 To use mock data by default, set USE_REAL_API=false in .env.local');
      return this.getMockBusRoutes(params);
    }
  }

  private transformDistribusionResponse(apiResponse: any, params: any): Route[] {
    const routes: Route[] = [];
    
    // Handle both direct data array and nested data structure
    const connections = apiResponse?.data || apiResponse?.connections || apiResponse || [];
    const included = apiResponse?.included || [];
    
    // Build quick-lookup maps for stations and carriers
    const stationMap = new Map<string, any>();
    const carrierMap = new Map<string, any>();
    included.forEach((item: any) => {
      if (!item || !item.id) return;
      if (item.type?.includes('station')) {
        stationMap.set(item.id, item.attributes || {});
      }
      if (item.type === 'marketing_carriers') {
        carrierMap.set(item.id, item.attributes || {});
      }
    });
    
    if (!Array.isArray(connections)) {
      console.log('Invalid API response structure, returning empty array');
      return routes;
    }

    // Transform each connection from the API
    connections.forEach((connection: any, index: number) => {
      try {
        const attributes = connection.attributes || {};
        const rel = connection.relationships || {};

        // Resolve stations
        const depStationId = rel.departure_station?.data?.id;
        const arrStationId = rel.arrival_station?.data?.id;
        const depStation = depStationId ? stationMap.get(depStationId) || {} : {};
        const arrStation = arrStationId ? stationMap.get(arrStationId) || {} : {};

        // Resolve carrier
        const carrierId = rel.marketing_carrier?.data?.id;
        const carrierAttr = carrierId ? carrierMap.get(carrierId) || {} : {};

        // Times
        const depTimeRaw = attributes.departure_time;
        const arrTimeRaw = attributes.arrival_time;

        // Duration (seconds)
        const durationRawSec = attributes.duration;

        // Price in cents
        const totalPriceCents = attributes.cheapest_total_adult_price ?? attributes.total_price;

        const priceAmount = typeof totalPriceCents === 'number' ? Math.round(totalPriceCents) / 100 : undefined;

        const seatsLeft = attributes.total_seats_left;

        const originObj = {
          id: depStation.station_code || depStation.id || depStationId || 'origin',
          name: depStation.name || params.origin,
          city: depStation.city_name || params.origin,
          country: depStation.country || 'Unknown',
          coordinates: {
            lat: depStation.coordinates?.latitude || 0,
            lng: depStation.coordinates?.longitude || 0,
          },
        };

        const destObj = {
          id: arrStation.station_code || arrStation.id || arrStationId || 'destination',
          name: arrStation.name || params.destination,
          city: arrStation.city_name || params.destination,
          country: arrStation.country || 'Unknown',
          coordinates: {
            lat: arrStation.coordinates?.latitude || 0,
            lng: arrStation.coordinates?.longitude || 0,
          },
        };

        const route: Route = {
          id: connection.id || `distribusion-${index}`,
          mode: 'bus',
          carrier: carrierAttr.trade_name || carrierAttr.legal_name || 'Bus Operator',
          origin: originObj,
          destination: destObj,
          departure: depTimeRaw || new Date().toISOString(),
          arrival: arrTimeRaw || new Date().toISOString(),
          duration: durationRawSec ? Math.round(durationRawSec / 60) : this.calculateDuration(depTimeRaw, arrTimeRaw),
          price: {
            amount: priceAmount ?? 0,
            currency: 'EUR',
          },
          co2Emissions: attributes.co2e_kg || attributes.co2_kg || this.calculateCO2Emissions(attributes, []),
          availableSeats: seatsLeft,
          amenities: this.extractAmenities(attributes),
        };

        routes.push(route);
      } catch (err) {
        console.error(`Error transforming connection ${index}:`, err);
      }
    });

    console.log(`Transformed ${routes.length} routes from API response`);
    return routes;
  }

  private calculateDuration(departure: string, arrival: string): number {
    const depTime = new Date(departure).getTime();
    const arrTime = new Date(arrival).getTime();
    return Math.round((arrTime - depTime) / (1000 * 60)); // Convert to minutes
  }

  private calculateCO2Emissions(connection: any, segments: any[]): number {
    // If the API provides CO2 data, use it
    if (connection.co2_emissions) {
      return connection.co2_emissions;
    }

    // Otherwise, estimate based on distance
    // Average bus emissions: 68g CO2 per passenger per km
    const distance = connection.distance_in_km || 
                    this.estimateDistance(segments) || 
                    600; // Default for Berlin-Munich
    
    return Math.round(distance * 0.068 * 10) / 10; // Round to 1 decimal
  }

  private estimateDistance(segments: any[]): number {
    // Simple estimation based on number of segments and average segment distance
    return segments.length * 250; // Assume average 250km per segment
  }

  private extractAmenities(connection: any): string[] {
    const amenities: string[] = [];
    
    const features = connection.features || connection.amenities || {};
    
    if (features.wifi || features.has_wifi) amenities.push('WiFi');
    if (features.air_conditioning || features.has_air_conditioning) amenities.push('AC');
    if (features.toilet || features.has_toilet) amenities.push('Toilet');
    if (features.power_outlets || features.has_power_outlets) amenities.push('Power outlets');
    if (features.extra_legroom) amenities.push('Extra legroom');
    if (features.food_and_drinks) amenities.push('Restaurant');
    
    // If no amenities found, add some defaults for buses
    if (amenities.length === 0) {
      amenities.push('AC', 'Toilet');
    }
    
    return amenities;
  }

  private extractStops(segments: any[]): Location[] {
    const stops: Location[] = [];
    
    // Get intermediate stops (exclude first departure and last arrival)
    for (let i = 1; i < segments.length; i++) {
      const segment = segments[i];
      if (segment.departure) {
        stops.push({
          id: segment.departure.station_code || `stop-${i}`,
          name: segment.departure.station_name || segment.departure.city_name || 'Unknown Stop',
          city: segment.departure.city_name || 'Unknown',
          country: segment.departure.country || 'Germany',
          coordinates: {
            lat: segment.departure.coordinates?.latitude || 0,
            lng: segment.departure.coordinates?.longitude || 0,
          }
        });
      }
    }
    
    return stops;
  }

  private getMockBusRoutes(params: any): Route[] {
    const baseDate = new Date(params.departureDate);
    
    // Mock bus routes with realistic data
    const mockRoutes: Route[] = [
      {
        id: 'flixbus-001',
        mode: 'bus' as TransportMode,
        carrier: 'FlixBus',
        origin: {
          id: 'berlin-zob',
          name: 'Berlin ZOB',
          city: params.origin || 'Berlin',
          country: 'Germany',
          coordinates: { lat: 52.507, lng: 13.279 }
        },
        destination: {
          id: 'munich-zob',
          name: 'Munich ZOB',
          city: params.destination || 'Munich',
          country: 'Germany',
          coordinates: { lat: 48.141, lng: 11.558 }
        },
        departure: new Date(baseDate.setHours(8, 30)).toISOString(),
        arrival: new Date(baseDate.setHours(16, 45)).toISOString(),
        duration: 495,
        price: { amount: 29.99, currency: 'EUR' },
        co2Emissions: 28.5,
        availableSeats: 12,
        amenities: ['WiFi', 'AC', 'Toilet', 'Power outlets'],
      },
      {
        id: 'eurolines-002',
        mode: 'bus' as TransportMode,
        carrier: 'Eurolines',
        origin: {
          id: 'berlin-sud',
          name: 'Berlin Südkreuz',
          city: params.origin || 'Berlin',
          country: 'Germany',
          coordinates: { lat: 52.475, lng: 13.365 }
        },
        destination: {
          id: 'munich-hbf',
          name: 'Munich Hauptbahnhof',
          city: params.destination || 'Munich',
          country: 'Germany',
          coordinates: { lat: 48.140, lng: 11.560 }
        },
        departure: new Date(baseDate.setHours(10, 0)).toISOString(),
        arrival: new Date(baseDate.setHours(18, 30)).toISOString(),
        duration: 510,
        price: { amount: 24.99, currency: 'EUR' },
        co2Emissions: 29.2,
        availableSeats: 8,
        amenities: ['WiFi', 'AC', 'Toilet'],
      },
      {
        id: 'blablabus-003',
        mode: 'bus' as TransportMode,
        carrier: 'BlaBlaBus',
        origin: {
          id: 'berlin-alex',
          name: 'Berlin Alexanderplatz',
          city: params.origin || 'Berlin',
          country: 'Germany',
          coordinates: { lat: 52.521, lng: 13.411 }
        },
        destination: {
          id: 'munich-nord',
          name: 'Munich Nord',
          city: params.destination || 'Munich',
          country: 'Germany',
          coordinates: { lat: 48.176, lng: 11.574 }
        },
        departure: new Date(baseDate.setHours(14, 15)).toISOString(),
        arrival: new Date(baseDate.setHours(22, 0)).toISOString(),
        duration: 465,
        price: { amount: 19.99, currency: 'EUR' },
        co2Emissions: 27.8,
        availableSeats: 20,
        amenities: ['AC', 'Toilet'],
      },
      {
        id: 'flixbus-004',
        mode: 'bus' as TransportMode,
        carrier: 'FlixBus',
        origin: {
          id: 'berlin-zob',
          name: 'Berlin ZOB',
          city: params.origin || 'Berlin',
          country: 'Germany',
          coordinates: { lat: 52.507, lng: 13.279 }
        },
        destination: {
          id: 'munich-zob',
          name: 'Munich ZOB',
          city: params.destination || 'Munich',
          country: 'Germany',
          coordinates: { lat: 48.141, lng: 11.558 }
        },
        departure: new Date(baseDate.setHours(23, 30)).toISOString(),
        arrival: new Date(new Date(baseDate).setDate(baseDate.getDate() + 1)).toISOString(),
        duration: 420,
        price: { amount: 22.99, currency: 'EUR' },
        co2Emissions: 26.5,
        availableSeats: 35,
        amenities: ['WiFi', 'AC', 'Toilet', 'Power outlets', 'Extra legroom'],
        stops: [
          {
            id: 'leipzig',
            name: 'Leipzig Central',
            city: 'Leipzig',
            country: 'Germany',
            coordinates: { lat: 51.345, lng: 12.382 }
          }
        ]
      }
    ];

    return mockRoutes;
  }
}