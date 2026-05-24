import { useState } from 'react';
import { useTradeX, TradeXProvider } from './context/TradeXContext';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { InvestmentStore } from './components/InvestmentStore';
import { TeamHub } from './components/TeamHub';
import { AdminDashboard } from './components/AdminDashboard';
import { LandingPage } from './components/LandingPage';
import { LegalPage } from './components/LegalPage';
import { ServiceModal } from './components/ServiceModal';
import { RewardsSection } from './components/RewardsSection';
import { Profile } from './components/Profile';
import { LiveMarket } from './components/LiveMarket';
import { useEffect } from 'react';
function AppContent() {
  const [currentView, setCurrentView] = useState('landing');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const { fetchUserData, userRole } = useTradeX();

  useEffect(() => {
    const initializeApp = async () => {
      const success = await fetchUserData();
      if (success) {
        // Wait a tiny bit for userRole to update in context, or we can just read it from the token?
        // Actually, fetchUserData sets userRole synchronously before returning true, but React state updates are asynchronous.
        // It's safer to rely on an event or just do it in a useEffect depending on userRole.
        // Let's just use the current view, but since userRole is updated, let's watch userRole instead!
      }
    };
    initializeApp();
  }, []);

  // Effect to redirect when userRole changes to something valid after a successful fetch
  // but we don't want to redirect them if they manually clicked "log out" (which we don't have yet).
  // For now, if we are on landing and userRole changes, we redirect.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && currentView === 'landing' && (userRole === 'user' || userRole === 'admin')) {
        setCurrentView(userRole === 'admin' ? 'admin' : 'dashboard');
    }
  }, [userRole, currentView]);

  useEffect(() => {
    const handleOpenService = () => setIsServiceModalOpen(true);
    window.addEventListener('open-service-modal', handleOpenService);
    return () => window.removeEventListener('open-service-modal', handleOpenService);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      <ServiceModal isOpen={isServiceModalOpen} onClose={() => setIsServiceModalOpen(false)} />
      {['landing', 'terms', 'privacy', 'withdrawalPolicies'].includes(currentView) ? (
        currentView === 'landing' ? (
          <LandingPage onEnterApp={(view) => setCurrentView(view)} onViewLegal={(page) => setCurrentView(page)} />
        ) : (
          <LegalPage page={currentView as 'terms' | 'privacy' | 'withdrawalPolicies'} onBack={() => setCurrentView('landing')} />
        )
      ) : (
        <>
          <Navigation currentView={currentView} onViewChange={setCurrentView} />

          <div className="lg:pl-64 pb-20 lg:pb-0">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'invest' && <InvestmentStore />}
            {currentView === 'rewards' && <RewardsSection />}
            {currentView === 'market' && <LiveMarket />}
            {currentView === 'team' && <TeamHub />}
            {currentView === 'profile' && <Profile />}
            {currentView === 'admin' && <AdminDashboard />}
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TradeXProvider>
      <AppContent />
    </TradeXProvider>
  );
}