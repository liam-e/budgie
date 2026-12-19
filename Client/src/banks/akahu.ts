import { apiFetch, apiRequest } from "@/api";
import type { IntegrationKey, Transaction } from "@/types";
import type { Bank } from ".";
import { getAkahuCategory } from "./akahuCategories";
import { findTransfers } from "./transfers";

// The parts of Akahu's API that are used here: https://developers.akahu.nz
interface AkahuAccount {
  _id: string;
  name: string;
  connection: { name: string };
  balance?: { current: number };
  attributes: string[];
}

export interface AkahuTransaction {
  _id: string;
  date: string;
  description: string;
  amount: number;
  type: string;
  category?: {
    name: string;
    groups?: { personal_finance?: { name: string } };
  };
}

interface AkahuPage<T> {
  items: T[];
  cursor?: { next: string | null };
}

const getHeaders = (key: string) => {
  const [appToken = "", userToken = ""] = key.split(" ");
  return { Authorization: `Bearer ${userToken}`, "X-Akahu-Id": appToken };
};

export const mapAkahuTransaction = (
  transaction: AkahuTransaction,
  id: number,
  userId: number,
): Transaction => ({
  id,
  userId,
  bankId: transaction._id,
  date: transaction.date,
  description: transaction.description,
  amount: transaction.amount,
  currency: "NZD",
  categoryId: getAkahuCategory(transaction),
});

const getAccounts = async (key: string) => {
  const response = await apiFetch("/akahu/accounts", {
    headers: getHeaders(key),
  });
  if (response.status === 400) return null;
  if (!response.ok) throw new Error(`Status ${response.status}`);
  const { items } = (await response.json()) as AkahuPage<AkahuAccount>;
  return items
    .filter((account) => account.attributes.includes("TRANSACTIONS"))
    .map(({ _id, name, connection, balance }) => ({
      id: _id,
      name: `${connection.name} ${name}`,
      balance: balance?.current ?? 0,
    }));
};

/** Everything that Akahu allows: from two years before the personal app was made. */
const getAccountTransactions = async (accountId: string, key: string) => {
  const params = new URLSearchParams({ account: accountId });
  const transactions: AkahuTransaction[] = [];
  let cursor: string | null | undefined;
  do {
    if (cursor) params.set("cursor", cursor);
    const response = await apiRequest(`/akahu/transactions?${params}`, {
      headers: getHeaders(key),
    });
    const page = (await response.json()) as AkahuPage<AkahuTransaction>;
    transactions.push(...page.items);
    cursor = page.cursor?.next;
  } while (cursor);
  return transactions;
};

const getTransactions = async (
  { accountIds, key }: IntegrationKey,
  userId: number,
) => {
  const accounts = await Promise.all(
    accountIds.map(async (accountId) => ({
      accountId,
      transactions: await getAccountTransactions(accountId, key),
    })),
  );

  const transfers = findTransfers(
    accounts.flatMap(({ accountId, transactions }) =>
      transactions.map(({ _id, date, amount, type, category }) => ({
        bankId: _id,
        accountId,
        date,
        amount,
        // Akahu gives purchases and wages a category.
        canBeTransfer: type === "TRANSFER" || !category,
      })),
    ),
  );

  return accounts
    .flatMap(({ transactions }) => transactions)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((transaction, id) => {
      const mapped = mapAkahuTransaction(transaction, id, userId);
      return transfers.has(transaction._id)
        ? { ...mapped, categoryId: "transfer", isInternal: true }
        : mapped;
    });
};

/** New Zealand's banks. Akahu doesn't accept requests from browsers, so they go through src/akahuServer.ts. */
export const akahu: Bank = {
  id: "Akahu",
  name: "Kiwibank, ANZ, ASB, BNZ, Westpac and others (New Zealand)",
  tokens: ["App ID token", "User access token"],
  help: "On the Developers page at my.akahu.nz, make a personal app and add your bank, then copy both tokens. They can't make payments, and you can cancel them there at any time.",
  getAccounts,
  getTransactions,
};
