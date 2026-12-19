import dayjs from "dayjs";
import type { IntegrationKey, Transaction } from "@/types";
import type { Bank } from ".";

const URL = "https://api.up.com.au/api/v1";

// The parts of Up's API that are used here: https://developer.up.com.au
interface UpAccount {
  id: string;
  attributes: {
    displayName: string;
    balance: { value: string; currencyCode: string };
  };
}

interface UpTransaction {
  id: string;
  attributes: {
    createdAt: string;
    rawText: string | null;
    description: string;
    transactionType: string | null;
    amount: { valueInBaseUnits: number; currencyCode: string };
  };
  relationships: {
    category: { data: { id: string } | null };
    /** The other account, if it's a transfer between the customer's own. */
    transferAccount?: { data: { id: string } | null };
  };
}

interface UpPage<T> {
  data: T[];
  links?: { next: string | null };
}

const mapUpCategory = (category: string | null) => {
  switch (category) {
    case "booze":
    case "pubs-and-bars":
      return "pubs-bars-and-alcohol";
    case "Transfer":
    case "Scheduled Transfer":
      return "transfer";
    case "Direct Credit":
    case "Payment":
      return "direct-credit";
    case "adult":
    case "Purchase":
    case null:
      return "none";
    default:
      return category;
  }
};

export const mapUpTransaction = (
  { id: bankId, attributes, relationships }: UpTransaction,
  id: number,
  userId: number,
): Transaction => ({
  id,
  userId,
  bankId,
  date: new Date(attributes.createdAt).toISOString(),
  description: attributes.rawText ?? attributes.description,
  amount: attributes.amount.valueInBaseUnits / 100,
  currency: attributes.amount.currencyCode,
  categoryId: mapUpCategory(
    relationships.category.data?.id ?? attributes.transactionType,
  ),
});

const getAccounts = async (key: string) => {
  const response = await fetch(`${URL}/accounts`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!response.ok) return null;
  const { data } = (await response.json()) as UpPage<UpAccount>;
  return data.map(({ id, attributes }) => ({
    id,
    name: attributes.displayName,
    balance: Number(attributes.balance.value),
  }));
};

/** Transactions since the start of the month two months ago. */
const getAccountTransactions = async (accountId: string, key: string) => {
  const params = new URLSearchParams({
    "page[size]": "100",
    "filter[since]": dayjs().subtract(2, "months").startOf("month").format(),
  });
  let url: string | null =
    `${URL}/accounts/${accountId}/transactions?${params}`;

  const transactions: UpTransaction[] = [];
  while (url) {
    const response: Response = await fetch(url, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!response.ok) {
      throw new Error(`Up refused the request (${response.status}).`);
    }
    const page = (await response.json()) as UpPage<UpTransaction>;
    transactions.push(...page.data);
    url = page.links?.next ?? null;
  }

  return transactions;
};

const getTransactions = async (
  { accountIds, key }: IntegrationKey,
  userId: number,
) => {
  const accounts = await Promise.all(
    accountIds.map((accountId) => getAccountTransactions(accountId, key)),
  );

  return accounts
    .flat()
    .sort(
      (a, b) =>
        Date.parse(b.attributes.createdAt) - Date.parse(a.attributes.createdAt),
    )
    .map((transaction, id) => {
      const mapped = mapUpTransaction(transaction, id, userId);
      const other = transaction.relationships.transferAccount?.data?.id;
      return other && accountIds.includes(other)
        ? { ...mapped, categoryId: "transfer", isInternal: true }
        : mapped;
    });
};

/** An Australian bank. The browser talks to it directly. */
export const up: Bank = {
  id: "Up",
  name: "Up (Australia)",
  tokens: ["Personal access token"],
  help: "Make the token in the Up app. It isn't your login, and you can cancel it there at any time.",
  getAccounts,
  getTransactions,
};
