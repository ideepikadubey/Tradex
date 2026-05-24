import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import { X, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useTradeX } from '../context/TradeXContext';
import { translations } from '../utils/translations';

interface AuthModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'login' | 'signup';
  onSuccess: (role: 'user' | 'admin') => void;
}

export function AuthModal({ isOpen, onOpenChange, defaultTab = 'login', onSuccess }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { language, setUserRole, fetchUserData } = useTradeX();
  const t = translations[language].auth;

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'verify' | 'forgot-password' | 'reset-password'>(defaultTab as 'login' | 'signup' | 'verify');
  const [resetOTP, setResetOTP] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent, type: 'login' | 'signup' | 'verify' | 'forgot-password' | 'reset-password') => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    let endpoint = '';
    let payload: any = {};

    if (type === 'login') {
      endpoint = 'http://localhost:5000/api/auth/login';
      payload = { email, password };
    } else if (type === 'signup') {
      endpoint = 'http://localhost:5000/api/auth/register';
      payload = { name, email, contactNumber, password, referredBy: referredBy || null };
    } else if (type === 'verify') {
      endpoint = 'http://localhost:5000/api/auth/verify-email';
      payload = { email, code: verificationCode };
    } else if (type === 'forgot-password') {
      endpoint = 'http://localhost:5000/api/auth/forgot-password';
      payload = { email };
    } else if (type === 'reset-password') {
      endpoint = 'http://localhost:5000/api/auth/reset-password';
      payload = { email, otp: resetOTP, newPassword };
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (type === 'signup') {
        setActiveTab('verify');
        setErrorMsg('Verification code sent to your email.');
      } else if (type === 'verify') {
        setActiveTab('login');
        setErrorMsg('Email verified successfully! Please log in.');
        setVerificationCode('');
        setPassword('');
      } else if (type === 'forgot-password') {
        setActiveTab('reset-password');
        setErrorMsg('OTP sent to your email. Please check your inbox.');
      } else if (type === 'reset-password') {
        setActiveTab('login');
        setErrorMsg('Password reset successfully! Please log in.');
        setResetOTP('');
        setNewPassword('');
        setPassword('');
      } else {
        const role = data.isAdmin ? 'admin' : 'user';
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        setUserRole(role);
        fetchUserData(); // Trigger context update!
        onSuccess(role);
        onOpenChange(false);
      }
    } catch (error: any) {
      if (error.message === 'Failed to fetch' || error.message.includes('fetch')) {
        // UI Mock mechanism: fallback directly when backend is not running
        if (type === 'signup') {
          setActiveTab('verify');
          setErrorMsg('Mock mode: Verification UI simulated. Enter any code.');
        } else if (type === 'verify') {
          setActiveTab('login');
          setErrorMsg('Mock mode: Email verified! Please log in.');
        } else {
          const role = (email.toLowerCase() === 'admin@tradex.com' || email.toLowerCase() === 'admin_test@tradex.com') ? 'admin' : 'user';
          setUserRole(role);
          onSuccess(role);
          onOpenChange(false);
        }
      } else {
        setErrorMsg(error.message || 'Network error handling request');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 animate-in fade-in flex items-center justify-center p-4">
          <Dialog.Content className="glass-panel w-full max-w-md rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-primary/20 p-6 relative animate-in zoom-in-95 duration-200">
            <Dialog.Close className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-5 h-5" />
            </Dialog.Close>

            <Dialog.Title className="text-2xl font-bold mb-6 text-center">
              {t.welcomeTo} Trade<span className="text-primary glow-cyan">X</span>
            </Dialog.Title>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive text-destructive text-sm text-center">
                {errorMsg}
              </div>
            )}

            <Tabs.Root value={activeTab} onValueChange={(val: any) => { setActiveTab(val); setErrorMsg(''); }} className="w-full">
              <Tabs.List className="flex border-b border-border/50 mb-6">
                <Tabs.Trigger
                  value="login"
                  className="flex-1 pb-3 text-sm font-semibold transition-colors border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary text-muted-foreground hover:text-foreground"
                >
                  {t.login}
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="signup"
                  className="flex-1 pb-3 text-sm font-semibold transition-colors border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary text-muted-foreground hover:text-foreground"
                >
                  {t.createAccount}
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content value="login">
                <form onSubmit={(e) => handleSubmit(e, 'login')} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.emailAddress}</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.password}</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="••••••••"
                    />
                    <div className="flex justify-end">
                      <button 
                        type="button" 
                        onClick={() => { setActiveTab('forgot-password'); setErrorMsg(''); }}
                        className="text-xs text-primary hover:underline font-medium"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  </div>
                  <button
                    disabled={isLoading}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.signIn}
                  </button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="forgot-password">
                <form onSubmit={(e) => handleSubmit(e, 'forgot-password')} className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold">Reset Password</h3>
                    <p className="text-sm text-muted-foreground mt-1">Enter your email to receive a reset code.</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.emailAddress}</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="name@example.com"
                    />
                  </div>
                  <button
                    disabled={isLoading}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Send Reset Code
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
                    className="w-full text-sm text-muted-foreground hover:text-foreground mt-4"
                  >
                    Back to Login
                  </button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="reset-password">
                <form onSubmit={(e) => handleSubmit(e, 'reset-password')} className="space-y-4">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold">Create New Password</h3>
                    <p className="text-sm text-muted-foreground mt-1">Enter the 6-digit code sent to your email.</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Reset Code (OTP)</label>
                    <input
                      type="text"
                      required
                      value={resetOTP}
                      onChange={(e) => setResetOTP(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground tracking-widest"
                      placeholder="123456"
                      maxLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                  <button
                    disabled={isLoading}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Reset Password
                  </button>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
                    className="w-full text-sm text-muted-foreground hover:text-foreground mt-4"
                  >
                    Back to Login
                  </button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="signup">
                <form onSubmit={(e) => handleSubmit(e, 'signup')} className="space-y-4 max-h-[60vh] overflow-y-auto p-1 custom-scrollbar">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.fullName}</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.emailAddress}</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.contactNumber}</label>
                    <input
                      type="tel"
                      required
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.password}</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="Create a strong password"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.referralOptional}</label>
                    <input
                      type="email"
                      value={referredBy}
                      onChange={(e) => setReferredBy(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground"
                      placeholder="referrer@example.com"
                    />
                  </div>
                  <button
                    disabled={isLoading}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.createAccount}
                  </button>
                  <p className="text-xs text-center mt-4 text-muted-foreground">
                    {t.termsAgreement}
                  </p>
                </form>
              </Tabs.Content>

              <Tabs.Content value="verify">
                <form onSubmit={(e) => handleSubmit(e, 'verify')} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.emailAddress}</label>
                    <input
                      type="email"
                      required
                      value={email}
                      disabled
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground opacity-50 cursor-not-allowed"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.verificationCode}</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full bg-input-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:border-primary transition-colors text-foreground font-mono tracking-[0.5em] text-center text-lg"
                      placeholder="••••••"
                    />
                  </div>
                  <button
                    disabled={isLoading || verificationCode.length < 6}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg mt-2 transition-all hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {t.verifyAccount}
                  </button>
                  <p className="text-xs text-center mt-4 text-muted-foreground">
                    {t.checkEmail}
                  </p>
                </form>
              </Tabs.Content>
            </Tabs.Root>

          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
