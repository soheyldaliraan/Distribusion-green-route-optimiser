'use client';

import { useState } from 'react';
import { Calendar, MapPin, Users, Search, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CityAutocomplete } from './CityAutocomplete';
import { Badge } from '@/components/ui/badge';
import { SearchParams } from '@/types';
import { POPULAR_CITIES, COUNTRY_FLAGS } from '@/lib/constants/cities';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isLoading?: boolean;
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [searchParams, setSearchParams] = useState<SearchParams>({
    origin: 'Berlin',
    destination: 'Munich',
    departureDate: new Date().toISOString().split('T')[0],
    passengers: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchParams.origin || !searchParams.destination) {
      return;
    }
    onSearch(searchParams);
  };

  const handleSwapCities = () => {
    setSearchParams({
      ...searchParams,
      origin: searchParams.destination,
      destination: searchParams.origin,
    });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 rounded-t-lg">
        <CardTitle className="text-2xl">🌍 Find Your Green Route</CardTitle>
        <CardDescription>
          Compare transportation options and their environmental impact
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  From
                </label>
                <CityAutocomplete
                  value={searchParams.origin}
                  onChange={(value) => setSearchParams({ ...searchParams, origin: value })}
                  placeholder="Select origin city"
                  excludeCity={searchParams.destination}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  To
                </label>
                <CityAutocomplete
                  value={searchParams.destination}
                  onChange={(value) => setSearchParams({ ...searchParams, destination: value })}
                  placeholder="Select destination city"
                  excludeCity={searchParams.origin}
                />
              </div>
            </div>
            
            {/* Swap button */}
            <button
              type="button"
              onClick={handleSwapCities}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mt-4 hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-gray-200 hover:bg-gray-50 transition-colors"
              title="Swap cities"
            >
              <Route className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Departure Date
              </label>
              <Input
                type="date"
                value={searchParams.departureDate}
                onChange={(e) => setSearchParams({ ...searchParams, departureDate: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Return Date (Optional)
              </label>
              <Input
                type="date"
                value={searchParams.returnDate || ''}
                onChange={(e) => setSearchParams({ ...searchParams, returnDate: e.target.value })}
                min={searchParams.departureDate}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4" />
                Passengers
              </label>
              <Input
                type="number"
                min="1"
                max="9"
                value={searchParams.passengers}
                onChange={(e) => setSearchParams({ ...searchParams, passengers: parseInt(e.target.value) || 1 })}
                required
                className="w-full"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full md:w-auto px-8"
            disabled={isLoading || !searchParams.origin || !searchParams.destination}
          >
            {isLoading ? (
              <>Searching...</>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Search Routes
              </>
            )}
          </Button>
        </form>

        {/* Popular Routes */}
        <div className="mt-6 pt-6 border-t">
          <p className="text-sm text-muted-foreground mb-3">Popular routes:</p>
          <div className="flex flex-wrap gap-2">
            {[
              { from: 'Berlin', to: 'Munich' },
              { from: 'Hamburg', to: 'Berlin' },
              { from: 'Frankfurt', to: 'Cologne' },
              { from: 'Berlin', to: 'Prague' },
              { from: 'Munich', to: 'Vienna' },
              { from: 'Amsterdam', to: 'Brussels' },
              { from: 'Munich', to: 'Naples' },
              { from: 'Vienna', to: 'Naples' },
              { from: 'Naples', to: 'Prague' },
            ].map((route) => (
              <Badge
                key={`${route.from}-${route.to}`}
                variant="outline"
                className="cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => {
                  setSearchParams({
                    ...searchParams,
                    origin: route.from,
                    destination: route.to,
                  });
                }}
              >
                {route.from} → {route.to}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
