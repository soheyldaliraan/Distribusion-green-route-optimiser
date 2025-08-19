# 🔌 Distribusion API Integration Guide

## Overview

This application supports both **mock data** and **real Distribusion API** integration through a simple environment flag. This allows for development and testing without API access, while also being production-ready for live data.

### 🔄 Current Status

The application is **configured to use mock data by default** to ensure a reliable demo experience. The infrastructure for real API integration is fully implemented and ready to use when the correct API endpoints become available.

## Configuration

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Distribusion API Configuration
DISTRIBUSION_API_KEY=n7ATNr14tXYbC7A7i5MZnBaG40L2g0FOJuLfhyJE
DISTRIBUSION_API_URL=https://api.distribusion.com/retailers/v4

# Feature Flags
USE_REAL_API=false  # Set to 'true' for real API, 'false' for mock data

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Switching Between Modes

| Mode | USE_REAL_API | Behavior |
|------|--------------|----------|
| Mock Data | `false` | Returns demo bus routes with realistic data |
| Live API | `true` | Fetches real-time data from Distribusion |

## API Implementation

### 📚 API Documentation

The integration is based on the [Distribusion OpenAPI documentation](https://api.demo.distribusion.com/doc/openapi/).

### 🔧 Current Configuration

- **Base URL**: `https://api.demo.distribusion.com/retailers/v4`
- **Endpoint**: `POST /connections/find`
- **Authentication**: `X-API-KEY` header
- **Content-Type**: `application/json`
- **Status**: Currently using mock data due to API endpoint availability

### 🛠️ Adapting for Production API

When the production API becomes available, update these areas:

1. **Environment Variables** (`.env.local`):
   ```env
   DISTRIBUSION_API_URL=<actual_api_url>
   DISTRIBUSION_API_KEY=<your_api_key>
   USE_REAL_API=true
   ```

2. **Endpoint Structure** (`lib/api/distribusion.ts`):
   - Update the endpoint path if different from `/connections/find`
   - Adjust request payload structure as needed
   - Modify response transformation based on actual data format

3. **Authentication**:
   - Verify the correct header name (`X-API-KEY`, `Api-Key`, etc.)
   - Check if additional authentication is required

### Key Features

The integration (`lib/api/distribusion.ts`) includes:

1. **Automatic Mode Detection**
   ```typescript
   const USE_REAL_API = process.env.USE_REAL_API === 'true';
   ```

2. **Station Code Mapping**
   - Converts city names to Distribusion station codes
   - Supports cities across Europe
   - Extensible for additional locations

3. **Error Handling**
   - Graceful fallback to mock data on API errors
   - Detailed error logging for debugging
   - Network timeout protection (30 seconds)

4. **Data Transformation**
   - Converts Distribusion API response to unified Route format
   - Calculates CO2 emissions based on distance
   - Extracts amenities and features
   - Handles multi-segment journeys

### Supported Cities

#### Germany
| City | Station Code |
|------|-------------|
| Berlin | DEBERZOB |
| Munich | DEMUCMUC |
| Hamburg | DEHAMZOB |
| Frankfurt | DEFRAFRM |
| Cologne | DECOLCOL |
| Stuttgart | DESTUSTA |
| Dresden | DEDREDRE |
| Leipzig | DELEILEI |
| Düsseldorf | DEDUSDUS |
| Nuremberg | DENURNUR |

#### Other European Cities
| City | Country | Station Code |
|------|---------|-------------|
| Vienna | Austria | ATVIEVIE |
| Salzburg | Austria | ATSALSAL |
| Prague | Czech Republic | CZPRGPRG |
| Amsterdam | Netherlands | NLAMSAMS |
| Brussels | Belgium | BEBXLBXL |

### API Request Format

```javascript
POST /connections/find
{
  "departure_stations": ["DEBERZOB"],
  "arrival_stations": ["DEMUCMUC"],
  "departure_date": "2024-01-20",
  "pax": 1,
  "locale": "en",
  "currency": "EUR"
}
```

### Response Transformation

The API response is transformed into our unified `Route` interface:

```typescript
interface Route {
  id: string;
  mode: TransportMode;
  carrier: string;
  origin: Location;
  destination: Location;
  departure: string;
  arrival: string;
  duration: number;
  price: { amount: number; currency: string };
  co2Emissions: number;
  availableSeats?: number;
  amenities?: string[];
  stops?: Location[];
}
```

## Testing the Integration

### 1. Test with Mock Data (Default)

```bash
# .env.local
USE_REAL_API=false

# Start the server
npm run dev

# Search for routes - will return mock data
```

### 2. Test with Real API

```bash
# .env.local
USE_REAL_API=true

# Restart the server
npm run dev

# Search for routes - will fetch from Distribusion API
```

### 3. Verify Configuration

Run the test script:
```bash
node test-api-flag.js
```

This will show:
- Current API mode (mock/real)
- API key status
- Configuration instructions

## Console Output

The application logs its data source for transparency:

- **Mock Mode**: `🔵 Using mock data (USE_REAL_API=false)`
- **Live Mode**: `🟢 Using real Distribusion API (USE_REAL_API=true)`
- **API Error**: `⚠️ Falling back to mock data due to API error`

## Error Handling

The integration includes robust error handling:

1. **Network Errors**: Falls back to mock data
2. **Invalid Response**: Returns empty array or mock data
3. **Missing Data**: Uses sensible defaults
4. **Timeout**: 30-second timeout protection

## CO2 Emissions Calculation

Emissions are calculated using:
- API-provided CO2 data (if available)
- Distance-based calculation (68g CO2/passenger/km for buses)
- Comparison with other transport modes

## Extending the Integration

### Adding New Cities

Edit the `stationMap` in `lib/api/distribusion.ts`:

```typescript
const stationMap: Record<string, string> = {
  'Berlin': 'DEBERZOB',
  'Munich': 'DEMUCMUC',
  // Add new cities here
  'Vienna': 'ATVIEVIE',
  'Prague': 'CZPRGPRG',
};
```

### Adding New Features

The transformation function can be extended to include:
- Seat maps
- Baggage allowances
- Booking classes
- Loyalty points
- Real-time delays

## Production Considerations

For production deployment:

1. **API Key Security**: Store in secure environment variables
2. **Rate Limiting**: Implement caching to reduce API calls
3. **Error Monitoring**: Add Sentry or similar for error tracking
4. **Performance**: Consider Redis for caching responses
5. **Scalability**: Use connection pooling for high traffic

## Troubleshooting

### API Not Working?

1. Check `.env.local` exists and has correct values
2. Verify `USE_REAL_API=true`
3. Confirm API key is valid
4. Check network connectivity
5. Review console logs for specific errors

### Mock Data Not Loading?

1. Ensure `USE_REAL_API=false`
2. Check date format in search (YYYY-MM-DD)
3. Verify city names are spelled correctly

## Support

For issues or questions:
1. Check console logs for detailed error messages
2. Run `node test-api-flag.js` to verify configuration
3. Review this documentation
4. Check the Distribusion API documentation

---

*Built for Distribusion - Demonstrating API Integration Excellence* 🚀
