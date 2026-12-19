import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { mapAkahuTransaction } from "@/banks/akahu";
import { findTransfers, type AccountMovement } from "@/banks/transfers";
import { mapUpTransaction } from "@/banks/up";
import type { Transaction } from "@/types";
import { sumByCategory, sumByPeriod, sumExpenses, sumIncome } from "./calc";
import { filterByDateRange, formatPeriod, getPeriod } from "./dates";
import {
  formatAmountInput,
  formatCurrency,
  formatDescription,
  parseAmount,
} from "./format";

const transaction = (
  date: string,
  amount: number,
  categoryId = "groceries",
): Transaction => ({
  id: 1,
  userId: 1,
  date,
  description: "Test",
  amount,
  currency: "AUD",
  categoryId,
});

describe("periods", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 1, 14)); // 14 February 2026
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    ["monthly", 0, "2026-02-01", "2026-02-28", "February 2026"],
    ["monthly", -2, "2025-12-01", "2025-12-31", "December 2025"],
    ["quarterly", 0, "2026-01-01", "2026-03-31", "Q1 2026"],
    ["quarterly", -1, "2025-10-01", "2025-12-31", "Q4 2025"],
    ["annual", -1, "2025-01-01", "2025-12-31", "2025"],
    ["weekly", 0, "2026-02-08", "2026-02-14", "Feb 8 – Feb 14, 2026"],
  ] as const)("%s, offset %i", (periodType, offset, start, end, name) => {
    const period = getPeriod(periodType, offset);
    expect(period.start.format("YYYY-MM-DD")).toBe(start);
    expect(period.end.format("YYYY-MM-DD")).toBe(end);
    expect(formatPeriod(period, periodType)).toBe(name);
  });

  test("include their first and last days", () => {
    const dates = ["2026-01-31", "2026-02-01", "2026-02-28", "2026-03-01"];
    const kept = filterByDateRange(
      dates.map((date) => transaction(date, 1)),
      getPeriod("monthly"),
    );
    expect(kept.map((t) => t.date)).toEqual(["2026-02-01", "2026-02-28"]);
  });
});

describe("sums", () => {
  const transactions = [
    transaction("2026-02-01", -20),
    transaction("2025-12-30", -5.5, "fuel"),
    transaction("2026-02-03", 100, "direct-credit"),
    transaction("2026-02-04", -10),
  ];

  test("income and expenses are both positive", () => {
    expect(sumIncome(transactions)).toBe(100);
    expect(sumExpenses(transactions)).toBe(35.5);
  });

  test("money moved between your own accounts isn't counted", () => {
    const moved = { ...transaction("2026-02-05", -500), isInternal: true };
    const all = [...transactions, moved, { ...moved, amount: 500 }];
    expect(sumIncome(all)).toBe(100);
    expect(sumExpenses(all)).toBe(35.5);
    expect(sumByCategory(all)).toEqual(sumByCategory(transactions));
    expect(sumByPeriod(all, "monthly")).toEqual(
      sumByPeriod(transactions, "monthly"),
    );
  });

  test("by category", () => {
    expect(sumByCategory(transactions).get("groceries")).toBe(-30);
  });

  test("by period, oldest first", () => {
    expect(sumByPeriod(transactions, "monthly")).toEqual([
      { name: "Dec 25", Income: 0, Expenses: 5.5 },
      { name: "Feb 26", Income: 100, Expenses: 30 },
    ]);
  });
});

test("formatting", () => {
  expect(formatCurrency(-1234.5)).toBe("-$1,234.50");
  expect(formatDescription("UBER *EATS ;")).toBe("UBER *EATS");
});

test("an amount survives being typed and read back", () => {
  expect(formatAmountInput("1234567.899")).toBe("1,234,567.89");
  expect(formatAmountInput("12.")).toBe("12.");
  expect(parseAmount("1,234,567.89")).toBe(1234567.89);
  expect(parseAmount("")).toBe(0);
});

test("a transaction from Up", () => {
  const mapped = mapUpTransaction(
    {
      id: "up_1",
      attributes: {
        createdAt: "2026-02-01T10:00:00+11:00",
        rawText: null,
        description: "Pub",
        transactionType: "Purchase",
        amount: { valueInBaseUnits: -1250, currencyCode: "AUD" },
      },
      relationships: { category: { data: { id: "pubs-and-bars" } } },
    },
    7,
    1,
  );
  expect(mapped).toMatchObject({
    id: 7,
    bankId: "up_1",
    description: "Pub",
    amount: -12.5,
    categoryId: "pubs-bars-and-alcohol",
  });
});

test.each([
  ["EFTPOS", -80, "Supermarkets and grocery stores", "Food", "groceries"],
  ["EFTPOS", -5, "Cafes and restaurants", "Lifestyle", "restaurants-and-cafes"],
  ["EFTPOS", -5, "Cinemas", "Lifestyle", "events-and-gigs"],
  ["EFTPOS", 80, "Supermarkets and grocery stores", "Food", "groceries"], // a refund
  ["DIRECT CREDIT", 3000, "Salary or wages", undefined, "direct-credit"],
  ["INTEREST", 2, "Interest", undefined, "investments"],
  ["TRANSFER", 50, undefined, undefined, "transfer"],
  ["DIRECT CREDIT", 50, undefined, undefined, "direct-credit"],
  ["DEBIT", -50, undefined, undefined, "none"],
])("Akahu: %s of %d for %s", (type, amount, name, group, categoryId) => {
  const mapped = mapAkahuTransaction(
    {
      _id: "trans_1",
      date: "2026-12-18T11:00:00.000Z",
      description: "Test",
      amount,
      type,
      category: name
        ? {
            name,
            groups: group ? { personal_finance: { name: group } } : undefined,
          }
        : undefined,
    },
    1,
    1,
  );
  expect(mapped).toMatchObject({ amount, currency: "NZD", categoryId });
});

describe("transfers between your own accounts", () => {
  const movement = (
    bankId: string,
    accountId: string,
    day: number,
    amount: number,
    canBeTransfer = true,
  ): AccountMovement => ({
    bankId,
    accountId,
    date: `2026-12-${String(day).padStart(2, "0")}T11:00:00.000Z`,
    amount,
    canBeTransfer,
  });

  test.each<[string, AccountMovement[], string[]]>([
    [
      "a pair, a day apart",
      [movement("a", "1", 1, -50.1), movement("b", "2", 2, 50.1)],
      ["a", "b"],
    ],
    [
      "not within one account",
      [movement("a", "1", 1, -50), movement("b", "1", 1, 50)],
      [],
    ],
    [
      "not too far apart",
      [movement("a", "1", 1, -50), movement("b", "2", 9, 50)],
      [],
    ],
    [
      "not a purchase",
      [movement("a", "1", 1, -50, false), movement("b", "2", 1, 50)],
      [],
    ],
    [
      "each only once, with the nearest",
      [
        movement("late", "2", 4, 50),
        movement("a", "1", 1, -50),
        movement("near", "2", 1, 50),
      ],
      ["a", "near"],
    ],
  ])("%s", (_, movements, expected) => {
    expect([...findTransfers(movements)].sort()).toEqual(expected);
  });
});
