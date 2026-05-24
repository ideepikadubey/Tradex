import { Crown, Award, Gem, Sparkles, Trophy } from 'lucide-react';
import { motion } from 'motion/react';

export type Rank = 'none' | 'bronze' | 'silver' | 'gold' | 'diamond' | 'platinum';

interface RankBadgeProps {
  rank: Rank;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const rankConfig = {
  none: {
    label: 'No Rank',
    icon: Sparkles,
    gradient: 'from-gray-600 to-gray-800',
    glow: 'rgba(156, 163, 175, 0.3)',
    daily: 0
  },
  bronze: {
    label: 'Bronze',
    icon: Award,
    gradient: 'from-orange-600 to-orange-900',
    glow: 'rgba(234, 88, 12, 0.5)',
    daily: 2
  },
  silver: {
    label: 'Silver',
    icon: Trophy,
    gradient: 'from-gray-300 to-gray-600',
    glow: 'rgba(209, 213, 219, 0.5)',
    daily: 5
  },
  gold: {
    label: 'Gold',
    icon: Crown,
    gradient: 'from-yellow-400 to-yellow-700',
    glow: 'rgba(255, 184, 0, 0.6)',
    daily: 10
  },
  diamond: {
    label: 'Diamond',
    icon: Gem,
    gradient: 'from-cyan-400 to-blue-600',
    glow: 'rgba(0, 240, 255, 0.6)',
    daily: 15
  },
  platinum: {
    label: 'Platinum',
    icon: Sparkles,
    gradient: 'from-purple-400 to-indigo-700',
    glow: 'rgba(139, 92, 246, 0.6)',
    daily: 20
  }
};

export function RankBadge({ rank, size = 'md', showLabel = true }: RankBadgeProps) {
  const config = rankConfig[rank];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20'
  };

  const iconSizes = {
    sm: 16,
    md: 24,
    lg: 40
  };

  return (
    <div className="flex items-center gap-3">
      <motion.div
        className={`${sizeClasses[size]} rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center relative`}
        style={{
          boxShadow: `0 0 30px ${config.glow}, inset 0 2px 10px rgba(255,255,255,0.2)`
        }}
        whileHover={{ scale: 1.1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      >
        <Icon size={iconSizes[size]} className="text-white drop-shadow-lg" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white opacity-20" />
      </motion.div>
      {showLabel && (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{config.label}</span>
          <span className="text-xs text-muted-foreground">${config.daily}/day</span>
        </div>
      )}
    </div>
  );
}
