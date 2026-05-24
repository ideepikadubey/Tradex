import { motion } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { Users, DollarSign, TrendingUp, Clock, CheckCircle2, AlertCircle, FileText, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { useTradeX } from '../context/TradeXContext';
import * as Tabs from '@radix-ui/react-tabs';

export function AdminDashboard() {
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [pendingDeposits, setPendingDeposits] = useState<any[]>([]);
  const [pendingWithdrawals, setPendingWithdrawals] = useState<any[]>([]);
  
  const [spinEnabled, setSpinEnabled] = useState(false);
  const [adminWalletInput, setAdminWalletInput] = useState('');
  const [adminNetworkInput, setAdminNetworkInput] = useState('TRC20');
  const [adminWalletMsg, setAdminWalletMsg] = useState('');

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [dashRes, usersRes, txRes, depRes, withRes, walletRes] = await Promise.all([
          fetch('http://localhost:5000/api/admin/dashboard', { headers }),
          fetch('http://localhost:5000/api/admin/users', { headers }),
          fetch('http://localhost:5000/api/admin/transactions', { headers }),
          fetch('http://localhost:5000/api/admin/deposits', { headers }),
          fetch('http://localhost:5000/api/admin/withdrawals', { headers }),
          fetch('http://localhost:5000/api/user/admin-wallet', { headers })
        ]);

        if (dashRes.ok) setDashboardStats(await dashRes.json());
        if (usersRes.ok) setUsers(await usersRes.json());
        if (txRes.ok) setTransactions(await txRes.json());
        if (depRes.ok) setPendingDeposits(await depRes.json());
        if (withRes.ok) setPendingWithdrawals(await withRes.json());
        
        if (walletRes.ok) {
          const walletData = await walletRes.json();
          if (walletData.adminWalletAddress) setAdminWalletInput(walletData.adminWalletAddress);
          if (walletData.network) setAdminNetworkInput(walletData.network);
        }

      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      }
    };
    fetchAllData();
  }, []);

  const totalUsers = dashboardStats ? dashboardStats.totalUsers : 0;
  const totalInvestments = dashboardStats ? dashboardStats.totalInvestments : 0;
  const totalWithdrawals = dashboardStats ? dashboardStats.totalWithdrawals : 0;
  const depositPendingCount = dashboardStats ? dashboardStats.depositPending : pendingDeposits.length;
  const withdrawalPendingCount = dashboardStats ? dashboardStats.withdrawalPending : pendingWithdrawals.length;

  const handleDepositAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/admin/deposits/${id}/${action}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setPendingDeposits(prev => prev.filter(d => d._id !== id));
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Action failed');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    }
  };

  const handleWithdrawalAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/admin/withdrawals/${id}/${action}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setPendingWithdrawals(prev => prev.filter(w => w._id !== id));
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Action failed');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Admin <span className="text-primary glow-cyan">Dashboard</span>
        </h1>
        <p className="text-muted-foreground">Platform overview and management</p>
      </div>

      <Tabs.Root defaultValue="overview" className="space-y-6">
        <Tabs.List className="flex gap-2 border-b border-border mb-6 overflow-x-auto custom-scrollbar pb-2">
          <Tabs.Trigger value="overview" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all data-[state=active]:bg-primary mt-1 data-[state=active]:text-primary-foreground text-muted-foreground hover:bg-muted whitespace-nowrap">
            <CheckCircle2 className="w-4 h-4" /> Overview
          </Tabs.Trigger>
          <Tabs.Trigger value="users" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all data-[state=active]:bg-primary mt-1 data-[state=active]:text-primary-foreground text-muted-foreground hover:bg-muted whitespace-nowrap">
            <Users className="w-4 h-4" /> Users Database
          </Tabs.Trigger>
          <Tabs.Trigger value="ledger" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all data-[state=active]:bg-primary mt-1 data-[state=active]:text-primary-foreground text-muted-foreground hover:bg-muted whitespace-nowrap">
            <FileText className="w-4 h-4" /> Global Ledger
          </Tabs.Trigger>
          <Tabs.Trigger value="controls" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all data-[state=active]:bg-primary mt-1 data-[state=active]:text-primary-foreground text-muted-foreground hover:bg-muted whitespace-nowrap">
            <Settings className="w-4 h-4" /> Platform Controls
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="overview" className="space-y-6">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          className="glass-panel rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-tabular">{totalUsers}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
          </div>
          <div className="text-xs text-green-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +12 this week
          </div>
        </motion.div>

        <motion.div
          className="glass-panel rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-accent" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-tabular">
                ${totalInvestments.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Total Investments</div>
            </div>
          </div>
          <div className="text-xs text-green-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Active positions monitored
          </div>
        </motion.div>

        <motion.div
          className="glass-panel rounded-xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-[var(--gold)]/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[var(--gold)]" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-tabular">
                ${totalWithdrawals.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Total Withdrawals</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">Network payouts</div>
        </motion.div>
      </div>

      {/* Pending Deposits - Screenshot Reviewer */}
      <motion.div
        className="glass-panel rounded-xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-accent" />
            <h2 className="text-xl font-semibold">Verifying Deposits</h2>
          </div>
          <div className="px-3 py-1 rounded-full bg-accent/20 text-accent text-sm font-semibold">
            {pendingDeposits.length} pending
          </div>
        </div>

        {pendingDeposits.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">All deposits verified</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingDeposits.map((deposit) => (
              <div
                key={deposit._id}
                className="p-4 rounded-lg bg-muted/30 border border-accent/20"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold font-mono-tabular">${deposit.amount}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        deposit.type === 'BOOSTER_DEPOSIT'
                          ? 'bg-[var(--gold)]/20 text-[var(--gold)]'
                          : 'bg-primary/20 text-primary'
                      }`}>
                        {deposit.type === 'BOOSTER_DEPOSIT' ? 'Jackpot Booster' : 'Standard'}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground mb-2">
                      Submitted by {deposit.user?.email || 'Unknown User'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Requested {new Date(deposit.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {deposit.metadata && deposit.metadata.screenshotUrl && (
                  <div className="mb-4 p-2 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-2">Payment Screenshot:</p>
                    <a href={`http://localhost:5000${deposit.metadata.screenshotUrl}`} target="_blank" rel="noreferrer" className="block w-full h-32 bg-muted/80 rounded flex items-center justify-center overflow-hidden hover:opacity-90 transition-opacity">
                      <img src={`http://localhost:5000${deposit.metadata.screenshotUrl}`} alt="Screenshot" className="object-cover w-full h-full" />
                    </a>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <motion.button
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDepositAction(deposit._id, 'approve')}
                  >
                    Approve
                  </motion.button>
                  <motion.button
                    className="flex-1 px-4 py-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-lg font-semibold transition-colors flex items-center justify-center"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDepositAction(deposit._id, 'reject')}
                  >
                    Reject
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Pending Withdrawals - 50% Logic Checking */}
      <motion.div
        className="glass-panel rounded-xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-[var(--gold)]" />
            <h2 className="text-xl font-semibold">Pending Withdrawals</h2>
          </div>
          <div className="px-3 py-1 rounded-full bg-[var(--gold)]/20 text-[var(--gold)] text-sm font-semibold">
            {withdrawalPendingCount} pending
          </div>
        </div>

        <div className="space-y-4">
          {pendingWithdrawals.map((withdrawal) => {
            const capital = withdrawal.metadata?.capitalSnapshot || 0;
            const ruleSatisfied = capital > 0 ? withdrawal.amount >= capital * 0.5 : true; // Just a mock UI rule for now if capital isn't stored
            return (
              <div key={withdrawal._id} className="p-4 rounded-lg bg-muted/30 border border-[var(--gold)]/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold font-mono-tabular">${withdrawal.amount}</span>
                    <span className="text-xs text-muted-foreground ml-2">Requested by {withdrawal.user?.email}</span>
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Type: {withdrawal.type.replace('_', ' ')}
                  </div>
                  <div className="text-xs flex items-center gap-2">
                    <span className="text-muted-foreground">Date: {new Date(withdrawal.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                  <button 
                    onClick={() => handleWithdrawalAction(withdrawal._id, 'approve')}
                    className="flex-1 md:flex-none px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    Process
                  </button>
                  <button 
                    onClick={() => handleWithdrawalAction(withdrawal._id, 'reject')}
                    className="flex-1 md:flex-none px-6 py-2 bg-destructive hover:bg-destructive/90 text-white rounded-lg font-semibold transition-colors"
                  >
                    Deny
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
      </Tabs.Content>

      {/* Users Database Tab */}
      <Tabs.Content value="users">
        <motion.div 
          className="glass-panel rounded-xl p-6 overflow-x-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Registered Users</h2>
            <div className="px-3 py-1 bg-muted rounded-full text-xs font-semibold">{users.length} Users</div>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Investment ($)</th>
                <th className="px-4 py-3">Total Referrals</th>
                <th className="px-4 py-3 rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <React.Fragment key={user._id || user.id}>
                  <tr className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                    <td className="px-4 py-4 font-semibold">{user.name}</td>
                    <td className="px-4 py-4">{user.email}</td>
                    <td className="px-4 py-4 font-mono text-green-400 font-semibold">${(user.investmentAmount || user.totalInvestment || 0).toLocaleString()}</td>
                    <td className="px-4 py-4 font-semibold text-primary">
                      {user.referrals?.length ? `${user.referrals.length} Team Members` : '0'}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {user.referrals && user.referrals.length > 0 && (
                        <button
                          onClick={() => setExpandedUserId(expandedUserId === user._id ? null : user._id)}
                          className="flex items-center gap-1 text-xs hover:text-primary transition-colors bg-muted/50 px-2 py-1 rounded"
                        >
                          {expandedUserId === user._id ? (
                            <><ChevronUp className="w-4 h-4" /> Hide Team</>
                          ) : (
                            <><ChevronDown className="w-4 h-4" /> View Team</>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expandedUserId === user._id && user.referrals && user.referrals.length > 0 && (
                    <tr className="bg-muted/5">
                      <td colSpan={5} className="p-4 border-b border-border/50">
                        <div className="pl-6 border-l-2 border-primary/50">
                          <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Referred Team Profile</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {user.referrals.map((referral: any, idx: number) => (
                              <div key={idx} className="bg-muted/30 p-3 rounded-lg border border-border/50 flex flex-col gap-1">
                                <div className="font-semibold text-sm">{referral.name}</div>
                                <div className="text-xs text-muted-foreground">{referral.email}</div>
                                <div className="text-xs mt-1">
                                  <span className="text-muted-foreground">Inv Vol:</span>{' '}
                                  <span className="text-green-400 font-mono font-semibold">${referral.investmentAmount.toLocaleString()}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </motion.div>
      </Tabs.Content>

      {/* Global Ledger Tab */}
      <Tabs.Content value="ledger">
        <motion.div 
          className="glass-panel rounded-xl p-6 overflow-x-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Global Transaction Ledger</h2>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-muted rounded-full text-xs font-semibold">{transactions.length} Txs</span>
            </div>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">TXID</th>
                <th className="px-4 py-3">User/Source</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount ($)</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                  <td className="px-4 py-4 font-mono text-muted-foreground">{tx._id.substring(0, 8).toUpperCase()}</td>
                  <td className="px-4 py-4 font-semibold">{tx.user?.email || 'SYSTEM'}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded border text-xs font-semibold ${
                      tx.type.includes('DEPOSIT') ? 'border-primary/50 text-primary' :
                      tx.type.includes('WITHDRAWAL') ? 'border-[var(--gold)]/50 text-[var(--gold)]' :
                      'border-green-500/50 text-green-400'
                    }`}>
                      {tx.type.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-mono font-semibold">
                    {tx.type.includes('WITHDRAWAL') ? '-' : '+'}${tx.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      tx.status === 'APPROVED' ? 'text-green-400' :
                      tx.status === 'REJECTED' ? 'text-destructive' : 'text-accent'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </Tabs.Content>

      {/* Platform Controls Tab */}
      <Tabs.Content value="controls">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {/* Admin Wallet Configuration */}
          <div className="glass-panel rounded-xl p-6 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Global Deposit Wallet</h3>
                <p className="text-sm text-muted-foreground">Set the active wallet address for all new user investments</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="text-xs text-muted-foreground font-semibold uppercase block mb-1">Wallet Address</label>
                <input 
                  type="text"
                  value={adminWalletInput}
                  onChange={(e) => setAdminWalletInput(e.target.value)}
                  placeholder="Enter wallet address..."
                  className="w-full bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-semibold uppercase block mb-1">Network</label>
                <select 
                  value={adminNetworkInput}
                  onChange={(e) => setAdminNetworkInput(e.target.value)}
                  className="w-full bg-input border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="TRC20">TRC20</option>
                  <option value="BEP20">BEP20</option>
                  <option value="ERC20">ERC20</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-green-400 font-semibold">{adminWalletMsg}</span>
              <button 
                onClick={async () => {
                  try {
                    const token = localStorage.getItem('token');
                    const res = await fetch('http://localhost:5000/api/admin/settings/wallet', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                      body: JSON.stringify({ walletAddress: adminWalletInput, network: adminNetworkInput })
                    });
                    if (res.ok) setAdminWalletMsg('Admin wallet updated successfully!');
                    else setAdminWalletMsg('Failed to update wallet.');
                    setTimeout(() => setAdminWalletMsg(''), 3000);
                  } catch (e) {
                    setAdminWalletMsg('Error connecting to server.');
                  }
                }}
                className="px-6 py-2 bg-accent text-accent-foreground rounded-lg font-bold hover:bg-accent/90 transition-colors"
              >
                Update Deposit Wallet
              </button>
            </div>
          </div>

          {/* Spin Wheel Management */}
          <div className="glass-panel rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Weekly Lucky Spin</h3>
                <p className="text-sm text-muted-foreground">Manage the 100 Pt spin wheel</p>
              </div>
            </div>
            <div className="p-4 bg-muted/20 border border-border/50 rounded-lg mb-6">
              <p className="text-sm mb-2">Controls global access to the Play Wheel. When enabled, users with at least 100 points can play once.</p>
              <div className="flex items-center justify-between mt-4">
                <span className="font-semibold">Status:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${spinEnabled ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                  {spinEnabled ? 'ACTIVE GLOBALLY' : 'DISABLED'}
                </span>
              </div>
            </div>
            <button 
              onClick={() => setSpinEnabled(!spinEnabled)}
              className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg ${
                !spinEnabled 
                ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                : 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
              }`}
            >
              {spinEnabled ? 'Disable Lucky Spin Event' : 'Trigger Weekly Lucky Spin Event'}
            </button>
          </div>

          {/* Core Rules System Config */}
          <div className="glass-panel rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[var(--gold)]/20 flex items-center justify-center">
                <Settings className="w-5 h-5 text-[var(--gold)]" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Core Security Mechanics</h3>
                <p className="text-sm text-muted-foreground">Hard-coded platform boundaries</p>
              </div>
            </div>
            
            <div className="space-y-4 text-sm mt-4">
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border/30">
                <span className="font-semibold">Rank Achievement Logic</span>
                <span className="text-xs text-primary font-mono bg-primary/10 px-2 py-1 rounded">By Team Size (Min 2)</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border/30">
                <span className="font-semibold">Withdrawal Constraint</span>
                <span className="text-xs text-[var(--gold)] font-mono bg-[var(--gold)]/10 px-2 py-1 rounded">≥ 50% Capital</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border/30">
                <span className="font-semibold">Play Wheel Cost</span>
                <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">100 Points</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-6 text-center">These values are configured statically per current business requirements.</p>
          </div>
        </motion.div>
      </Tabs.Content>
      
      </Tabs.Root>
    </div>
  );
}
