import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Dashboard from "./pages/Dashboard";
import ItineraryStudio from "./pages/ItineraryStudio";
import Preview from "./pages/Preview";
import Keywords from "./pages/Keywords";
import ManagementPage from "./pages/Managementpage";
import DashboardPage from "./pages/Dashboard";
import PatternPicker from "./pages/Patternpicker";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* <Route path="/" element={<Dashboard />} /> */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/management" element={<ManagementPage />} />
          <Route path="/studio" element={<ItineraryStudio />} />
          <Route path="/studio/:id" element={<ItineraryStudio />} />
          <Route path="/preview/:id" element={<Preview />} />
          <Route path="/pattern" element={<PatternPicker />} />
          <Route path="/keywords" element={<Keywords />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
