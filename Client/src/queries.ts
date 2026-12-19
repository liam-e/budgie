import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { apiRequest } from "./api";
import { banks } from "./banks";
import type {
  BudgetLimit,
  Category,
  IntegrationKey,
  Transaction,
} from "./types";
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
    const bank = banks.find((b) => b.id === user.integrationKeySource);
    if (!bank) throw new Error("Budgie can't connect to that bank any more.");
    const response = await apiRequest(`/IntegrationKeys?source=${bank.id}`);
    // Never stored on Budgie's server. The privacy page promises that.
    return bank.getTransactions(
      (await response.json()) as IntegrationKey,
      user.id,
    );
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
  useSuspenseQuery({
    queryKey: ["transactions"],
    queryFn: fetchTransactions,
    // Two years from a bank takes many requests, and banks only update a few times a day.
    staleTime: 10 * 60_000,
  }).data;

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
