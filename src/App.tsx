import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Academic from "./pages/Academic";
import Build from "./pages/Build";
import Consulting from "./pages/Consulting";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import CvRedirect from "./pages/CvRedirect";
import BuildRedirect from "./pages/BuildRedirect";
import { ScrollToTop } from "./components/shared/ScrollToTop";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60_000,
    },
  },
});

/** Providers shared by the browser app and the build-time prerender. */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {children}
    </TooltipProvider>
  </QueryClientProvider>
);

/** Route table; rendered inside BrowserRouter here and StaticRouter in src/entry-server.tsx. */
export const AppRoutes = () => (
  <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/academic" element={<Academic />} />
      <Route path="/portfolio" element={<Build />} />
      <Route path="/build" element={<BuildRedirect />} />
      <Route path="/consulting" element={<Consulting />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/cv.pdf" element={<CvRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
