'use client';

import { Clock, MapPin, Users, Wifi, Zap, Coffee, Luggage } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Route } from '@/types';
import { formatTime, formatDuration, formatPrice } from '@/lib/utils/format';
import { 
  getTransportEmoji, 
  formatEmissions, 
  calculateGreenScore, 
  getGreenScoreBg 
} from '@/lib/utils/emissions';

interface RouteCardProps {
  route: Route;
  allRoutes: Route[];
  onSelect?: (route: Route) => void;
  isSelected?: boolean;
}

const amenityIcons: Record<string, React.ReactNode> = {
  'WiFi': <Wifi className="w-4 h-4" />,
  'Power outlets': <Zap className="w-4 h-4" />,
  'Restaurant': <Coffee className="w-4 h-4" />,
  'Extra legroom': <Luggage className="w-4 h-4" />,
};

export function RouteCard({ route, allRoutes, onSelect, isSelected }: RouteCardProps) {
  const greenScore = calculateGreenScore(route, allRoutes);
  const isBestPrice = Math.min(...allRoutes.map(r => r.price.amount)) === route.price.amount;
  const isGreenest = Math.min(...allRoutes.map(r => r.co2Emissions)) === route.co2Emissions;

  return (
    <Card 
      className={`relative overflow-hidden transition-all hover:shadow-lg ${
        isSelected ? 'ring-2 ring-green-500 shadow-lg' : ''
      } ${isGreenest ? 'border-green-500' : ''}`}
    >
      {isGreenest && (
        <div className="absolute top-0 right-0 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 text-xs font-semibold rounded-bl-lg">
          🌱 Greenest Option
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getTransportEmoji(route.mode)}</span>
            <div>
              <h3 className="font-semibold text-lg">{route.carrier}</h3>
              <p className="text-sm text-muted-foreground capitalize">{route.mode}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">
              {formatPrice(route.price.amount, route.price.currency)}
            </div>
            {isBestPrice && (
              <Badge variant="secondary" className="mt-1">Best Price</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Route Details */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{formatTime(route.departure)}</span>
            </div>
            <p className="text-sm text-muted-foreground ml-6">{route.origin.name}</p>
          </div>
          
          <div className="flex-1 flex flex-col items-center px-4">
            <Clock className="w-4 h-4 text-muted-foreground mb-1" />
            <span className="text-sm font-medium">{formatDuration(route.duration)}</span>
            {route.stops && route.stops.length > 0 && (
              <span className="text-xs text-muted-foreground mt-1">
                {route.stops.length} stop{route.stops.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          <div className="flex-1 text-right">
            <div className="flex items-center gap-2 justify-end mb-1">
              <span className="font-medium">{formatTime(route.arrival)}</span>
              <MapPin className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground mr-6">{route.destination.name}</p>
          </div>
        </div>

        {/* Emissions */}
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">CO₂ Emissions:</span>
              <span className="font-bold">{formatEmissions(route.co2Emissions)}</span>
            </div>
            <Badge className={`${getGreenScoreBg(greenScore.greenScore)} border`}>
              Green Score: {greenScore.greenScore}/100
            </Badge>
          </div>
          {greenScore.savingsVsFlight > 0 && (
            <p className="text-xs text-green-600 mt-2">
              💚 Saves {formatEmissions(greenScore.savingsVsFlight)} vs flying ({Math.round(greenScore.savingsPercentage)}% less)
            </p>
          )}
        </div>

        {/* Amenities */}
        {route.amenities && route.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {route.amenities.map((amenity) => (
              <Badge key={amenity} variant="outline" className="text-xs">
                {amenityIcons[amenity] || null}
                <span className="ml-1">{amenity}</span>
              </Badge>
            ))}
          </div>
        )}

        {/* Availability */}
        {route.availableSeats !== undefined && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span>
                {route.availableSeats > 10 
                  ? `${route.availableSeats} seats available`
                  : route.availableSeats > 0
                  ? <span className="text-orange-600 font-medium">Only {route.availableSeats} seats left!</span>
                  : <span className="text-red-600 font-medium">Sold out</span>
                }
              </span>
            </div>
            <Button 
              size="sm"
              onClick={() => onSelect?.(route)}
              disabled={route.availableSeats === 0}
              variant={isSelected ? "default" : "outline"}
            >
              {isSelected ? 'Selected' : 'Select'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
