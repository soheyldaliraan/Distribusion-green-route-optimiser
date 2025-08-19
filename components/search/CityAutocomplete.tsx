'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, MapPin, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { 
  SUPPORTED_CITIES, 
  POPULAR_CITIES, 
  CITIES_BY_COUNTRY,
  COUNTRY_FLAGS,
  type City 
} from '@/lib/constants/cities';

interface CityAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  excludeCity?: string; // To exclude origin when selecting destination
}

export function CityAutocomplete({ 
  value, 
  onChange, 
  placeholder = 'Select city...',
  excludeCity 
}: CityAutocompleteProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState('');

  // Filter cities based on search and exclusion
  const getFilteredCities = React.useMemo(() => {
    const filtered = SUPPORTED_CITIES.filter(city => {
      if (excludeCity && city.name === excludeCity) return false;
      if (!searchValue) return true;
      return city.name.toLowerCase().includes(searchValue.toLowerCase()) ||
             city.country.toLowerCase().includes(searchValue.toLowerCase());
    });
    return filtered;
  }, [searchValue, excludeCity]);

  // Get popular cities (excluding the excluded city)
  const popularCities = React.useMemo(() => {
    return POPULAR_CITIES.filter(city => city.name !== excludeCity);
  }, [excludeCity]);

  const selectedCity = SUPPORTED_CITIES.find(city => city.name === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            {value ? (
              <div className="flex items-center gap-2">
                <span>{value}</span>
                {selectedCity && (
                  <span className="text-xs text-muted-foreground">
                    {COUNTRY_FLAGS[selectedCity.country]} {selectedCity.country}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput 
            placeholder="Search cities..." 
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList>
            <CommandEmpty>No city found.</CommandEmpty>
            
            {/* Popular cities section */}
            {!searchValue && popularCities.length > 0 && (
              <>
                <CommandGroup heading="Popular destinations">
                  {popularCities.map((city) => (
                    <CommandItem
                      key={city.code}
                      value={city.name}
                      onSelect={(currentValue) => {
                        onChange(currentValue === value ? '' : city.name);
                        setOpen(false);
                        setSearchValue('');
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === city.name ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      <Star className="mr-2 h-4 w-4 text-yellow-500" />
                      <span className="flex-1">{city.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {COUNTRY_FLAGS[city.country]} {city.country}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            {/* All cities grouped by country */}
            {searchValue ? (
              <CommandGroup heading="Search results">
                {getFilteredCities.map((city) => (
                  <CommandItem
                    key={city.code}
                    value={city.name}
                    onSelect={(currentValue) => {
                      onChange(currentValue === value ? '' : city.name);
                      setOpen(false);
                      setSearchValue('');
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === city.name ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    <span className="flex-1">{city.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {COUNTRY_FLAGS[city.country]} {city.country}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              Object.entries(CITIES_BY_COUNTRY).map(([country, cities]) => (
                <CommandGroup 
                  key={country} 
                  heading={`${COUNTRY_FLAGS[country]} ${country}`}
                >
                  {cities
                    .filter(city => city.name !== excludeCity)
                    .map((city) => (
                      <CommandItem
                        key={city.code}
                        value={city.name}
                        onSelect={(currentValue) => {
                          onChange(currentValue === value ? '' : city.name);
                          setOpen(false);
                          setSearchValue('');
                        }}
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            value === city.name ? 'opacity-100' : 'opacity-0'
                          )}
                        />
                        <span className="flex-1">{city.name}</span>
                        {city.popular && (
                          <Star className="ml-2 h-3 w-3 text-yellow-500" />
                        )}
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
