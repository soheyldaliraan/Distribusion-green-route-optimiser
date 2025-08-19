'use client';

import { Leaf, TrendingDown, Award, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Route } from '@/types';
import { formatEmissions, calculateGreenScore } from '@/lib/utils/emissions';

interface SustainabilityMetricsProps {
  routes: Route[];
  selectedRoute?: Route;
}

export function SustainabilityMetrics({ routes, selectedRoute }: SustainabilityMetricsProps) {
  const busRoutes = routes.filter(r => r.mode === 'bus');
  const flightRoutes = routes.filter(r => r.mode === 'flight');
  const greenestRoute = routes.reduce((min, r) => r.co2Emissions < min.co2Emissions ? r : min);
  
  const avgBusEmissions = busRoutes.length > 0 
    ? busRoutes.reduce((sum, r) => sum + r.co2Emissions, 0) / busRoutes.length 
    : 0;
    
  const avgFlightEmissions = flightRoutes.length > 0
    ? flightRoutes.reduce((sum, r) => sum + r.co2Emissions, 0) / flightRoutes.length
    : 0;

  const totalSavings = avgFlightEmissions - avgBusEmissions;
  const savingsPercentage = avgFlightEmissions > 0 
    ? ((totalSavings / avgFlightEmissions) * 100) 
    : 0;

  // Calculate trees equivalent (1 tree absorbs ~21kg CO2 per year)
  const treesEquivalent = Math.round(totalSavings / 21 * 12); // Monthly trips

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Leaf className="w-4 h-4 text-green-600" />
            Greenest Option
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-600">
            {formatEmissions(greenestRoute.co2Emissions)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {greenestRoute.carrier} ({greenestRoute.mode})
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-blue-600" />
            Bus vs Flight
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-blue-600">
            -{Math.round(savingsPercentage)}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatEmissions(totalSavings)} saved
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" />
            Environmental Impact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-amber-600">
            {treesEquivalent}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Trees worth of CO₂ saved/year
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-purple-600" />
            Trip Footprint
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedRoute ? (
            <>
              <p className="text-2xl font-bold text-purple-600">
                {formatEmissions(selectedRoute.co2Emissions)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Your selected route
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-purple-600">
                Select a route
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                To see your footprint
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
