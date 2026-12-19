import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { BudgetLimit, Category, Transaction } from "./types";
import { getIntegrationKey, getTransactionsFromFeed } from "./utils/feeds";
import { getUserData } from "./utils/userData";

// These only run in the browser: AuthGate renders nothing that uses them on the Next.js server.

const fetchCategories = async () => {
  const response = await apiRequest("/Transactions/Categories");
  const categories = (await response.json()) as Category[];
  return categories.sort((a, b) => a.name.localeCompare(b.name));
};

const fetchTransactions = async () => {
  const user = getUserData();
  if (user?.integrationKeySource) {
    const key = await getIntegrationKey(user.integrationKeySource);
    if (!key) throw new Error("The key to your bank is missing.");
    // Straight from the bank to this browser. The privacy page promises that.
    return getTransactionsFromFeed(key, user.id);
  }
  const response = await apiRequest("/Transactions");
  return ((await response.json()) as { transactions: Transaction[] })
    .transactions;
};

const fetchBudgetLimits = async () =>
  (await (await apiRequest("/BudgetLimits")).json()) as BudgetLimit[];

export const useCategories = () => {
  const { data: categories } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
  const getCategoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? id;
  return { categories, getCategoryName };
};

/** Newest first, from the connected bank if there is one. */
export const useTransactions = () =>
  useSuspenseQuery({ queryKey: ["transactions"], queryFn: fetchTransactions })
    .data;

/** Largest first. */
export const useBudgetLimits = () =>
  useSuspenseQuery({
    queryKey: ["budgetLimits"],
    queryFn: fetchBudgetLimits,
    select: (limits) =>
      limits.toSorted((a, b) => Math.abs(b.amount) - Math.abs(a.amount)),
  }).data;

/** Fetches transactions or limits again after a change. */
export const useRefetch = (key: "transactions" | "budgetLimits") => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [key] });
};
