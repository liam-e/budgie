const MAX_DAYS = 3;

export interface AccountMovement {
  bankId: string;
  accountId: string;
  date: string;
  amount: number;
  /** False if it's known to be something else, such as a purchase. */
  canBeTransfer: boolean;
}

const toCents = (amount: number) => Math.round(amount * 100);

/**
 * The bank's ids for transfers between someone's own accounts. Akahu doesn't say where money went, so this pairs
 * money out of one account with the same amount into another within a few days.
 */
export const findTransfers = (movements: AccountMovement[]) => {
  const possible = movements.filter((m) => m.canBeTransfer);

  const incoming = new Map<number, AccountMovement[]>();
  for (const movement of possible) {
    if (movement.amount <= 0) continue;
    const cents = toCents(movement.amount);
    incoming.set(cents, [...(incoming.get(cents) ?? []), movement]);
  }

  const found = new Set<string>();
  for (const out of possible) {
    if (out.amount >= 0) continue;
    const daysApart = (other: AccountMovement) =>
      Math.abs(Date.parse(other.date) - Date.parse(out.date)) / 86_400_000;

    const [match] = (incoming.get(toCents(-out.amount)) ?? [])
      .filter(
        (other) =>
          other.accountId !== out.accountId &&
          !found.has(other.bankId) &&
          daysApart(other) <= MAX_DAYS,
      )
      .sort((a, b) => daysApart(a) - daysApart(b));

    if (match) found.add(out.bankId).add(match.bankId);
  }
  return found;
};
