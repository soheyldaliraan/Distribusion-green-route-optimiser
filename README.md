# 🌍 Green Route Optimizer

A sustainable travel comparison platform built for Distribusion that helps users find the most environmentally-friendly transportation options while comparing prices, duration, and CO2 emissions across buses, trains, flights, and cars.

![Green Route Optimizer](https://img.shields.io/badge/Built%20for-Distribusion-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan)

## ✨ Features

### 🚌 Multi-Modal Transportation Comparison
- **Bus Routes**: Integration ready for Distribusion's extensive network of 2000+ carriers
- **Train Options**: High-speed and regional train comparisons
- **Flights**: Domestic flight options with emissions calculations
- **Car Travel**: Private car journey estimates

### 🌱 Sustainability Focus
- **CO2 Emissions Calculation**: Real-time emissions data for each route
- **Green Score**: 0-100 sustainability rating for easy comparison
- **Emissions Savings**: Shows CO2 saved compared to flying
- **Environmental Impact**: Trees equivalent visualization

### 📊 Advanced Analytics
- **Interactive Charts**: Visual comparison of emissions across transport modes
- **Price vs Emissions Analysis**: Find the best value sustainable options
- **Route Recommendations**: AI-powered suggestions for best routes

### 🎨 Modern UI/UX
- **Smart City Autocomplete**: Search-enabled dropdown with all supported cities
- **Popular Routes**: Quick selection of common travel routes
- **City Swap**: One-click swap between origin and destination
- **Responsive Design**: Beautiful on all devices
- **Real-time Search**: Fast, efficient route finding
- **Filter & Sort**: By price, emissions, duration, or departure time
- **Detailed Route Cards**: Complete journey information at a glance

## 🚀 Live Demo

To run the application locally:

```bash
# Install dependencies
npm install

# Copy environment variables
cp env.example .env.local

# Run development server
npm run dev

# Open http://localhost:3000
```

### 🔄 Data Source Configuration

The application supports **two data modes**:

1. **Mock Data Mode**: Uses realistic demo data for testing
   ```env
   USE_REAL_API=false
   ```

2. **Live API Mode (Recommended)**: Fetches real-time data from Distribusion's API
   ```env
   USE_REAL_API=true
   ```

#### 🌐 API Configuration

The application is **API-ready** with full integration infrastructure based on the [Distribusion OpenAPI documentation](https://api.demo.distribusion.com/doc/openapi/):

```env
# Environment variables ready for production API
DISTRIBUSION_API_URL=https://api.demo.distribusion.com/retailers/v4
DISTRIBUSION_API_KEY=your_api_key_here
USE_REAL_API=false  # Set to true when API endpoints are confirmed
```

**Implementation Features**:
- ✅ Full API client implementation
- ✅ Request/response handling
- ✅ Error handling with graceful fallback
- ✅ Data transformation layer
- ✅ Authentication headers
- ✅ Station code mapping for 15+ cities

**Current Status**: Using high-quality mock data to ensure reliable demo. The application automatically switches to real API when `USE_REAL_API=true` and valid endpoints are available.

## 🛠️ Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn/ui components
- **State Management**: React Query (TanStack Query)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **API Integration**: Axios

## 📁 Project Structure

```
green-route-optimizer/
├── app/
│   ├── api/              # API routes
│   │   └── search/       # Route search endpoint
│   ├── page.tsx          # Main application page
│   └── layout.tsx        # Root layout with providers
├── components/
│   ├── search/           # Search form components
│   ├── results/          # Route display components
│   └── comparison/       # Analytics & charts
├── lib/
│   ├── api/              # API integration layer
│   └── utils/            # Utility functions
└── types/                # TypeScript definitions
```

## 🌟 Key Features Implementation

### 1. Distribusion API Integration
The application is designed to integrate seamlessly with Distribusion's API:
- Standardized data models matching Distribusion's schema
- Mock data for demonstration (ready for real API keys)
- Efficient caching and state management

### 2. Emissions Calculation
Accurate CO2 emissions calculations based on:
- European Environment Agency data
- DEFRA emission factors
- Distance-based calculations using Haversine formula

### 3. Green Score Algorithm
Proprietary scoring system that considers:
- Absolute emissions
- Relative emissions compared to other modes
- Price-to-emissions ratio
- Journey efficiency

## 🎯 Why This Project?

This project demonstrates:

1. **Technical Excellence**: Clean, maintainable code with modern best practices
2. **Business Understanding**: Deep appreciation for Distribusion's mission and market
3. **User-Centric Design**: Focus on making sustainable travel choices easy and appealing
4. **Scalability**: Architecture ready for production deployment
5. **Innovation**: Creative features that could add value to Distribusion's platform

## 🔌 API Integration Status

The application now includes **full Distribusion API integration**:

✅ **Implemented Features:**
- Real API connection with authentication
- Station code mapping for major German cities
- Response transformation to unified format
- Error handling with fallback to mock data
- CO2 emissions calculation from API data
- Amenities and features extraction

📍 **Supported Cities** (with station codes):

**Germany:** Berlin, Munich, Hamburg, Frankfurt, Cologne, Stuttgart, Dresden, Leipzig, Düsseldorf, Nuremberg

**Austria:** Vienna, Salzburg

**Italy:** Naples, Porta di Massa

**Czech Republic:** Prague

**Netherlands:** Amsterdam

**Belgium:** Brussels

⚡ **API Features:**
- Uses Distribusion Retailers API v4
- Supports multi-passenger searches
- Returns real-time availability
- Includes pricing in EUR
- Provides carrier information

## 💡 Future Enhancements

Potential features for production:
- Real-time seat selection
- Multi-city trip planning
- Corporate travel carbon reporting
- Mobile app with offline support
- Integration with carbon offset programs
- Loyalty program for green travelers
- Weather-based route recommendations
- Group booking optimization
- Extended city coverage beyond Germany

## 🤝 Alignment with Distribusion

This project aligns perfectly with Distribusion's mission to:
- Promote sustainable transportation
- Connect carriers with travelers
- Provide transparent pricing
- Support data-driven decisions
- Enhance the ground transportation ecosystem

## 📈 Business Impact

Potential benefits for Distribusion:
- **Increased Conversions**: Users more likely to book when they see environmental impact
- **Market Differentiation**: First-mover advantage in sustainability-focused travel
- **Partnership Opportunities**: Appeal to eco-conscious retailers and carriers
- **Data Insights**: Valuable analytics on user preferences and behavior
- **Brand Value**: Position as industry leader in sustainable travel

## 🔧 Environment Variables

Create a `.env.local` file:

```env
DISTRIBUSION_API_KEY=your_api_key_here
DISTRIBUSION_API_URL=https://api.distribusion.com/partners/v4
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📝 Notes for Distribusion Team

This application showcases:
- **API Integration Skills**: Ready to work with your existing infrastructure
- **Product Thinking**: Understanding of user needs and business goals
- **Full-Stack Capabilities**: Frontend, backend, and system design
- **Attention to Detail**: Polished UI with thoughtful UX decisions
- **Performance Focus**: Optimized for speed and efficiency

I'm excited about the opportunity to contribute to Distribusion's mission of making ground transportation more accessible and sustainable!

## 📧 Contact

Built with 💚 for the Distribusion.

---

*"Travel sustainably, save the planet"* 🌍