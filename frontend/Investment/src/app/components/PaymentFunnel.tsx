import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, QrCode, Upload, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface PaymentFunnelProps {
  amount: number;
  type: 'standard' | 'booster';
  onClose: () => void;
}

export function PaymentFunnel({ amount, type, onClose }: PaymentFunnelProps) {
  const [step, setStep] = useState<'loading' | 'payment' | 'verifying' | 'success'>('loading');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [walletAddress, setWalletAddress] = useState('');
  const [network, setNetwork] = useState('');
  const [error, setError] = useState('');

  // Fetch admin wallet address on mount
  useEffect(() => {
    const fetchAdminWallet = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/user/admin-wallet', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (response.ok && data.adminWalletAddress) {
          setWalletAddress(data.adminWalletAddress);
          setNetwork(data.network || 'TRC20');
          setStep('payment');
        } else {
          setError('Admin wallet not configured. Please contact support.');
          setStep('payment'); // Let them see the error state
        }
      } catch (err) {
        setError('Failed to fetch admin wallet.');
        setStep('payment');
      }
    };
    fetchAdminWallet();
  }, []);

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
    }
  };

  const handleSubmitPayment = async () => {
    if (!screenshot) return;
    
    setStep('verifying');
    setError('');

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('amount', amount.toString());
    formData.append('screenshot', screenshot);

    try {
      const response = await fetch('http://localhost:5000/api/investment/submit', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit payment';
        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch (e) {
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      setStep('success');
      
      // Close automatically after showing success
      setTimeout(() => {
        onClose();
      }, 2500);

    } catch (err: any) {
      setError(err.message);
      setStep('payment'); // Revert so they can try again
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          className="glass-panel rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold">
                {type === 'booster' ? 'Jackpot Booster' : 'Investment'} - ${amount}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Complete your deposit</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {step === 'loading' && (
              <div className="text-center py-12 flex flex-col items-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">Fetching secure wallet details...</p>
              </div>
            )}

            {step === 'payment' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {error ? (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive" />
                    <span className="text-sm text-destructive font-semibold">{error}</span>
                  </div>
                ) : (
                  <>
                    <div className="text-center">
                      <QrCode className="w-16 h-16 text-primary mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Send Payment</h3>
                      <p className="text-muted-foreground">
                        Send exactly <span className="font-bold text-primary">${amount}</span> to the wallet below
                      </p>
                    </div>

                    {/* Wallet Address */}
                    <div className="glass-panel rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs text-muted-foreground uppercase tracking-wider block">
                          Admin Wallet Address
                        </label>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-primary/20 text-primary uppercase">
                          {network}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-muted/50 px-3 py-2 rounded text-sm font-mono-tabular break-all">
                          {walletAddress}
                        </code>
                        <button
                          className="px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded text-sm font-semibold transition-colors shrink-0"
                          onClick={() => navigator.clipboard.writeText(walletAddress)}
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    {/* Screenshot Upload */}
                    <div className="glass-panel rounded-lg p-4">
                      <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-3">
                        Upload Payment Screenshot
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotUpload}
                          className="hidden"
                          id="screenshot-upload"
                        />
                        <label
                          htmlFor="screenshot-upload"
                          className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors"
                        >
                          <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">
                            {screenshot ? screenshot.name : 'Click to select screenshot file'}
                          </span>
                        </label>
                      </div>
                    </div>

                    <motion.button
                      className={`w-full px-6 py-4 rounded-lg font-bold transition-all ${
                        screenshot
                          ? 'bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/50'
                          : 'bg-muted text-muted-foreground cursor-not-allowed'
                      }`}
                      whileHover={screenshot ? { scale: 1.02 } : {}}
                      whileTap={screenshot ? { scale: 0.98 } : {}}
                      onClick={handleSubmitPayment}
                      disabled={!screenshot}
                    >
                      Submit Payment Proof
                    </motion.button>
                  </>
                )}
              </motion.div>
            )}

            {step === 'verifying' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
                <h3 className="text-xl font-semibold mb-2">Submitting Request</h3>
                <p className="text-muted-foreground mb-6">
                  Uploading your screenshot and verifying your deposit request...
                </p>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold mb-3">Deposit Submitted!</h3>
                <p className="text-muted-foreground">
                  Your payment proof has been sent to the admin. Your investment will be active once verified.
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
