// Supported cities with their station codes for Distribusion API

export interface City {
  name: string;
  country: string;
  code: string;
  popular?: boolean;
}

export const SUPPORTED_CITIES: City[] = [
  // Germany
  { name: 'Berlin', country: 'Germany', code: 'DEBERZOB', popular: true },
  { name: 'Munich', country: 'Germany', code: 'DEMUCMUC', popular: true },
  { name: 'Hamburg', country: 'Germany', code: 'DEHAMZOB', popular: true },
  { name: 'Frankfurt', country: 'Germany', code: 'DEFRAFRM', popular: true },
  { name: 'Cologne', country: 'Germany', code: 'DECOLCOL' },
  { name: 'Stuttgart', country: 'Germany', code: 'DESTUSTA' },
  { name: 'Dresden', country: 'Germany', code: 'DEDREDRE' },
  { name: 'Leipzig', country: 'Germany', code: 'DELEILEI' },
  { name: 'Düsseldorf', country: 'Germany', code: 'DEDUSDUS' },
  { name: 'Nuremberg', country: 'Germany', code: 'DENURNUR' },
  
  // Austria
  { name: 'Vienna', country: 'Austria', code: 'ATVIEVIE', popular: true },
  { name: 'Salzburg', country: 'Austria', code: 'ATSALSAL' },

  // Italy
  { name: 'Naples', country: 'Italy', code: 'ITRRONCF', popular: true },
  { name: 'Porta di Massa', country: 'Italy', code: 'ITRRONIP' },
  
  
  // Czech Republic
  { name: 'Prague', country: 'Czech Republic', code: 'CZPRGPRG', popular: true },
  
  // Netherlands
  { name: 'Amsterdam', country: 'Netherlands', code: 'NLAMSAMS', popular: true },
  
  // Belgium
  { name: 'Brussels', country: 'Belgium', code: 'BEBXLBXL' },
];

// Create a map for quick lookups
export const CITY_MAP: Record<string, string> = SUPPORTED_CITIES.reduce(
  (acc, city) => {
    acc[city.name] = city.code;
    return acc;
  },
  {} as Record<string, string>
);

// Get popular cities for quick selection
export const POPULAR_CITIES = SUPPORTED_CITIES.filter(city => city.popular);

// Group cities by country
export const CITIES_BY_COUNTRY = SUPPORTED_CITIES.reduce((acc, city) => {
  if (!acc[city.country]) {
    acc[city.country] = [];
  }
  acc[city.country].push(city);
  return acc;
}, {} as Record<string, City[]>);

// Get country flags emoji
export const COUNTRY_FLAGS: Record<string, string> = {
  'Germany': '🇩🇪',
  'Austria': '🇦🇹',
  'Italy': '🇮🇹',
  'Czech Republic': '🇨🇿',
  'Netherlands': '🇳🇱',
  'Belgium': '🇧🇪',
};
