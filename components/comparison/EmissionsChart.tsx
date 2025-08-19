'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Route } from '@/types';
import { getTransportEmoji } from '@/lib/utils/emissions';

interface EmissionsChartProps {
  routes: Route[];
}

export function EmissionsChart({ routes }: EmissionsChartProps) {
  // Group routes by transport mode and calculate average emissions
  const dataByMode = routes.reduce((acc, route) => {
    if (!acc[route.mode]) {
      acc[route.mode] = {
        mode: route.mode,
        emissions: [],
        totalEmissions: 0,
        count: 0,
        minPrice: Infinity,
        maxPrice: -Infinity,
      };
    }
    
    acc[route.mode].emissions.push(route.co2Emissions);
    acc[route.mode].totalEmissions += route.co2Emissions;
    acc[route.mode].count += 1;
    acc[route.mode].minPrice = Math.min(acc[route.mode].minPrice, route.price.amount);
    acc[route.mode].maxPrice = Math.max(acc[route.mode].maxPrice, route.price.amount);
    
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(dataByMode).map((data: any) => ({
    name: `${getTransportEmoji(data.mode)} ${data.mode.charAt(0).toUpperCase() + data.mode.slice(1)}`,
    mode: data.mode,
    avgEmissions: Math.round(data.totalEmissions / data.count * 10) / 10,
    minEmissions: Math.min(...data.emissions),
    maxEmissions: Math.max(...data.emissions),
    priceRange: `€${Math.round(data.minPrice)}-${Math.round(data.maxPrice)}`,
  })).sort((a, b) => a.avgEmissions - b.avgEmissions);

  const getBarColor = (emissions: number) => {
    const min = Math.min(...chartData.map(d => d.avgEmissions));
    const max = Math.max(...chartData.map(d => d.avgEmissions));
    const ratio = (emissions - min) / (max - min);
    
    if (ratio < 0.33) return '#10b981'; // green
    if (ratio < 0.66) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold">{data.name}</p>
          <p className="text-sm">Average: {data.avgEmissions}kg CO₂</p>
          <p className="text-xs text-muted-foreground">
            Range: {data.minEmissions}-{data.maxEmissions}kg
          </p>
          <p className="text-xs text-muted-foreground">
            Price: {data.priceRange}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CO₂ Emissions Comparison</CardTitle>
        <CardDescription>
          Average emissions per passenger for each transport mode
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12 }}
              interval={0}
            />
            <YAxis 
              label={{ value: 'CO₂ Emissions (kg)', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="avgEmissions" 
              radius={[8, 8, 0, 0]}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.avgEmissions)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Low emissions</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span>Medium emissions</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>High emissions</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
