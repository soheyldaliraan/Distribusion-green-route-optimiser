# 🚀 Deployment Instructions

## Quick Start (Local Development)

```bash
# 1. Navigate to project directory
cd green-route-optimizer

# 2. Install dependencies
npm install

# 3. Create environment variables
cp env.example .env.local

# 4. Choose data source in .env.local:
#    - USE_REAL_API=false  (default - uses mock data)
#    - USE_REAL_API=true   (uses real Distribusion API)

# 5. Run development server
npm run dev

# 5. Open browser
open http://localhost:3000
```

## Production Deployment (Vercel - Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit: Green Route Optimizer for Distribusion"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. **Deploy to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Configure environment variables (if using real API):
  - `DISTRIBUSION_API_KEY`
  - `DISTRIBUSION_API_URL`
- Click "Deploy"

3. **Your app will be live at**: `https://your-project.vercel.app`

## Alternative Deployment Options

### Netlify
```bash
# Build the project
npm run build

# Deploy to Netlify
netlify deploy --prod --dir=.next
```

### Docker
```dockerfile
# Create Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t green-route-optimizer .
docker run -p 3000:3000 green-route-optimizer
```

## Testing the Application

### Key Features to Demonstrate:

1. **Search for Routes**
   - Default: Berlin to Munich
   - Try other German cities
   - Adjust passenger count and dates

2. **Compare Transport Modes**
   - View CO2 emissions for each option
   - Check the green score ratings
   - Compare prices vs emissions

3. **Interactive Features**
   - Switch between List and Comparison views
   - Filter by transport mode
   - Sort by different criteria
   - Select routes to see details

4. **Sustainability Metrics**
   - View total CO2 savings
   - See tree equivalent calculations
   - Check percentage savings vs flights

## Performance Optimizations

The app includes:
- Server-side rendering with Next.js
- Optimistic UI updates
- Efficient caching with React Query
- Lazy loading of components
- Responsive images and icons

## API Integration Notes

Currently using **mock data** for demonstration. To integrate with real Distribusion API:

1. Obtain API credentials from Distribusion
2. Update `.env.local` with real keys
3. Modify `lib/api/distribusion.ts` to make actual API calls
4. Update data transformations as needed

## Support

For any questions about the implementation or deployment, the code is well-documented and follows best practices for maintainability.
