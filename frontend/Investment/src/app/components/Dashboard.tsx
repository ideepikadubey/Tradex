import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LiveTicker } from './LiveTicker';
import { RankBadge } from './RankBadge';
import { WithdrawalModal } from './WithdrawalModal';
import { useTradeX } from '../context/TradeXContext';
import { translations } from '../utils/translations';
import { TrendingUp, Wallet, Zap, Users, ArrowUpRight, Send, Activity } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { value: 20 }, { value: 35 }, { value: 28 }, { value: 51 },
  { value: 42 }, { value: 58 }, { value: 70 }, { value: 65 },
  { value: 82 }, { value: 95 }, { value: 88 }, { value: 100 }
];

export function Dashboard() {
  const { balance, rank, language, username } = useTradeX();
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const t = translations[language].dashboard;

  useEffect(() => {
    const fetchTransactions = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:5000/api/user/transactions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setTransactions(await res.json());
      } catch (e) {
        console.error(e);
      }
    };
    fetchTransactions();
  }, []);

  const totalBalance =
    balance.principal +
    balance.standardEarnings +
    balance.boosterPrincipal +
    balance.boosterEarnings +
    balance.referralEarnings +
    balance.rankEarnings;

  const dailyRate =
    (balance.principal < 500 ? balance.principal * 0.015 : balance.principal * 0.016) +
    (balance.boosterPrincipal >= 350 ? 10 : 0);

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-6">
        {/* Top Balances Board */}
        <motion.div
          className="glass-panel rounded-2xl p-6 relative overflow-hidden mt-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
           <div className="grid grid-cols-2 gap-4">
             <div>
               <p className="text-sm font-semibold mb-1">Wallet Balance</p>
               <div className="flex items-center gap-1.5">
                 <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                   <span className="text-[10px] text-emerald-400 font-bold">$</span>
                 </div>
                 <span className="text-2xl font-bold font-mono tracking-tight">
                   {(totalBalance - balance.principal - balance.boosterPrincipal).toFixed(2)}
                 </span>
               </div>
             </div>
             <div>
               <p className="text-sm font-semibold mb-1">Locked Balance</p>
               <div className="flex items-center gap-1.5">
                 <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                   <span className="text-[10px] text-emerald-400 font-bold">$</span>
                 </div>
                 <span className="text-xl font-bold font-mono tracking-tight text-muted-foreground">
                   {(balance.principal + balance.boosterPrincipal).toFixed(2)}
                 </span>
               </div>
             </div>
           </div>
        </motion.div>

        {/* Detailed Income List (Screenshot Layout) */}
        <motion.div className="glass-panel rounded-xl overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          
          <div className="grid grid-cols-3 gap-2 p-4 border-b border-border text-xs text-muted-foreground uppercase font-semibold tracking-wider">
            <div>Category</div>
            <div className="text-right">Today's Earning</div>
            <div className="text-right">Total Income</div>
          </div>

          <div className="divide-y divide-border/50">
            {/* Standard Earnings */}
            <div className="grid grid-cols-3 gap-2 p-4 items-center">
              <div className="text-sm font-semibold">Standard Earnings</div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {(balance.principal < 500 ? balance.principal * 0.015 : balance.principal * 0.016).toFixed(2)}
              </div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {balance.standardEarnings.toFixed(2)}
              </div>
            </div>

            {/* Booster Earnings */}
            <div className="grid grid-cols-3 gap-2 p-4 items-center">
              <div className="text-sm font-semibold text-[var(--gold)]">Jackpot Booster</div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {balance.boosterPrincipal >= 350 ? '10.00' : '0.00'}
              </div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {balance.boosterEarnings.toFixed(2)}
              </div>
            </div>

            {/* Team / Referral */}
            <div className="grid grid-cols-3 gap-2 p-4 items-center">
              <div className="text-sm font-semibold">Team Referral</div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 0.00
              </div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {balance.referralEarnings.toFixed(2)}
              </div>
            </div>

            {/* Rank / Activity */}
            <div className="grid grid-cols-3 gap-2 p-4 items-center">
              <div className="text-sm font-semibold">Rank Bonus</div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 0.00
              </div>
              <div className="text-right text-emerald-400 font-mono text-sm flex items-center justify-end gap-1">
                 <span className="text-[10px] bg-emerald-500/20 text-emerald-400 rounded-full w-3 h-3 flex items-center justify-center">$</span>
                 {balance.rankEarnings.toFixed(2)}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Global actions sticky bottom just above nav if mobile */}
        <div className="flex gap-4 pt-4">
           <motion.button
            className="flex-1 py-4 bg-primary text-primary-foreground rounded-lg font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/50 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsWithdrawalModalOpen(true)}
          >
            <Send className="w-5 h-5" />
            {t.withdraw}
          </motion.button>
        </div>

      {/* Transaction History Section */}
      <motion.div
        className="glass-panel rounded-2xl overflow-hidden mt-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Recent Transactions</h3>
          </div>
        </div>
        <div className="divide-y divide-border/50">
          {transactions.slice(0, 5).map((tx, idx) => {
            const txType = tx.transactionType || tx.type || '';
            const txDate = tx.transactionDate || tx.createdAt;
            const rawAmount = typeof tx.amount === 'string' ? parseFloat(tx.amount.replace(/[^\d.-]/g, '')) : (tx.amount || 0);
            const isDeduction = ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'WITHDRAWAL_FEE'].includes(txType) || rawAmount < 0;
            const absAmount = Math.abs(rawAmount);
            
            return (
              <div key={idx} className="p-4 px-6 flex items-center justify-between hover:bg-muted/20 transition-colors">
                <div>
                  <p className="font-semibold text-sm">{txType.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-muted-foreground">{new Date(txDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className={`font-mono text-sm font-bold ${isDeduction ? 'text-foreground' : 'text-green-400'}`}>
                    {isDeduction ? '-' : '+'}${absAmount.toFixed(2)}
                  </p>
                  <p className={`text-[10px] font-semibold tracking-wider uppercase mt-1 ${tx.status === 'APPROVED' ? 'text-green-500/80' : 'text-yellow-500/80'}`}>
                    {tx.status}
                  </p>
                </div>
              </div>
            );
          })}
          {transactions.length === 0 && (
             <div className="p-8 text-center text-muted-foreground text-sm">No transactions found.</div>
          )}
        </div>
      </motion.div>

      {/* Withdrawal Modal */}
      <WithdrawalModal
        isOpen={isWithdrawalModalOpen}
        onClose={() => setIsWithdrawalModalOpen(false)}
      />
    </div>
  );
}
