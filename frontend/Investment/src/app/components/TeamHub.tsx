import { motion } from 'motion/react';
import { Users, Link2, TrendingUp, Award } from 'lucide-react';
import { useTradeX } from '../context/TradeXContext';
import { RankBadge, Rank } from './RankBadge';
import { translations } from '../utils/translations';

const rankThresholds = [
  { rank: 'bronze' as Rank, members: 5, volume: 500, daily: 2 },
  { rank: 'silver' as Rank, members: 10, volume: 1000, daily: 5 },
  { rank: 'gold' as Rank, members: 15, volume: 1500, daily: 10 },
  { rank: 'platinum' as Rank, members: 20, volume: 2000, daily: 15 },
  { rank: 'diamond' as Rank, members: 25, volume: 3500, daily: 20 }
];

export function TeamHub() {
  const { teamMembers, teamVolume, rank, referralLink, language } = useTradeX();
  const t = translations[language].team;

  const currentRankIndex = rankThresholds.findIndex(r => r.rank === rank);
  const nextRank = currentRankIndex !== -1 && currentRankIndex < rankThresholds.length - 1 ? rankThresholds[currentRankIndex + 1] : rankThresholds[0];
  const membersProgress = nextRank ? (teamMembers.length / nextRank.members) * 100 : 100;
  const volumeProgress = nextRank ? (teamVolume / nextRank.volume) * 100 : 100;
  const progress = Math.min(membersProgress, volumeProgress);

  return (
    <div className="min-h-screen p-4 space-y-4 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.growNetwork}</p>
      </div>

      {/* Current Rank & Progress */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.div
          className="glass-panel rounded-xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-accent" />
            <h2 className="text-lg font-semibold">{t.activeRank}</h2>
          </div>
          <div className="flex items-center justify-center py-2">
            <RankBadge rank={rank} size="lg" showLabel={true} />
          </div>
        </motion.div>

        <motion.div
          className="glass-panel rounded-xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="text-lg font-semibold">Team Size</h2>
          </div>
          <div className="text-2xl font-bold font-mono-tabular mb-2">
            {teamMembers.length} Members
          </div>
          {nextRank && (
            <>
              <div className="text-xs text-muted-foreground mb-2">
                Requires {nextRank.members} Active Directs & ${nextRank.volume} Team Volume for {nextRank.rank.charAt(0).toUpperCase() + nextRank.rank.slice(1)}
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 mb-1">
                <motion.div
                  className="h-1.5 bg-gradient-to-r from-primary to-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
              <div className="text-[10px] text-muted-foreground text-right">
                {progress.toFixed(1)}% to next rank
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Rank Progression Chart */}
      <motion.div
        className="glass-panel rounded-xl p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold mb-4">Rank Progression</h2>
        <div className="space-y-2">
          {rankThresholds.map((threshold, index) => {
            const isUnlocked = teamMembers.length >= threshold.members;
            const isCurrent = rank === threshold.rank;

            return (
              <div
                key={threshold.rank}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  isUnlocked ? 'bg-primary/10 border border-primary/30' : 'bg-muted/30'
                } ${isCurrent ? 'ring-1 ring-primary' : ''}`}
              >
                <RankBadge rank={threshold.rank} size="sm" showLabel={false} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold capitalize text-sm">{threshold.rank}</span>
                    {isCurrent && (
                      <span className="px-1.5 py-0.5 bg-primary text-primary-foreground text-[10px] rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {threshold.members} Directs • ${threshold.volume} Vol
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold font-mono-tabular">${threshold.daily}/day</div>
                  <div className="text-xs text-muted-foreground">Passive Income</div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Team Members List */}
      <motion.div
        className="glass-panel rounded-xl p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t.directReferrals}</h2>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{teamMembers.length} members</span>
          </div>
        </div>

        {teamMembers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No team members yet</p>
            <p className="text-sm text-muted-foreground mt-2">Share your referral link to start building your team</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div>
                  <div className="font-semibold text-sm">{member.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {t.joinedAt}: {member.joinedAt.toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold font-mono-tabular">
                    ${member.totalDeposits.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">{t.deposits}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
