import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTradeX } from '../context/TradeXContext';
import { translations } from '../utils/translations';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WithdrawalModal({ isOpen, onClose }: WithdrawalModalProps) {
  const { balance, language } = useTradeX();
  const t = translations[language].withdraw;
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [network, setNetwork] = useState('BEP-20');
  const [withdrawType, setWithdrawType] = useState('EARNINGS');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // API response data
  const [serverFee, setServerFee] = useState(0);
  const [serverNetPayout, setServerNetPayout] = useState(0);

  const totalBalance =
    balance.principal +
    balance.standardEarnings +
    balance.boosterPrincipal +
    balance.boosterEarnings +
    balance.referralEarnings +
    balance.rankEarnings;

  const minWithdrawal = (balance.principal + balance.boosterPrincipal) * 0.5;
  const withdrawalAmount = parseFloat(amount) || 0;
  const serviceFee = withdrawalAmount * 0.07;
  const netAmount = Math.max(0, withdrawalAmount - serviceFee);
  const remainingBoosterBalance = balance.boosterPrincipal + balance.boosterEarnings - withdrawalAmount;
  const willBreakBooster = balance.boosterPrincipal >= 350 && remainingBoosterBalance < 350;

  const handleWithdrawal = async () => {
    setIsProcessing(true);
    setErrorMsg('');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/withdrawal/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: withdrawalAmount,
          network,
          walletAddress,
          withdrawType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Withdrawal failed');
      }

      setServerFee(data.feeDeducted || serviceFee);
      setServerNetPayout(data.youGet || netAmount);
      setIsComplete(true);

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDone = () => {
    onClose();
    setTimeout(() => {
      setIsComplete(false);
      setAmount('');
      setWalletAddress('');
      setPlatform('BEP-20');
    }, 300); // Reset state after modal closes to prevent flicker
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 overflow-y-auto">
        <div className="min-h-full flex items-center justify-center p-4 py-8">
          <motion.div
            className="glass-panel rounded-2xl max-w-lg w-full relative"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
          >
            {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{t.title}</h2>
                <p className="text-sm text-muted-foreground">{t.destinationWallet}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {!isComplete ? (
              <>
                {/* Available Balance & Minimums */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass-panel rounded-lg p-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                      {t.available}
                    </p>
                    <p className="text-2xl lg:text-3xl font-bold font-mono-tabular text-primary">
                      ${totalBalance.toFixed(2)}
                    </p>
                  </div>
                  <div className="glass-panel rounded-lg p-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                      Min. Withdrawal
                    </p>
                    <p className="text-2xl lg:text-3xl font-bold font-mono-tabular text-accent">
                      ${minWithdrawal.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Amount Input */}
                <div>
                  <label className="text-sm font-semibold mb-2 block">{t.amountToWithdraw}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                      $
                    </span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-input border border-border rounded-lg pl-8 pr-4 py-3 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-primary"
                      step="0.01"
                      min="0"
                      max={totalBalance}
                    />
                  </div>
                  <button
                    className="text-xs text-primary hover:underline mt-2"
                    onClick={() => setAmount(totalBalance.toString())}
                  >
                    {t.available} All
                  </button>
                </div>

                {/* Withdraw Type */}
                <div>
                  <label className="text-sm font-semibold mb-2 block">Withdrawal Source</label>
                  <select
                    value={withdrawType}
                    onChange={(e) => setWithdrawType(e.target.value)}
                    className="w-full bg-input border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    <option value="EARNINGS">Standard Earnings</option>
                    <option value="PRINCIPAL">Standard Principal</option>
                    <option value="BOOSTER_EARNINGS">Booster Earnings</option>
                    <option value="BOOSTER_PRINCIPAL">Booster Principal</option>
                  </select>
                </div>

                {/* Network & Wallet */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className="text-sm font-semibold mb-2 block">Network</label>
                    <select
                      value={network}
                      onChange={(e) => setNetwork(e.target.value)}
                      className="w-full bg-input border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
                    >
                      <option value="BEP-20">BSC (BEP-20)</option>
                      <option value="TRC-20">Tron (TRC-20)</option>
                      <option value="ERC-20">Ethereum (ERC-20)</option>
                    </select>
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <label className="text-sm font-semibold mb-2 block">{t.walletAddress}</label>
                    <input
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="Enter corresponding address"
                      className="w-full bg-input border border-border rounded-lg px-4 py-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Booster Warning */}
                {willBreakBooster && (
                  <motion.div
                    className="p-4 rounded-lg bg-destructive/10 border border-destructive/30"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold text-destructive mb-1">{t.warningHighStakes}</p>
                        <p className="text-muted-foreground">
                          {t.warningBooster}
                        </p>
                        <p className="text-destructive font-semibold mt-2">
                          Remaining: ${remainingBoosterBalance.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
                {/* Error Message */}
                {errorMsg && (
                  <div className="p-3 rounded-lg bg-destructive/10 border border-destructive text-destructive text-sm font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" /> {errorMsg}
                  </div>
                )}
                
                {/* Summary & Rules */}
                <div className="flex flex-col gap-3 p-4 rounded-lg bg-muted/30 border border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Request Amount</span>
                    <span className="font-mono-tabular">${withdrawalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Fee (7%)</span>
                    <span className="font-mono-tabular text-destructive">-${serviceFee.toFixed(2)}</span>
                  </div>
                  <div className="h-px bg-border my-1" />
                  <div className="flex justify-between text-base font-semibold">
                    <span>You Get</span>
                    <span className="font-mono-tabular text-green-400">${netAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                   <p className="text-xs text-muted-foreground border-l-2 border-primary pl-2">
                     • Funds will be credited within <b>1 to 3 working days</b>.
                   </p>
                   <p className="text-xs text-muted-foreground border-l-2 border-primary pl-2">
                     • A second withdrawal can only be initiated when the first is fully completed.
                   </p>
                </div>

                {/* Submit Button */}
                <motion.button
                  className={`w-full px-6 py-4 rounded-lg font-semibold text-lg transition-all ${
                    amount && walletAddress && !isProcessing
                      ? 'bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/50'
                      : 'bg-muted/50 text-muted-foreground cursor-not-allowed'
                  }`}
                  whileHover={amount && walletAddress && !isProcessing ? { scale: 1.02 } : {}}
                  whileTap={amount && walletAddress && !isProcessing ? { scale: 0.98 } : {}}
                  onClick={handleWithdrawal}
                  disabled={!amount || !walletAddress || isProcessing}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.div
                        className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      {t.processing}
                    </span>
                  ) : (
                    `${t.withdrawFunds} $${withdrawalAmount.toFixed(2)}`
                  )}
                </motion.button>
              </>
            ) : (
              <motion.div
                className="text-center py-12 flex flex-col items-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Withdrawal Submitted!</h3>
                <p className="text-muted-foreground mb-8 max-w-[280px] mx-auto text-sm leading-relaxed">
                  Your request for <strong className="text-foreground">${withdrawalAmount.toFixed(2)}</strong> has been processed successfully. 
                  <br /><br />
                  <span className="text-green-400 font-semibold font-mono text-lg">You will receive: ${serverNetPayout.toFixed(2)}</span>
                  <br />
                  <span className="text-xs text-muted-foreground">(Fee deducted: ${serverFee.toFixed(2)})</span>
                </p>
                
                <div className="w-full space-y-3">
                  <button 
                    onClick={handleDone}
                    className="w-full py-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:shadow-lg transition-all"
                  >
                    Done
                  </button>
                  <button 
                    onClick={() => {
                        handleDone();
                        // Optional: Navigate to profile history here if we had a navigation context in modal
                    }}
                    className="w-full py-4 text-muted-foreground font-semibold rounded-lg hover:text-foreground transition-all"
                  >
                    View History
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
