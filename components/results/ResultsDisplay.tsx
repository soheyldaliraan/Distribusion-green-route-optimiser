'use client';

import { useState } from 'react';
import { Filter, SortAsc } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { RouteCard } from './RouteCard';
import { EmissionsChart } from '@/components/comparison/EmissionsChart';
import { SustainabilityMetrics } from '@/components/comparison/SustainabilityMetrics';
import { Route, TransportMode } from '@/types';
import { getTransportEmoji } from '@/lib/utils/emissions';

interface ResultsDisplayProps {
  routes: Route[];
  onRouteSelect?: (route: Route) => void;
}

type SortOption = 'price' | 'emissions' | 'duration' | 'departure';

export function ResultsDisplay({ routes, onRouteSelect }: ResultsDisplayProps) {
  const [selectedRoute, setSelectedRoute] = useState<Route | undefined>(undefined);
  const [selectedMode, setSelectedMode] = useState<TransportMode | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('emissions');

  // Group routes by mode
  const routesByMode = routes.reduce((acc, route) => {
    if (!acc[route.mode]) {
      acc[route.mode] = [];
    }
    acc[route.mode].push(route);
    return acc;
  }, {} as Record<TransportMode, Route[]>);

  // Filter routes
  const filteredRoutes = selectedMode === 'all' 
    ? routes 
    : routes.filter(r => r.mode === selectedMode);

  // Sort routes
  const sortedRoutes = [...filteredRoutes].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price.amount - b.price.amount;
      case 'emissions':
        return a.co2Emissions - b.co2Emissions;
      case 'duration':
        return a.duration - b.duration;
      case 'departure':
        return new Date(a.departure).getTime() - new Date(b.departure).getTime();
      default:
        return 0;
    }
  });

  const handleRouteSelect = (route: Route) => {
    setSelectedRoute(route);
    onRouteSelect?.(route);
  };

  return (
    <div className="space-y-6">
      {/* Sustainability Metrics */}
      <SustainabilityMetrics routes={routes} selectedRoute={selectedRoute} />

      {/* Results Tabs */}
      <Tabs defaultValue="list" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="comparison">Comparison View</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Filters and Sort */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Badge 
                variant={selectedMode === 'all' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setSelectedMode('all')}
              >
                All ({routes.length})
              </Badge>
              {Object.entries(routesByMode).map(([mode, modeRoutes]) => (
                <Badge
                  key={mode}
                  variant={selectedMode === mode ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedMode(mode as TransportMode)}
                >
                  {getTransportEmoji(mode as TransportMode)} {mode} ({modeRoutes.length})
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <SortAsc className="w-4 h-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="emissions">Lowest Emissions</SelectItem>
                  <SelectItem value="price">Lowest Price</SelectItem>
                  <SelectItem value="duration">Shortest Duration</SelectItem>
                  <SelectItem value="departure">Earliest Departure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Route Cards */}
          <div className="grid gap-4">
            {sortedRoutes.map((route) => (
              <RouteCard
                key={route.id}
                route={route}
                allRoutes={routes}
                onSelect={handleRouteSelect}
                isSelected={selectedRoute?.id === route.id}
              />
            ))}
          </div>

          {sortedRoutes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No routes found for the selected filter.
            </div>
          )}
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <EmissionsChart routes={routes} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Stats */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Transport Mode Comparison</h3>
              {Object.entries(routesByMode).map(([mode, modeRoutes]) => {
                const avgPrice = modeRoutes.reduce((sum, r) => sum + r.price.amount, 0) / modeRoutes.length;
                const avgEmissions = modeRoutes.reduce((sum, r) => sum + r.co2Emissions, 0) / modeRoutes.length;
                const avgDuration = modeRoutes.reduce((sum, r) => sum + r.duration, 0) / modeRoutes.length;
                
                return (
                  <div key={mode} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2 font-medium">
                      <span className="text-xl">{getTransportEmoji(mode as TransportMode)}</span>
                      <span className="capitalize">{mode}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Avg Price</p>
                        <p className="font-semibold">€{avgPrice.toFixed(0)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Avg CO₂</p>
                        <p className="font-semibold">{avgEmissions.toFixed(1)}kg</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Avg Time</p>
                        <p className="font-semibold">{Math.round(avgDuration / 60)}h</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recommendations */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Our Recommendations</h3>
              
              <div className="p-4 border-2 border-green-500 rounded-lg bg-green-50">
                <h4 className="font-semibold text-green-800 mb-2">🌱 Most Sustainable</h4>
                {(() => {
                  const greenest = routes.reduce((min, r) => r.co2Emissions < min.co2Emissions ? r : min);
                  return (
                    <p className="text-sm">
                      <span className="font-medium">{greenest.carrier}</span> ({greenest.mode}) 
                      with only <span className="font-bold">{greenest.co2Emissions.toFixed(1)}kg CO₂</span> 
                      - €{greenest.price.amount.toFixed(0)}
                    </p>
                  );
                })()}
              </div>

              <div className="p-4 border-2 border-blue-500 rounded-lg bg-blue-50">
                <h4 className="font-semibold text-blue-800 mb-2">💰 Best Value</h4>
                {(() => {
                  const busRoutes = routes.filter(r => r.mode === 'bus');
                  const bestValue = busRoutes.reduce((best, r) => {
                    const score = (1 - r.price.amount / 200) * 0.5 + (1 - r.co2Emissions / 100) * 0.5;
                    const bestScore = (1 - best.price.amount / 200) * 0.5 + (1 - best.co2Emissions / 100) * 0.5;
                    return score > bestScore ? r : best;
                  }, busRoutes[0]);
                  return bestValue ? (
                    <p className="text-sm">
                      <span className="font-medium">{bestValue.carrier}</span> offers great value 
                      at <span className="font-bold">€{bestValue.price.amount.toFixed(0)}</span> 
                      with low emissions ({bestValue.co2Emissions.toFixed(1)}kg CO₂)
                    </p>
                  ) : (
                    <p className="text-sm">No bus routes available</p>
                  );
                })()}
              </div>

              <div className="p-4 border-2 border-purple-500 rounded-lg bg-purple-50">
                <h4 className="font-semibold text-purple-800 mb-2">⚡ Fastest Option</h4>
                {(() => {
                  const fastest = routes.reduce((min, r) => r.duration < min.duration ? r : min);
                  return (
                    <p className="text-sm">
                      <span className="font-medium">{fastest.carrier}</span> ({fastest.mode}) 
                      in just <span className="font-bold">{Math.round(fastest.duration / 60)}h {fastest.duration % 60}min</span> 
                      - €{fastest.price.amount.toFixed(0)}
                    </p>
                  );
                })()}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
