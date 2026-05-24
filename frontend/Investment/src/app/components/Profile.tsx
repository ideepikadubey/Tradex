import { motion } from 'motion/react';
import { User, Mail, Wallet, Globe, Lock, Settings, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useTradeX } from '../context/TradeXContext';
import { useState, useEffect } from 'react';
import { RankBadge } from './RankBadge';

export function Profile() {
  const { username, balance, rank } = useTradeX();
  const [wallet, setWallet] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [showDetails, setShowDetails] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  
  // Forms
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Data
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const profileRes = await fetch('http://localhost:5000/api/user/profile-details', { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      
      if (profileRes.ok) {
        const pData = await profileRes.json();
        setProfileData(pData);
        setWallet(pData.defaultWalletAddress || '');
        setNetwork(pData.defaultWalletNetwork || 'TRC20');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateWallet = async () => {
    try {
      setMsg({ type: '', text: '' });
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ defaultWalletAddress: wallet, defaultWalletNetwork: network })
      });
      if (res.ok) setMsg({ type: 'success', text: 'Wallet updated successfully' });
      else setMsg({ type: 'error', text: 'Failed to update wallet' });
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (e) {
      setMsg({ type: 'error', text: 'Network error' });
    }
  };

  const handleChangePassword = async () => {
    try {
      setMsg({ type: '', text: '' });
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/user/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: oldPassword, newPassword: newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: 'Password updated successfully' });
        setIsChangingPassword(false);
        setOldPassword('');
        setNewPassword('');
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to update password' });
      }
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (e) {
      setMsg({ type: 'error', text: 'Network error' });
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">My Profile</h1>
      </div>

      {msg.text && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg font-semibold text-sm ${msg.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-destructive/20 text-destructive'}`}
        >
          {msg.text}
        </motion.div>
      )}

      {/* User Info Card */}
      <motion.div
        className="glass-panel rounded-2xl p-6 flex flex-col items-center text-center space-y-4"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} alt="avatar" className="w-full h-full object-cover" />
        </div>
        <div className="flex items-center gap-2 mb-2">
          <RankBadge rank={rank} size="lg" showLabel={true} />
        </div>
        <div className="relative group">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            {showDetails ? (profileData?.name || username?.split('@')[0] || 'User') : '******'}
            <button 
              onClick={() => setShowDetails(!showDetails)}
              className="text-muted-foreground hover:text-primary transition-colors focus:outline-none"
            >
              {showDetails ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </h2>
          <p className="text-muted-foreground flex items-center justify-center gap-2 mt-1">
            <Mail className="w-4 h-4" /> {showDetails ? username : '******@***.com'}
          </p>
        </div>
        <div className="flex gap-4 w-full mt-4">
          <div className="flex-1 bg-muted/50 rounded-xl p-4">
            <p className="text-xs text-muted-foreground mb-1">UID</p>
            <p className="font-mono font-semibold">{profileData?.uid || 'N/A'}</p>
          </div>
          <div className="flex-1 bg-muted/50 rounded-xl p-4">
            <p className="text-xs text-[var(--gold)] mb-1">Total Team</p>
            <p className="font-bold text-[var(--gold)]">{profileData?.totalMembers || 0}</p>
          </div>
        </div>
      </motion.div>

      {/* Settings Section */}
      <motion.div
        className="glass-panel rounded-2xl overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="px-6 py-4 border-b border-border/50 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Account Settings</h3>
        </div>
        <div className="divide-y divide-border/50">
          
          <div className="p-6">
            <label className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
              <Wallet className="w-4 h-4" /> Default Wallet Configuration
            </label>
            <div className="flex flex-col md:flex-row gap-3">
              <input 
                type="text" 
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                placeholder="Enter wallet address"
                className="flex-1 bg-input border border-border rounded-lg px-4 py-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select 
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="w-full md:w-32 bg-input border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="TRC20">TRC20</option>
                <option value="BEP20">BEP20</option>
                <option value="ERC20">ERC20</option>
              </select>
            </div>
            <button 
              onClick={handleUpdateWallet}
              className="mt-3 px-4 py-2 bg-muted hover:bg-primary hover:text-primary-foreground rounded-lg text-sm font-semibold transition-colors focus:outline-none"
            >
              Save Wallet Config
            </button>
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Change Password</p>
                  <p className="text-xs text-muted-foreground">Update your login credentials</p>
                </div>
              </div>
              <button 
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg text-sm font-semibold transition-colors focus:outline-none"
              >
                {isChangingPassword ? 'Cancel' : 'Update'}
              </button>
            </div>
            
            {isChangingPassword && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 mt-4"
              >
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Current Password</label>
                  <input 
                    type="password" 
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">New Password</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <button 
                  className="w-full py-2 bg-primary text-primary-foreground font-semibold rounded-lg text-sm transition-all hover:shadow-lg"
                  onClick={handleChangePassword}
                >
                  Save New Password
                </button>
              </motion.div>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
}
