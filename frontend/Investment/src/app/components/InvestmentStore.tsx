import { motion } from 'motion/react';
import { Zap, TrendingUp, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTradeX } from '../context/TradeXContext';
import { PaymentFunnel } from './PaymentFunnel';
import { translations } from '../utils/translations';

const standardTiers = [
  { amount: 50, rate: 1.5, isPremium: false },
  { amount: 100, rate: 1.5, isPremium: false },
  { amount: 200, rate: 1.5, isPremium: false },
  { amount: 500, rate: 1.6, isPremium: true },
  { amount: 1000, rate: 1.6, isPremium: true },
  { amount: 2500, rate: 1.6, isPremium: true },
  { amount: 5000, rate: 1.6, isPremium: true }
];

export function InvestmentStore() {
  const { addInvestment, language } = useTradeX();
  const t = translations[language].invest;
  const [selectedTier, setSelectedTier] = useState<{ amount: number; type: 'standard' | 'booster' } | null>(null);

  const handleInvestmentRequest = (amount: number, type: 'standard' | 'booster') => {
    const dailyRate = type === 'booster' ? 10 : amount * (amount >= 500 ? 0.016 : 0.015);
    const investment = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      type,
      dailyRate,
      status: 'pending' as const,
      createdAt: new Date()
    };
    addInvestment(investment);
    setSelectedTier({ amount, type });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </div>

      {/* Jackpot Booster Hero Card */}
      <motion.div
        className="relative glass-panel rounded-2xl p-8 md:p-12 border-2 border-[var(--gold)] overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--gold)] opacity-10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[var(--gold)] opacity-5 rounded-full blur-3xl" />

        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold)]/20 text-[var(--gold)] text-xs font-semibold mb-4">
              <Sparkles className="w-3 h-3" />
              {t.jackpotBooster}
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              {t.boosterTitle}
            </h2>
            <p className="text-muted-foreground mb-6 text-lg">
              {t.boosterSubtitle}
            </p>

            <div className="flex items-start gap-3 mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
              <Lock className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-destructive mb-1">{t.warningTitle}</p>
                <p className="text-muted-foreground">
                  {t.warningText}
                </p>
              </div>
            </div>

            <motion.button
              className="px-8 py-4 bg-gradient-to-r from-[var(--gold)] to-yellow-600 text-[var(--gold-foreground)] rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-[var(--gold)]/50 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleInvestmentRequest(350, 'booster')}
            >
              {t.activateBooster}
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
      <div>
        <h2 className="text-2xl font-bold mb-6">{t.standardTiers}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {standardTiers.map((tier, index) => {
            const dailyReturn = tier.amount * (tier.rate / 100);
            return (
              <motion.div
                key={tier.amount}
                className={`glass-panel rounded-xl p-6 hover:border-primary/50 transition-all cursor-pointer ${
                  tier.isPremium ? 'border border-primary/30' : ''
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                onClick={() => handleInvestmentRequest(tier.amount, 'standard')}
              >
                {tier.isPremium && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold mb-3">
                    <TrendingUp className="w-3 h-3" />
                    {t.premium}
                  </div>
                )}
                <div className="text-3xl font-bold mb-2">${tier.amount}</div>
                <div className="text-sm text-muted-foreground mb-4">{t.investmentTier}</div>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.dailyRate}</span>
                    <span className="font-semibold text-primary">{tier.rate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.expectedReturn}</span>
                    <span className="font-semibold font-mono-tabular">${dailyReturn.toFixed(2)}</span>
                  </div>
                </div>

                <motion.button
                  className="w-full px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg font-semibold text-sm transition-colors"
                  whileTap={{ scale: 0.95 }}
                >
                  {t.investNow}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Payment Funnel Modal */}
      {selectedTier && (
        <PaymentFunnel
          amount={selectedTier.amount}
          type={selectedTier.type}
          onClose={() => setSelectedTier(null)}
        />
      )}
    </div>
  );
}
