import { motion } from 'motion/react';
import { TrendingUp, Shield, Zap, ArrowRight, Activity, Users, CheckCircle2, Lock, Sparkles, Menu, X, Globe, Facebook, Send as TgSend, Instagram, PlayCircle, MessageCircle, FileText, FileWarning, ShieldAlert, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AuthModal } from './AuthModal';
import { useTradeX } from '../context/TradeXContext';
import { translations } from '../utils/translations';
import { useUSDTRate } from '../utils/useUSDTRate';
import { FeatureModal } from './FeatureModal';

const standardTiers = [
  { amount: 50, rate: 1.5, isPremium: false },
  { amount: 100, rate: 1.5, isPremium: false },
  { amount: 200, rate: 1.5, isPremium: false },
  { amount: 500, rate: 1.6, isPremium: true },
  { amount: 1000, rate: 1.6, isPremium: true },
  { amount: 2500, rate: 1.6, isPremium: true },
  { amount: 5000, rate: 1.6, isPremium: true }
];

const getReturnText = (amount: number, language: string) => {
  const returnValues: Record<number, number> = { 50: 45, 100: 90, 200: 190, 500: 480, 1000: 960, 2500: 2400, 5000: 4800 };
  const val = returnValues[amount] || amount;
  return language === 'en' ? `Get $${val} in 60 days` : `60 दिनों में $${val} प्राप्त करें`;
};

interface LandingPageProps {
  onEnterApp: (view: string) => void;
  onViewLegal: (page: string) => void;
}

export function LandingPage({ onEnterApp, onViewLegal }: LandingPageProps) {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<{ title: string; description: string } | null>(null);

  const { language, setLanguage, theme, setTheme } = useTradeX();
  const { rate: usdtRate, loading: usdtLoading } = useUSDTRate();
  const t = translations[language].landing;
  const tInvest = translations[language].invest;

  const openAuth = (tab: 'login' | 'signup') => {
    setAuthTab(tab);
    setIsAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-background bg-gradient-to-br from-cyan-500/10 via-purple-600/10 to-pink-500/10 bg-fixed text-foreground overflow-x-hidden relative scroll-smooth">
      <AuthModal
        isOpen={isAuthOpen}
        onOpenChange={setIsAuthOpen}
        defaultTab={authTab}
        onSuccess={(role) => onEnterApp(role === 'admin' ? 'admin' : 'dashboard')}
      />

      <FeatureModal
        isOpen={!!selectedFeature}
        onClose={() => setSelectedFeature(null)}
        title={selectedFeature?.title || ''}
        description={selectedFeature?.description || ''}
      />

      {/* Background Effect with Astro-Image */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div 
          className="absolute inset-x-0 top-0 h-[90vh] bg-cover bg-center opacity-[0.18] mix-blend-lighten"
          style={{ backgroundImage: "url('/space_astronaut.png')" }}
        />
        {/* Soft fading overlay to match standard page styling without hiding the new gradient */}
        <div className="absolute inset-x-0 top-0 h-[90vh] bg-gradient-to-b from-transparent via-background/20 to-transparent"></div>
        {/* Fixed Ambient Glows matching the gradient theme */}
        <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
        <div className="fixed top-[40%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] mix-blend-screen pointer-events-none"></div>
        <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-pink-500/15 rounded-full blur-[150px] mix-blend-screen pointer-events-none"></div>
      </div>

      {/* Navbar (Landing) */}
      <nav className="relative z-50 flex items-center justify-between p-6 lg:px-12 backdrop-blur-sm border-b border-border/10 sticky top-0 bg-background/80">
        <div className="flex items-center space-x-2">
          <h1 className="text-3xl font-bold tracking-tight relative z-50">
            Trade<span className="text-primary glow-cyan bg-clip-text">X</span>
          </h1>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-muted-foreground">
          <a href="#features" className="hover:text-primary transition-colors">{t.features}</a>
          <a href="#plans" className="hover:text-primary transition-colors">{t.plansBoosters}</a>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/50 text-xs font-semibold">
            <span className="text-muted-foreground">USDT/INR:</span>
            <span className="text-primary">{usdtLoading ? '...' : `₹${usdtRate?.toFixed(2)}`}</span>
          </div>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex items-center justify-center p-2 rounded-lg border border-border/50 hover:bg-muted transition-colors"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/50 hover:bg-muted transition-colors text-xs font-semibold"
            title="Toggle Language"
          >
            <Globe className="w-4 h-4" />
            {language === 'en' ? 'EN' : 'HI'}
          </button>
          <button
            onClick={() => openAuth('login')}
            className="text-sm font-semibold hover:text-primary transition-colors ml-2"
          >
            {t.signIn}
          </button>
          <button
            onClick={() => openAuth('signup')}
            className="px-6 py-2.5 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-all font-semibold glow-cyan hover:shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            {t.createAccount}
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="md:hidden flex items-center relative z-50 space-x-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex items-center gap-1 p-2 rounded-lg border border-border/50 text-xs font-semibold"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1 p-2 rounded-lg border border-border/50 text-xs font-semibold"
          >
            <Globe className="w-4 h-4" />
            {language === 'en' ? 'EN' : 'HI'}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-foreground p-2 focus:outline-none"
          >
            {isMobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-md pt-24 px-6 pb-24 flex flex-col space-y-4 overflow-y-auto block">

          <div className="flex justify-between items-center border-b border-border/20 pb-4 mb-2">
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground uppercase leading-none">Live USDT/INR Rate</span>
              <span className="text-sm font-bold text-primary">{usdtLoading ? '...' : `₹${usdtRate?.toFixed(2)}`}</span>
            </div>
          </div>

          <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold text-foreground border-b border-border/20 pb-3">{t.features}</a>
          <a href="#plans" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-semibold text-foreground border-b border-border/20 pb-3">{t.plansBoosters}</a>
          <button
            onClick={() => { setIsMobileMenuOpen(false); openAuth('login'); }}
            className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3"
          >
            {t.signIn}
          </button>

          <div className="flex flex-col space-y-4 pt-2">
            <button onClick={() => { setIsMobileMenuOpen(false); window.dispatchEvent(new Event('open-service-modal')); }} className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3">
              Service
            </button>
            <a href="https://t.me/+yi-13vuNz8VkMjk1" target="_blank" rel="noopener noreferrer" className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3">
              Telegram
            </a>
            <button onClick={() => { onViewLegal('terms'); setIsMobileMenuOpen(false); }} className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3">
              Terms of Service
            </button>
            <button onClick={() => { onViewLegal('withdrawalPolicies'); setIsMobileMenuOpen(false); }} className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3">
              Withdrawal Guidelines
            </button>
            <button onClick={() => { onViewLegal('privacy'); setIsMobileMenuOpen(false); }} className="text-lg font-semibold text-left text-foreground border-b border-border/20 pb-3">
              Privacy Policy
            </button>
            <button onClick={() => { setIsMobileMenuOpen(false); openAuth('login'); }} className="text-lg font-semibold text-left text-primary border-b border-border/20 pb-3">
              🎮 Play Guide
            </button>
          </div>

          <button
            onClick={() => { setIsMobileMenuOpen(false); openAuth('signup'); }}
            className="px-6 py-3 mt-4 text-center rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-[0_0_20px_rgba(0,240,255,0.3)]"
          >
            {t.createAccount}
          </button>
        </div>
      )}

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[85vh] px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl space-y-8"
        >
          {/* Floating Digital Assets Elements for Hero */}
          <motion.div
            className="absolute hidden lg:flex flex-col gap-2 p-4 glass-panel rounded-2xl top-1/4 -left-10 md:left-[5%] rotate-[-6deg] shadow-2xl shadow-primary/20 bg-background/60"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            whileHover={{ scale: 1.05, rotate: 0 }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-full">
                <Activity className="text-green-400 w-5 h-5" />
              </div>
              <div>
                <div className="font-bold tracking-tight text-foreground">+45.2% Daily</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Network Yield</div>
              </div>
            </div>
            <div className="w-full h-8 mt-2 flex items-end gap-1 opacity-50">
              {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
                <motion.div
                  key={i}
                  className="w-2 bg-gradient-to-t from-green-500/10 to-green-400 rounded-t-sm"
                  initial={{ height: "10%" }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: i * 0.1 }}
                />
              ))}
            </div>
          </motion.div>

          <motion.div
            className="absolute hidden lg:flex flex-col gap-2 p-5 glass-panel rounded-2xl bottom-1/4 -right-10 md:right-[5%] rotate-[6deg] shadow-2xl shadow-[var(--gold)]/20 bg-background/60"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            whileHover={{ scale: 1.05, rotate: 0 }}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border/50 pb-3">
              <span className="text-xs font-semibold text-muted-foreground">Global TVL</span>
              <span className="font-mono text-sm font-bold text-[var(--gold)]">$14.2M</span>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Users className="w-8 h-8 text-[var(--gold)] opacity-80" />
              <div className="flex flex-col text-left">
                <span className="text-xs text-muted-foreground font-semibold">Active Traders</span>
                <span className="font-bold text-foreground">124,592</span>
              </div>
            </div>
          </motion.div>

          {/* Existing Hero content */}
          <div className="inline-flex items-center space-x-2 glass-panel border-primary/30 px-5 py-2.5 rounded-full mb-4 shadow-[0_0_15px_rgba(0,240,255,0.1)] relative z-10">
            <Zap className="w-5 h-5 text-gold glow-gold" />
            <span className="text-sm font-semibold tracking-wide uppercase text-foreground">
              {t.futureWealth}
            </span>
          </div>

          <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            {t.heroTitlePrefix} <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-300 to-accent glow-cyan">
              {t.heroTitleHighlight}
            </span>
          </h2>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t.heroDesc}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => openAuth('signup')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-all flex items-center justify-center gap-2"
            >
              {t.getStarted}
              <ArrowRight className="w-5 h-5" />
            </motion.button>
            <motion.a
              href="#plans"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto px-8 py-4 rounded-full glass-panel hover:bg-white/5 font-bold text-lg transition-all text-center inline-block"
            >
              {t.viewPlanDetails}
            </motion.a>
          </div>

          {/* Where the world does markets section with gorgeous neon-glowing multi-pane charts */}
          <motion.div
            className="mt-16 space-y-8 w-full max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <div className="space-y-4">
              <h3 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                Where the world does markets
              </h3>
              <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto font-medium">
                Join 100 million traders and investors taking the future into their own hands.
              </p>
            </div>

            {/* Glowing Chart Mockup Card with custom halo */}
            <div className="relative group w-full mx-auto rounded-2xl p-1 bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 shadow-2xl shadow-cyan-500/10 hover:shadow-cyan-500/30 transition-all duration-500">
              {/* Outer Pulsing Neon Blur Aura */}
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 opacity-60 blur-lg group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-glow"></div>
              
              {/* Actual Content Container */}
              <div className="relative bg-[#07090e] rounded-[14px] overflow-hidden aspect-[16/10] flex items-center justify-center border border-white/5">
                <div className="absolute inset-0 w-full h-full bg-black pointer-events-none">
                  <iframe 
                    src="https://www.youtube.com/embed/Oidr0rfwlyY?autoplay=1&mute=1&loop=1&playlist=Oidr0rfwlyY&controls=0&showinfo=0&rel=0&modestbranding=1" 
                    className="w-full h-[130%] -mt-[15%] scale-[1.15] opacity-90 group-hover:opacity-100 transition duration-700 pointer-events-none" 
                    allow="autoplay; encrypted-media"
                  />
                </div>
              </div>
            </div>

            <div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openAuth('signup')}
                className="px-6 py-3 rounded-full border border-border hover:bg-muted text-sm font-semibold transition-all hover:border-primary/50"
              >
                Explore features
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-24 px-6 lg:px-12 bg-secondary/30 border-y border-border/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h3 className="text-3xl md:text-5xl font-bold tracking-tight">{t.whyChoose}<span className="text-primary glow-cyan">X</span></h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t.whyChooseDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<TrendingUp className="w-8 h-8 text-primary" />}
              title={t.dailyReturnsTitle}
              description={t.dailyReturnsDesc}
              delay={0.1}
              glowColor="primary"
              onClick={() => setSelectedFeature({ title: t.dailyReturnsTitle, description: t.dailyReturnsDesc })}
              visual={
                <div className="w-full h-16 mt-2 relative overflow-hidden bg-background/30 rounded-xl p-3 border border-border/30">
                  <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path 
                      d="M0,30 Q15,22 30,24 T60,10 T85,8 T100,2 L100,30 Z" 
                      fill="url(#sparkline-grad)"
                    />
                    <motion.path 
                      d="M0,30 Q15,22 30,24 T60,10 T85,8 T100,2" 
                      fill="none" 
                      stroke="var(--primary)" 
                      strokeWidth="2"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute right-3 top-3.5 w-2 h-2 bg-primary rounded-full animate-ping"></div>
                  <div className="absolute right-3 top-3.5 w-2 h-2 bg-primary rounded-full"></div>
                </div>
              }
            />
            <FeatureCard
              icon={<Users className="w-8 h-8 text-accent" />}
              title={t.teamHubTitle}
              description={t.teamHubDesc}
              delay={0.2}
              glowColor="accent"
              onClick={() => setSelectedFeature({ title: t.teamHubTitle, description: t.teamHubDesc })}
              visual={
                <div className="w-full h-16 mt-2 relative overflow-hidden bg-background/30 rounded-xl p-3 border border-border/30 flex items-center justify-around">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="relative flex flex-col items-center">
                      <motion.div 
                        className="w-4 h-4 rounded-full bg-accent/20 border border-accent flex items-center justify-center text-[8px] font-bold text-accent"
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                      >
                        <span className="relative z-10">+</span>
                      </motion.div>
                      <div className="text-[9px] font-mono text-muted-foreground mt-1">Lvl {i}</div>
                    </div>
                  ))}
                  <div className="absolute inset-0 z-0 pointer-events-none opacity-30 flex items-center">
                    <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent"></div>
                  </div>
                </div>
              }
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8 text-gold glow-gold" />}
              title={t.secureOpsTitle}
              description={t.secureOpsDesc}
              delay={0.3}
              glowColor="gold"
              onClick={() => setSelectedFeature({ title: t.secureOpsTitle, description: t.secureOpsDesc })}
              visual={
                <div className="w-full h-16 mt-2 relative overflow-hidden bg-background/30 rounded-xl p-3 border border-border/30 flex items-center justify-between">
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-muted-foreground uppercase font-mono">Encryption</span>
                    <span className="text-xs font-bold text-[var(--gold)] font-mono">AES-256 GCM</span>
                  </div>
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <motion.div 
                      className="absolute inset-0 rounded-full border border-dashed border-[var(--gold)]/30"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.div 
                      className="w-6 h-6 rounded-lg bg-[var(--gold)]/10 border border-[var(--gold)]/50 flex items-center justify-center"
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <Shield className="w-3 h-3 text-[var(--gold)] glow-gold" />
                    </motion.div>
                  </div>
                </div>
              }
            />
            <FeatureCard
              icon={<Activity className="w-8 h-8 text-green-400" />}
              title={t.ledgerTitle}
              description={t.ledgerDesc}
              delay={0.4}
              glowColor="green"
              onClick={() => setSelectedFeature({ title: t.ledgerTitle, description: t.ledgerDesc })}
              visual={
                <div className="w-full h-16 mt-2 relative overflow-hidden bg-background/30 rounded-xl p-3 border border-border/30 flex items-end gap-1.5 justify-between">
                  {[45, 75, 55, 90, 60, 85, 50, 95].map((h, i) => (
                    <div key={i} className="flex-1 bg-muted/30 rounded-t-sm h-full flex items-end">
                      <motion.div 
                        className="w-full bg-gradient-to-t from-green-500/20 to-green-400 rounded-t-sm"
                        initial={{ height: "15%" }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: i * 0.15 }}
                      />
                    </div>
                  ))}
                </div>
              }
            />
          </div>
        </div>
      </section>

      {/* Plan Details & Boosters */}
      <section id="plans" className="relative z-10 py-24 px-6 lg:px-12 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h3 className="text-3xl md:text-5xl font-bold tracking-tight">{t.planDetailsTitle}</h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t.planDetailsDesc}</p>
          </div>

          {/* Jackpot Booster Hero Card */}
          <motion.div
            className="relative glass-panel rounded-2xl p-8 md:p-12 border-2 border-[var(--gold)] overflow-hidden mb-16"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--gold)] opacity-10 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[var(--gold)] opacity-5 rounded-full blur-3xl" />

            <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold)]/20 text-[var(--gold)] text-xs font-semibold mb-4">
                  <Sparkles className="w-3 h-3" />
                  {tInvest.jackpotBooster}
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-4">
                  {tInvest.boosterTitle}
                </h2>
                <p className="text-muted-foreground mb-6 text-lg">
                  {tInvest.boosterSubtitle}
                </p>

                <div className="flex items-start gap-3 mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
                  <Lock className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-destructive mb-1">{tInvest.warningTitle}</p>
                    <p className="text-muted-foreground">
                      {tInvest.warningText}
                    </p>
                  </div>
                </div>

                <motion.button
                  className="px-8 py-4 bg-gradient-to-r from-[var(--gold)] to-yellow-600 text-[var(--gold-foreground)] rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-[var(--gold)]/50 transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openAuth('signup')}
                >
                  {tInvest.activateBooster}
                </motion.button>
              </div>

              <div className="hidden md:flex items-center justify-center">
                <div className="relative">
                  <motion.div
                    className="w-64 h-64 rounded-full bg-gradient-to-br from-[var(--gold)] to-yellow-700 flex items-center justify-center"
                    animate={{
                      boxShadow: [
                        '0 0 60px rgba(255, 184, 0, 0.4)',
                        '0 0 80px rgba(255, 184, 0, 0.6)',
                        '0 0 60px rgba(255, 184, 0, 0.4)'
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <div className="text-center">
                      <Zap className="w-24 h-24 text-white mx-auto mb-4" />
                      <div className="text-4xl font-bold text-white">$10</div>
                      <div className="text-sm text-white/80">Per Day</div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Standard Tiers Grid */}
          <div className="space-y-6">
            <div className="text-center">
              <h4 className="text-3xl font-bold">{t.standardTiersTitle}</h4>
              <p className="text-muted-foreground mt-2">{t.standardTiersDesc}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {standardTiers.map((tier, index) => {
                const dailyReturn = tier.amount * (tier.rate / 100);
                return (
                  <motion.div
                    key={tier.amount}
                    className={`glass-panel rounded-xl p-6 hover:border-primary/50 transition-all cursor-pointer ${tier.isPremium ? 'border border-primary/30' : ''
                      }`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    onClick={() => openAuth('signup')}
                  >
                    {tier.isPremium && (
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold mb-3">
                        <TrendingUp className="w-3 h-3" />
                        {tInvest.premium}
                      </div>
                    )}
                    <div className="text-3xl font-bold mb-2">${tier.amount}</div>
                    <div className="text-sm text-muted-foreground mb-4">{tInvest.investmentTier}</div>

                    <div className="space-y-2 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{tInvest.dailyRate}</span>
                        <span className="font-semibold text-primary">{tier.rate}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{tInvest.expectedReturn}</span>
                        <span className="font-semibold font-mono-tabular">${dailyReturn.toFixed(2)}</span>
                      </div>
                    </div>

                    <motion.button
                      className="w-full px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg font-semibold text-sm transition-colors"
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => { e.stopPropagation(); openAuth('signup'); }}
                    >
                      {t.investNow}
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live Trades Table */}
      <LiveTradesTable />

      {/* Terminology Modal Placeholders or Links */}
      <section className="relative z-10 py-16 px-6 text-center border-t border-border/20 bg-background/50">
        <div className="max-w-4xl mx-auto space-y-6">
          <h4 className="text-2xl font-bold">{t.transparentOpsTitle}</h4>
          <p className="text-muted-foreground">{t.transparentOpsDesc}</p>

          <div className="flex flex-wrap justify-center gap-6 pt-4 text-sm font-medium">
            <button onClick={() => onViewLegal('terms')} className="text-muted-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-primary/30">{t.readTerms}</button>
            <button onClick={() => onViewLegal('privacy')} className="text-muted-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-primary/30">{t.privacyPolicy}</button>
            <button onClick={() => onViewLegal('withdrawalPolicies')} className="text-muted-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-primary/30">{t.withdrawalGuideline}</button>
            <button onClick={() => openAuth('login')} className="text-muted-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-primary/30 text-primary font-bold">Play Guide</button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-6 lg:px-12 border-t border-border/20 flex flex-col items-center justify-between text-muted-foreground text-sm bg-secondary/30 backdrop-blur-lg">
        <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-7xl mx-auto gap-6">
          <p>© 2023 TradeX Wealth Terminal. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary hover:scale-110 transition-all text-muted-foreground"><Facebook className="w-5 h-5" /></a>
            <a href="https://wa.me/918764355515" target="_blank" rel="noopener noreferrer" className="hover:text-green-400 hover:scale-110 transition-all text-muted-foreground" title="WhatsApp Support"><MessageCircle className="w-5 h-5" /></a>
            <a href="https://t.me/+yi-13vuNz8VkMjk1" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:scale-110 transition-all text-muted-foreground"><TgSend className="w-5 h-5" /></a>
            <a href="https://www.instagram.com/tradewith000__?igsh=YXpxdGVzd2xtdW9z" target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:scale-110 transition-all text-muted-foreground"><Instagram className="w-5 h-5" /></a>
          </div>


        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay, onClick, visual, glowColor = 'primary' }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
  delay: number; 
  onClick?: () => void;
  visual?: React.ReactNode;
  glowColor?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -10, scale: 1.02 }}
      onClick={onClick}
      className="glass-panel p-8 rounded-[2rem] flex flex-col items-start text-left space-y-5 hover:border-primary/50 hover:shadow-[0_10px_40px_rgba(0,240,255,0.15)] transition-all bg-card/40 group relative overflow-hidden cursor-pointer"
    >
      {/* Dynamic Backglow */}
      <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${
        glowColor === 'primary' ? 'bg-primary/20' : 
        glowColor === 'accent' ? 'bg-accent/20' : 
        glowColor === 'gold' ? 'bg-amber-500/20' : 'bg-green-500/20'
      }`} />

      <div className="p-4 bg-background/80 rounded-2xl shadow-inner border border-border/20 group-hover:scale-110 transition-transform duration-300 relative z-10">
        {icon}
      </div>
      
      <div className="space-y-2 relative z-10 w-full">
        <h4 className="text-2xl font-bold tracking-tight group-hover:text-primary transition-colors duration-300">{title}</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
      </div>

      {visual && (
        <div className="w-full pt-2 relative z-10">
          {visual}
        </div>
      )}
    </motion.div>
  );
}

function LiveTradesTable() {
  const [trades, setTrades] = useState<any[]>([]);

  useEffect(() => {
    const generateTrade = () => {
      const firstNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V', 'W'];
      const lastNames = ['a', 'e', 'i', 'o', 'u', 'y', 'n', 'h', 's', 'r', 'l', 'm', 't', 'k'];

      const f = firstNames[Math.floor(Math.random() * firstNames.length)];
      const l = lastNames[Math.floor(Math.random() * lastNames.length)];
      const user = `${f}***${l}`;

      const isBuy = Math.random() > 0.5;
      const amount = (Math.random() * 5000 + 50).toFixed(2);

      return {
        id: Math.random().toString(36).substring(7),
        user,
        type: isBuy ? 'Buy' : 'Sell',
        amount,
        time: new Date().toLocaleTimeString()
      };
    };

    // Initial load
    const initialTrades = Array.from({ length: 6 }, generateTrade);
    setTrades(initialTrades);

    // Live updates
    const interval = setInterval(() => {
      setTrades(prev => [generateTrade(), ...prev.slice(0, 5)]);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative z-10 py-16 px-6 lg:px-12 overflow-hidden bg-background/50 border-t border-border/20">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold tracking-tight mb-2">Live Market Activity</h3>
          <p className="text-muted-foreground text-sm">Real-time trades from our global network</p>
        </div>

        <div className="glass-panel rounded-xl overflow-hidden border border-border/50">
          <div className="grid grid-cols-4 gap-4 p-4 border-b border-border/20 bg-muted/20 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <div>User</div>
            <div>Action</div>
            <div className="text-right">Amount</div>
            <div className="text-right">Time</div>
          </div>
          <div className="relative">
            <div className="flex flex-col">
              {trades.map((trade, index) => (
                <motion.div
                  key={trade.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`grid grid-cols-4 gap-4 p-4 items-center border-b border-border/10 ${index % 2 === 0 ? 'bg-background/20' : 'bg-transparent'}`}
                >
                  <div className="font-mono font-medium">{trade.user}</div>
                  <div>
                    <span className={`px-2 py-1 rounded text-[10px] uppercase tracking-wider font-bold ${trade.type === 'Buy' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {trade.type}
                    </span>
                  </div>
                  <div className="text-right font-mono font-bold">${trade.amount}</div>
                  <div className="text-right text-xs text-muted-foreground font-mono">{trade.time}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
