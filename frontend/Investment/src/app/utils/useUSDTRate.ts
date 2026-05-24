import { useState, useEffect } from 'react';

export function useUSDTRate() {
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    let baseRate = 86.45;

    const fetchRate = async () => {
      try {
        // We use CryptoCompare public API for a realistic USDT/INR rate, or fallback
        const response = await fetch('https://min-api.cryptocompare.com/data/price?fsym=USDT&tsyms=INR');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        
        if (mounted && data && data.INR) {
          const parsed = parseFloat(data.INR);
          if (!isNaN(parsed)) {
            baseRate = parsed;
          }
        }
      } catch (err) {
        console.error('Failed to fetch USDT rate:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchRate();
    const apiInterval = setInterval(fetchRate, 5000); // 5 seconds interval for actual API sync

    // Micro-fluctuations every 800ms for that high-frequency real-time ticker feel
    const tickInterval = setInterval(() => {
      if (mounted) {
        const fluctuation = (Math.random() - 0.5) * 0.04; // +/- 0.02
        setRate(parseFloat((baseRate + fluctuation).toFixed(2)));
      }
    }, 800);

    return () => {
      mounted = false;
      clearInterval(apiInterval);
      clearInterval(tickInterval);
    };
  }, []);

  return { rate, loading };
}
