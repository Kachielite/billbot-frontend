import { BalanceEntry } from '@/features/balances/balances.interface';
import { Settlement } from '@/features/settlements/settlements.interface';

/** What is left to pay on a debt after payments still waiting to be confirmed. Never negative. */
export const stillToPay = (entry: BalanceEntry, settlements: Settlement[]): number => {
  const waiting = settlements
    .filter(
      (s) =>
        s.status === 'pending_verification' &&
        s.fromUser === entry.from.id &&
        s.toUser === entry.to.id,
    )
    .reduce((total, s) => total + s.amount, 0);
  return Math.max(0, Math.round((entry.amount - waiting) * 100) / 100);
};
