import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/layout/ScrollToTop';
import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import TripPlannerPage from './pages/TripPlannerPage';
import BudgetPlannerPage from './pages/BudgetPlannerPage';
import GuidesPage from './pages/GuidesPage';
import SafetyPage from './pages/SafetyPage';
import PartnerPortalPage from './pages/PartnerPortalPage';
import DashboardPage from './pages/DashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
            <Route path="/planner" element={<TripPlannerPage />} />
            <Route path="/budget" element={<BudgetPlannerPage />} />
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/partners" element={<PartnerPortalPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
