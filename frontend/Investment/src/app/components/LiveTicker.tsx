import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface LiveTickerProps {
  value: number;
  rate?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  glowColor?: 'cyan' | 'indigo' | 'gold';
}

export function LiveTicker({
  value,
  rate = 0,
  prefix = '$',
  suffix = '',
  decimals = 2,
  className = '',
  glowColor = 'cyan'
}: LiveTickerProps) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (rate === 0) {
      setDisplayValue(value);
      return;
    }

    const increment = rate / (24 * 60 * 60 * 10); // Per 100ms
    const interval = setInterval(() => {
      setDisplayValue(prev => prev + increment);
    }, 100);

    return () => clearInterval(interval);
  }, [value, rate]);

  const glowClass = glowColor === 'cyan' ? 'glow-cyan' : glowColor === 'indigo' ? 'glow-indigo' : 'glow-gold';

  return (
    <motion.span
      className={`font-mono-tabular ${glowClass} ${className}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </motion.span>
  );
}
