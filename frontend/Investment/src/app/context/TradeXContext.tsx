import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Rank } from '../components/RankBadge';

export interface Investment {
  id: string;
  amount: number;
  type: 'standard' | 'booster';
  dailyRate: number;
  status: 'pending' | 'awaiting-payment' | 'verifying' | 'active';
  createdAt: Date;
  walletAddress?: string;
  screenshot?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  totalDeposits: number;
  joinedAt: Date;
}

interface UserBalance {
  principal: number;
  standardEarnings: number;
  boosterPrincipal: number;
  boosterEarnings: number;
  referralEarnings: number;
  rankEarnings: number;
  claimableEarnings: number;
  points: number;
  pointStatus: {
    firstDeposit: boolean;
    twoReferrals: boolean;
    firstWithdrawal: boolean;
    bronzeRank: boolean;
  };
}

interface TradeXContextType {
  userRole: 'user' | 'admin';
  setUserRole: (role: 'user' | 'admin') => void;
  username: string;
  balance: UserBalance;
  updateBalance: (updates: Partial<UserBalance>) => void;
  investments: Investment[];
  addInvestment: (investment: Investment) => void;
  updateInvestment: (id: string, updates: Partial<Investment>) => void;
  teamMembers: TeamMember[];
  addTeamMember: (member: TeamMember) => void;
  teamVolume: number;
  rank: Rank;
  referralLink: string;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  fetchUserData: () => Promise<boolean>;
  investmentStartDate: Date | null;
}

const TradeXContext = createContext<TradeXContextType | undefined>(undefined);

export function TradeXProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [username, setUsername] = useState<string>('investor@tradex.com');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const [investmentStartDate, setInvestmentStartDate] = useState<Date | null>(null);
  const [rank, setRank] = useState<Rank>('none');
  const [balance, setBalance] = useState<UserBalance>({
    principal: 1500,
    standardEarnings: 45.87,
    boosterPrincipal: 350,
    boosterEarnings: 127.50,
    referralEarnings: 89.25,
    rankEarnings: 24.00,
    claimableEarnings: 14.50,
    points: 150,
    pointStatus: {
      firstDeposit: false,
      twoReferrals: false,
      firstWithdrawal: false,
      bronzeRank: false
    }
  });
  const [investments, setInvestments] = useState<Investment[]>([
    {
      id: '1',
      amount: 500,
      type: 'standard',
      dailyRate: 8,
      status: 'active',
      createdAt: new Date('2026-04-01')
    },
    {
      id: '2',
      amount: 1000,
      type: 'standard',
      dailyRate: 16,
      status: 'active',
      createdAt: new Date('2026-04-03')
    },
    {
      id: '3',
      amount: 350,
      type: 'booster',
      dailyRate: 10,
      status: 'active',
      createdAt: new Date('2026-04-05')
    }
  ]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      totalDeposits: 1200,
      joinedAt: new Date('2026-03-15')
    },
    {
      id: '2',
      name: 'Michael Chen',
      totalDeposits: 850,
      joinedAt: new Date('2026-03-22')
    },
    {
      id: '3',
      name: 'Emma Williams',
      totalDeposits: 500,
      joinedAt: new Date('2026-04-01')
    }
  ]);

  const teamVolume = teamMembers.reduce((sum, member) => sum + member.totalDeposits, 0);

  const updateBalance = (updates: Partial<UserBalance>) => {
    setBalance(prev => ({ ...prev, ...updates }));
  };

  const fetchUserData = async (): Promise<boolean> => {
    const token = localStorage.getItem('token');
    if (!token) return false;

    try {
      // Fetch Home Data
      const homeRes = await fetch('http://localhost:5000/api/user/home', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (homeRes.ok) {
        const homeData = await homeRes.json();
        setBalance({
          principal: homeData.lockedBalance,
          standardEarnings: homeData.totalStandardEarnings,
          boosterPrincipal: homeData.jackpotBoosterPerDay > 0 ? 350 : 0, // Approx
          boosterEarnings: homeData.totalJackpotBooster,
          referralEarnings: homeData.teamReferralTotal,
          rankEarnings: homeData.rankBonusTotal,
          claimableEarnings: homeData.claimableEarnings || 0,
          points: homeData.points || 0,
          pointStatus: homeData.pointStatus || {
            firstDeposit: false,
            twoReferrals: false,
            firstWithdrawal: false,
            bronzeRank: false
          }
        });
      }

      // Fetch Profile Details
      const profileRes = await fetch('http://localhost:5000/api/user/profile-details', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setUsername(profileData.email);
        setUserRole(profileData.isAdmin ? 'admin' : 'user');
        
        if (profileData.rank) {
          setRank(profileData.rank.toLowerCase() as Rank);
        }
        
        if (profileData.investmentStartDate) {
          setInvestmentStartDate(new Date(profileData.investmentStartDate));
        }

        // Map referrals to team members
        if (profileData.directReferrals) {
          const members = profileData.directReferrals.map((ref: any, idx: number) => ({
            id: idx.toString(),
            name: ref.email || ref.name, // Use masked email
            totalDeposits: ref.investmentAmount,
            joinedAt: new Date(ref.investmentStartDate || Date.now())
          }));
          setTeamMembers(members);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to fetch user data', err);
      return false;
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);


  const addInvestment = (investment: Investment) => {
    setInvestments(prev => [...prev, investment]);
  };

  const updateInvestment = (id: string, updates: Partial<Investment>) => {
    setInvestments(prev =>
      prev.map(inv => (inv.id === id ? { ...inv, ...updates } : inv))
    );
  };

  const addTeamMember = (member: TeamMember) => {
    setTeamMembers(prev => [...prev, member]);
  };

  const referralLink = `https://tradex.io/ref/${Math.random().toString(36).substr(2, 9)}`;

  return (
    <TradeXContext.Provider
      value={{
        userRole,
        setUserRole,
        username,
        balance,
        updateBalance,
        investments,
        addInvestment,
        updateInvestment,
        teamMembers,
        addTeamMember,
        teamVolume,
        rank,
        referralLink,
        language,
        setLanguage,
        theme,
        setTheme,
        fetchUserData,
        investmentStartDate
      }}
    >
      {children}
    </TradeXContext.Provider>
  );
}

export function useTradeX() {
  const context = useContext(TradeXContext);
  if (!context) {
    throw new Error('useTradeX must be used within TradeXProvider');
  }
  return context;
}
