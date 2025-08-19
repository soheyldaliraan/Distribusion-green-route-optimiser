'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Leaf, Info, Code2, Key, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { SearchForm } from '@/components/search/SearchForm';
import { ResultsDisplay } from '@/components/results/ResultsDisplay';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { SearchParams, ComparisonResult } from '@/types';
import axios from 'axios';

export default function Home() {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);

  const { data, isLoading, error } = useQuery<ComparisonResult>({
    queryKey: ['routes', searchParams],
    queryFn: async () => {
      if (!searchParams) throw new Error('No search parameters');
      
      const response = await axios.post('/api/search', searchParams);
      return response.data;
    },
    enabled: !!searchParams,
  });

  const handleSearch = (params: SearchParams) => {
    setSearchParams(params);
    toast.success('Searching for sustainable routes...', {
      description: `${params.origin} to ${params.destination}`,
    });
  };

  const handleRouteSelect = (route: any) => {
    toast.success('Route selected!', {
      description: `${route.carrier} - ${route.co2Emissions.toFixed(1)}kg CO₂`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Leaf className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Green Route Optimizer</h1>
                <p className="text-sm text-gray-600">Powered by Distribusion API</p>
              </div>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Badge 
                  variant="outline" 
                  className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 transition-colors text-xs md:text-sm"
                >
                  <Info className="w-3 h-3" />
                  <span className="hidden sm:inline">Demo Mode</span>
                  <span className="sm:hidden">Demo</span>
                </Badge>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-green-600" />
                    Demo Mode - API Integration Ready
                  </DialogTitle>
                  <DialogDescription className="text-left pt-4 space-y-4">
                    <div>
                      This application is currently running in <strong>Demo Mode</strong> with realistic mock data that follows Distribusion's exact API structure.
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <Key className="w-4 h-4" />
                        Ready for Production
                      </h4>
                      <p className="text-sm text-blue-800">
                        The application is fully prepared for Distribusion's API integration. Simply provide a valid API key in the environment configuration to connect to live data.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Features Implemented:
                      </h4>
                      <ul className="text-sm space-y-1 ml-6">
                        <li>• Full API client with authentication</li>
                        <li>• Station code mapping for 15+ cities</li>
                        <li>• Real-time route search functionality</li>
                        <li>• CO₂ emissions calculations</li>
                        <li>• Multi-modal transport comparison</li>
                        <li>• Error handling & graceful fallbacks</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 font-mono">
                        Environment: USE_REAL_API=false<br/>
                        To enable: Set USE_REAL_API=true with valid API credentials
                      </p>
                    </div>
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" className="w-full sm:w-auto">
                      Got it
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Travel <span className="text-green-600">Sustainably</span>,
            <br />
            Save the <span className="text-blue-600">Planet</span>
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Compare transportation options across buses, trains, flights, and cars.
            Make informed decisions with real-time CO₂ emissions data and find the greenest route for your journey.
          </p>
          
          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">73%</div>
              <div className="text-sm text-gray-600">Less CO₂ by bus vs flight</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">2000+</div>
              <div className="text-sm text-gray-600">Carriers integrated</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">250+</div>
              <div className="text-sm text-gray-600">Cities connected</div>
            </div>
          </div>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
        </motion.div>
      </section>

      {/* Results Section */}
      {(isLoading || data) && (
        <section className="container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
                <div className="grid gap-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-40 w-full" />
                  ))}
                </div>
              </div>
            ) : data ? (
              <ResultsDisplay 
                routes={data.routes} 
                onRouteSelect={handleRouteSelect}
              />
            ) : null}
          </motion.div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t bg-white mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold mb-2">About This Project</h3>
              <p className="text-sm text-gray-600">
                Built to demonstrate integration with Distribusion&apos;s API for sustainable travel comparison.
                This tool helps travelers make environmentally conscious decisions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Technology Stack</h3>
              <p className="text-sm text-gray-600">
                Next.js 14, TypeScript, Tailwind CSS, Shadcn/ui, React Query, Recharts.
                Designed for scalability and real-world deployment.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Distribusion Integration</h3>
              <p className="text-sm text-gray-600">
                Leveraging Distribusion&apos;s extensive network of 2000+ carriers to provide
                comprehensive ground transportation options.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-gray-600">
            <p className="flex items-center justify-center gap-2">
              © 2025 Green Route Optimizer - Built for Distribusion by{' '}
              <a 
                href="https://soheyl-daliraan.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-medium underline decoration-dotted underline-offset-2 transition-colors"
              >
                <Image 
                  src="/soheyl-avatar.png" 
                  alt="Soheyl Daliraan" 
                  width={24}
                  height={24}
                  className="rounded-full border border-gray-300"
                />
                Soheyl Daliraan
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}