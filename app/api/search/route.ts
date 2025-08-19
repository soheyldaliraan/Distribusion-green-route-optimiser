import { NextRequest, NextResponse } from 'next/server';
import { DistribusionAPI } from '@/lib/api/distribusion';
import { generateComparisonRoutes, calculateDistance } from '@/lib/utils/emissions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { origin, destination, departureDate, passengers } = body;

    if (!origin || !destination || !departureDate) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Initialize API client
    const distribusionApi = new DistribusionAPI();

    // Get bus routes from Distribusion (using mock data for demo)
    const busRoutes = await distribusionApi.searchConnections({
      origin,
      destination,
      departureDate,
      passengers: passengers || 1,
    });

    // Generate comparison routes for other transport modes
    const comparisonRoutes = generateComparisonRoutes(
      busRoutes[0]?.origin || {
        id: 'origin',
        name: origin,
        city: origin,
        country: 'Germany',
        coordinates: { lat: 52.520, lng: 13.405 } // Berlin default
      },
      busRoutes[0]?.destination || {
        id: 'destination',
        name: destination,
        city: destination,
        country: 'Germany',
        coordinates: { lat: 48.135, lng: 11.582 } // Munich default
      },
      departureDate,
      busRoutes
    );

    // Combine all routes
    const allRoutes = [...busRoutes, ...comparisonRoutes];

    // Sort by emissions (greenest first)
    allRoutes.sort((a, b) => a.co2Emissions - b.co2Emissions);

    return NextResponse.json({
      searchParams: body,
      routes: allRoutes,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Failed to search routes' },
      { status: 500 }
    );
  }
}
