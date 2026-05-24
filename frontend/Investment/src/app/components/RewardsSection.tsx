import { motion } from 'motion/react';
import { Trophy, Gift, Target, Sparkles, HelpCircle, FileText, Download, UserPlus, Dices, X, CheckCircle2 } from 'lucide-react';
import { ScratchCard } from './ScratchCard';
import { useTradeX } from '../context/TradeXContext';
import { useState } from 'react';

export function RewardsSection() {
  const { balance, updateBalance } = useTradeX();
  const [selectedGuide, setSelectedGuide] = useState<{title: string, desc: string, fullDesc: string} | null>(null);

  const handleScratchComplete = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch('http://localhost:5000/api/user/scratch-card', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        updateBalance({
          standardEarnings: balance.standardEarnings + balance.claimableEarnings,
          claimableEarnings: 0
        });
      } else {
        const errorData = await res.json();
        console.error('Failed to claim earnings:', errorData.message);
      }
    } catch (err) {
      console.error('Network error while claiming earnings', err);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-6 pb-24 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Earnings & Claims</h1>
        <p className="text-sm text-muted-foreground">Claim your daily earnings and use spin wheel.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Scratch Card Area */}
        <motion.div 
          className="glass-panel rounded-2xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Gift className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Daily Bonus Card</h2>
          </div>
          
          <ScratchCard 
            amount={balance.claimableEarnings} 
            isUnlocked={balance.claimableEarnings > 0} 
            onComplete={handleScratchComplete} 
          />

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              {balance.claimableEarnings > 0 
                ? "Scratch the card to claim today's earnings!" 
                : "You've successfully claimed your earnings for today."}
            </p>
          </div>
        </motion.div>

        {/* Points & Lucky Spin Area */}
        <motion.div 
          className="glass-panel rounded-2xl p-6 relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--gold)]/5 rounded-full blur-2xl" />
          
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-5 h-5 text-[var(--gold)]" />
            <h2 className="text-xl font-semibold">Your Points</h2>
          </div>

          <div className="text-4xl font-bold font-mono tracking-tight text-[var(--gold)] mb-6 glow-gold">
            {balance.points} <span className="text-lg text-muted-foreground font-sans">Pts</span>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-muted/30 border border-border">
              <div className="flex flex-col items-center justify-center text-center">
                {/* Visual Spin Wheel Placeholder */}
                <div className="relative w-32 h-32 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-[var(--gold)] border-dashed animate-[spin_10s_linear_infinite] flex items-center justify-center bg-[var(--gold)]/10">
                  </div>
                  <div className="absolute inset-2 rounded-full border-2 border-primary/50 flex items-center justify-center bg-background z-10 shadow-[0_0_15px_rgba(var(--gold),0.3)]">
                    <Dices className="w-8 h-8 text-[var(--gold)]" />
                  </div>
                  {/* Wheel Pointer */}
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-primary rotate-45 z-20"></div>
                </div>
                
                <h3 className="font-bold text-lg mb-1">Weekly Lucky Spin</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Use 100 points to play the lucky spin!<br />Opens once a week. Win massive USDT bonuses.
                </p>
                <button 
                  className={`w-full py-3 rounded-xl text-sm font-bold transition-all shadow-lg ${
                    balance.points >= 100 
                    ? 'bg-gradient-to-r from-[var(--gold)] to-yellow-600 text-black hover:scale-105' 
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  Play Lucky Spin (100 Pts)
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">How to earn points?</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className={`flex items-center gap-2 ${balance.pointStatus?.firstDeposit ? 'text-emerald-400 opacity-70' : ''}`}>
                  {balance.pointStatus?.firstDeposit ? <CheckCircle2 className="w-3 h-3" /> : <Target className="w-3 h-3 text-primary" />} 
                  Make your first deposit (10 Pts)
                </li>
                <li className={`flex items-center gap-2 ${balance.pointStatus?.twoReferrals ? 'text-emerald-400 opacity-70' : ''}`}>
                  {balance.pointStatus?.twoReferrals ? <CheckCircle2 className="w-3 h-3" /> : <Target className="w-3 h-3 text-primary" />} 
                  Add 2 active direct referrals (20 Pts)
                </li>
                <li className={`flex items-center gap-2 ${balance.pointStatus?.firstWithdrawal ? 'text-emerald-400 opacity-70' : ''}`}>
                  {balance.pointStatus?.firstWithdrawal ? <CheckCircle2 className="w-3 h-3" /> : <Target className="w-3 h-3 text-primary" />} 
                  Execute your first withdrawal (5 Pts)
                </li>
                <li className={`flex items-center gap-2 ${balance.pointStatus?.bronzeRank ? 'text-emerald-400 opacity-70' : ''}`}>
                  {balance.pointStatus?.bronzeRank ? <CheckCircle2 className="w-3 h-3" /> : <Target className="w-3 h-3 text-primary" />} 
                  Reach Bronze Rank (30 Pts)
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Information Cards */}
      <h2 className="text-xl font-bold tracking-tight mt-8 mb-4 min-h-[40px] flex items-center">Platform Guide</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: HelpCircle, title: 'How to Play?', desc: 'Learn the platform basics and mechanics.', color: 'text-blue-400', fullDesc: "Welcome to TradeX! To participate, simply choose an investment tier from the Invest section. For standard tiers, you'll earn daily continuous percentage returns based on your tier. If you activate the Jackpot Booster, you'll receive enhanced payouts but must maintain a specific locked balance." },
          { icon: FileText, title: 'Referral Policies', desc: 'Detailed rules on ranks and team building.', color: 'text-purple-400', fullDesc: "Referrals dictate your Rank! Every time a direct referral adds funds, you earn an instant 10% bonus. More importantly, as your total 'Team Size' grows (which includes direct AND indirect referrals), your Rank upgrades from Bronze up to Platinum, unlocking higher permanent daily bonus streams." },
          { icon: Download, title: 'Doc Download', desc: 'Get official PDF guides and presentations.', color: 'text-green-400', fullDesc: "The official PDF documents contain all strict regulations, fee structures, margin thresholds, and company registration details. Please click the download button below to save the latest English PDF guide to your device." },
          { icon: UserPlus, title: 'Invite Friends', desc: 'Share your referral link to build your team.', color: 'text-orange-400', fullDesc: "Navigate to your 'Team' tab to find your unique referral link. Send this link directly to your friends on WhatsApp or Telegram. Once they sign up and deposit, they become part of your Team Size forever!" }
        ].map((item, idx) => (
          <motion.button
            key={idx}
            className="p-4 glass-panel rounded-xl text-left hover:bg-muted/50 transition-colors flex flex-col gap-2 cursor-pointer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + (idx * 0.05) }}
            onClick={() => setSelectedGuide(item)}
          >
            <item.icon className={`w-6 h-6 ${item.color}`} />
            <h3 className="font-semibold text-sm">{item.title}</h3>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </motion.button>
        ))}
      </div>

      {/* Guide Details Modal */}
      {selectedGuide && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-2xl p-6 max-w-md w-full relative"
          >
            <button 
              onClick={() => setSelectedGuide(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-bold mb-2">{selectedGuide.title}</h3>
            <p className="text-muted-foreground text-sm mb-6 pb-4 border-b border-border/50">{selectedGuide.desc}</p>
            <div className="text-base leading-relaxed mb-6">
              {selectedGuide.fullDesc}
            </div>
            {selectedGuide.title === 'Doc Download' && (
              <a 
                href="/dummy-guide.pdf" 
                download
                className="w-full block text-center py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:shadow-lg transition-all mb-2"
              >
                Download PDF
              </a>
            )}
            <button 
              onClick={() => setSelectedGuide(null)}
              className="w-full py-3 bg-muted text-foreground font-semibold rounded-lg hover:bg-muted/80 transition-all"
            >
              Close Guide
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
