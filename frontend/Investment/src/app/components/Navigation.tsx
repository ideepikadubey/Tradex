import { motion } from 'motion/react';
import { LayoutDashboard, Store, Users, Shield, Menu, X, LogOut, Eye, EyeOff, MessageCircle, Send, FileText, ShieldAlert, FileWarning, Sun, Moon, ArrowRightLeft, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTradeX } from '../context/TradeXContext';
import { translations } from '../utils/translations';
import { useUSDTRate } from '../utils/useUSDTRate';
import { User } from 'lucide-react';

interface NavigationProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export function Navigation({ currentView, onViewChange }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUsername, setShowUsername] = useState(false);
  const [currentDate, setCurrentDate] = useState('');

  const { userRole, language, username, theme, setTheme, investmentStartDate } = useTradeX();
  const { rate: usdtRate, loading: usdtLoading } = useUSDTRate();

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString());
  }, []);
  const t = translations[language].nav;

  const userNavItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'invest', label: t.invest, icon: Store },
    { id: 'rewards', label: 'Earnings', icon: FileText },
    { id: 'market', label: 'Market', icon: TrendingUp },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const mobileNavItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'invest', label: 'Invest', icon: Store },
    { id: 'rewards', label: 'Earnings', icon: FileText },
    { id: 'market', label: 'Market', icon: TrendingUp },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const adminNavItems = [
    { id: 'admin', label: t.admin, icon: Shield }
  ];

  const activeNavItems = userRole === 'admin' ? adminNavItems : userNavItems;

  return (
    <>
      {/* Top Navigation Bar - Global */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm border-b border-border pl-4 md:pl-8 pr-4 py-3 flex items-center justify-between lg:pl-0">

        {/* Left side: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <button
            className="lg:hidden w-10 h-10 border border-border rounded-lg bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 text-primary" /> : <Menu className="w-5 h-5 text-primary" />}
          </button>

          <div className="lg:hidden">
            <h1 className="text-xl font-bold tracking-tight">
              Trade<span className="text-primary glow-cyan">X</span>
            </h1>
          </div>
        </div>

        {/* Right side: Live USDT + Theme */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <a
              href="https://wa.me/918764355515"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              <div className="flex items-center -space-x-1">
                <div className="w-5 h-5 rounded-full bg-[#26A17B] flex items-center justify-center ring-2 ring-background z-10 shadow-sm">
                  <span className="text-[10px] text-white font-bold">$</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center ring-2 ring-background shadow-sm">
                  <span className="text-[10px] text-white font-bold">₹</span>
                </div>
              </div>
              <div className="flex flex-col items-start leading-none hidden sm:flex">
                <span className="text-[9px] uppercase font-bold text-emerald-500 tracking-wider">Buy / Sell</span>
                <span className="text-xs font-bold text-foreground">USDT</span>
              </div>

              {/* Tooltip on hover */}
              <span className="pointer-events-none absolute -bottom-10 right-0 w-[140px] bg-background border border-border text-foreground text-xs text-center py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-50">
                Trade via WhatsApp
              </span>
            </a>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Live USDT</span>
              <span className="font-mono text-sm font-bold text-primary">
                {usdtLoading ? '...' : `₹${usdtRate?.toFixed(2)}`}
              </span>
            </div>
          </div>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-muted/50 border border-border hover:bg-muted transition-colors"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-blue-400" />}
          </button>
        </div>
      </div>

      {/* Bottom Navigation (Mobile Only) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden glass-panel border-t border-border mt-auto shadow-[0_-8px_30px_rgba(0,0,0,0.12)]">
        <div className="flex items-center justify-around p-1.5 pb-2">
          {userRole !== 'admin' && mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex flex-col items-center justify-center w-14 p-1 rounded-xl transition-all duration-300 ${isActive ? 'text-primary scale-105' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <div className={`relative flex items-center justify-center p-1.5 rounded-full mb-0.5 transition-colors ${isActive ? 'bg-primary/20' : 'bg-transparent'}`}>
                  <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : ''}`} />
                </div>
                <span className="text-[9px] font-medium tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar */}
      <motion.div
        className={`fixed top-0 left-0 h-screen w-64 glass-panel border-r border-border z-40 p-6 space-y-6 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'
          }`}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Logo and Info */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight">
            Trade<span className="text-primary glow-cyan">X</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">{t.wealthTerminal}</p>
        </div>

        {/* User Info (Rank removed as requested, put elsewhere) */}
        <div className="glass-panel rounded-lg p-3 mb-6 space-y-3">
          <div className="flex flex-col gap-1 text-xs text-muted-foreground pt-2">
            <div className="flex justify-between items-center bg-muted/50 p-2 rounded">
              <span className="font-semibold text-foreground">UID:</span>
              <span className="font-mono">{username.split('@')[0]}</span>
            </div>
            <div className="flex justify-between">
              <span>Inv. Start:</span>
              <span>{investmentStartDate ? investmentStartDate.toLocaleDateString() : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-2">
          {activeNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <motion.button
                key={item.id}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-semibold transition-all ${isActive
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                whileHover={{ x: isActive ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onViewChange(item.id);
                  setIsMobileMenuOpen(false);
                }}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </nav>



        {/* Logout */}
        <div className="lg:absolute lg:bottom-6 lg:left-6 lg:right-6 space-y-4 mt-6 lg:mt-0 pb-6 lg:pb-0">
          <button
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-destructive hover:bg-destructive/10 transition-colors font-semibold shadow-sm"
            onClick={() => {
              localStorage.removeItem('token');
              setIsMobileMenuOpen(false);
              window.location.reload();
            }}
          >
            <LogOut className="w-5 h-5" />
            <span>{t.signout}</span>
          </button>
          <div className="glass-panel rounded-lg p-3 flex flex-col items-center gap-2">
            <button
              onClick={() => {
                onViewChange('rewards');
                setIsMobileMenuOpen(false);
              }}
              className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              🎮 Platform Play Guide
            </button>
            <p className="text-[10px] text-muted-foreground text-center">
              © 2023 TradeX Platform
            </p>
          </div>
        </div>
      </motion.div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
