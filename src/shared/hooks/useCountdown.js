import { useEffect, useState } from 'react';
import { formatCountdown } from '@/shared/utils/format.js';

export function useCountdown(untilIso) {
  const [countdown, setCountdown] = useState(() => formatCountdown(untilIso));

  useEffect(() => {
    setCountdown(formatCountdown(untilIso));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(untilIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [untilIso]);

  return countdown;
}
