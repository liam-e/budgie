import dayjs from "dayjs";
import type { PeriodType, Transaction } from "@/types";
import { formatPeriodShort, getPeriodContaining } from "./dates";

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

// Money moved between someone's own accounts is left out of all of these.
const getAmounts = (transactions: Transaction[]) =>
  transactions.filter((t) => !t.isInternal).map((t) => t.amount);

export const sumIncome = (transactions: Transaction[]) =>
  sum(getAmounts(transactions).filter((amount) => amount > 0));

/** Spending as a positive number. */
export const sumExpenses = (transactions: Transaction[]) =>
  Math.abs(sum(getAmounts(transactions).filter((amount) => amount < 0)));

export const sumByCategory = (transactions: Transaction[]) => {
  const sums = new Map<string, number>();
  for (const { categoryId, amount, isInternal } of transactions) {
    if (isInternal) continue;
    sums.set(categoryId, (sums.get(categoryId) ?? 0) + amount);
  }
  return sums;
};

export interface PeriodTotals {
  name: string;
  Income: number;
  Expenses: number;
}

/** Income and expenses for each period that has transactions, oldest first. */
export const sumByPeriod = (
  transactions: Transaction[],
  periodType: PeriodType,
): PeriodTotals[] => {
  const periods = new Map<number, PeriodTotals>();

  for (const { date, amount, isInternal } of transactions) {
    if (isInternal) continue;
    const { start } = getPeriodContaining(dayjs(date), periodType);
    const totals = periods.get(start.valueOf()) ?? {
      name: formatPeriodShort(start, periodType),
      Income: 0,
      Expenses: 0,
    };
    if (amount > 0) {
      totals.Income += amount;
    } else {
      totals.Expenses += Math.abs(amount);
    }
    periods.set(start.valueOf(), totals);
  }

  return [...periods].sort(([a], [b]) => a - b).map(([, totals]) => totals);
};
