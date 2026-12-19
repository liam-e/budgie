import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { apiRequest } from "./api";
import { useAuth } from "./auth";
import { banks } from "./banks";
import type {
  BudgetLimit,
  Category,
  IntegrationKey,
  Transaction,
} from "./types";
import { message } from "./utils/message";
import { getUserData } from "./utils/userData";

// These only run in the browser: AuthGate renders nothing that uses them on the Next.js server.

const fetchCategories = async () => {
  const response = await apiRequest("/Transactions/Categories");
  const categories = (await response.json()) as Category[];
  return categories.sort((a, b) => a.name.localeCompare(b.name));
};

export const fetchIntegrationKey = async (source: string) =>
  (await (
    await apiRequest(`/IntegrationKeys?source=${source}`)
  ).json()) as IntegrationKey;

const fetchTransactions = async () => {
  const user = getUserData();
  if (user?.integrationKeySource) {
    const bank = banks.find((b) => b.id === user.integrationKeySource);
    if (!bank) throw new Error("Budgie can't connect to that bank any more.");
    const [transactions, response] = await Promise.all([
      // Never stored on Budgie's server. The privacy page promises that.
      fetchIntegrationKey(bank.id).then((key) =>
        bank.getTransactions(key, user.id),
      ),
      apiRequest(`/BankCategories?source=${bank.id}`),
    ]);
    const choices = (await response.json()) as Record<string, string>;
    return transactions.map((t) => withChoice(t, choices[t.bankId ?? ""]));
  }
  const response = await apiRequest("/Transactions");
  return ((await response.json()) as { transactions: Transaction[] })
    .transactions;
};

/** What someone chose beats what the bank says, and what looks like a transfer. */
const withChoice = (transaction: Transaction, categoryId?: string) =>
  categoryId ? { ...transaction, categoryId, isInternal: false } : transaction;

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

/** Changes a transaction's category. For one from a connected bank, only the choice is stored. */
export const useSetCategory = (transaction: Transaction) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { bankId } = transaction;

  return useMutation({
    mutationFn: (category: Category) =>
      bankId
        ? apiRequest("/BankCategories", {
            method: "PUT",
            body: JSON.stringify({
              source: user?.integrationKeySource,
              transactionId: bankId,
              categoryId: category.id,
            }),
          })
        : apiRequest(`/Transactions/${transaction.id}`, {
            method: "PUT",
            body: JSON.stringify({ ...transaction, categoryId: category.id }),
          }),
    onSuccess: async (_, category) => {
      if (bankId) {
        // Fetching it all from the bank again would take many requests.
        queryClient.setQueryData<Transaction[]>(["transactions"], (all) =>
          all?.map((t) =>
            t.bankId === bankId ? withChoice(t, category.id) : t,
          ),
        );
      } else {
        await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      }
      message(`Category set to ${category.name}.`);
    },
  });
};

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
