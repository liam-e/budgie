import dayjs from "dayjs";
import { apiFetch } from "@/api";
import type { IntegrationKey, Transaction } from "@/types";

interface Source {
  id: string;
  name: string;
  url: string;
}

export const upBank: Source = {
  id: "Up",
  name: "Up",
  url: "https://api.up.com.au/api/v1",
};

const sources = [upBank];

// The parts of Up's API that are used here: https://developer.up.com.au
export interface UpAccount {
  id: string;
  attributes: {
    displayName: string;
    balance: { value: string; currencyCode: string };
  };
}

export interface UpTransaction {
  attributes: {
    createdAt: string;
    rawText: string | null;
    description: string;
    transactionType: string | null;
    amount: { valueInBaseUnits: number; currencyCode: string };
  };
  relationships: { category: { data: { id: string } | null } };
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
  { attributes, relationships }: UpTransaction,
  id: number,
  userId: number,
): Transaction => ({
  id,
  userId,
  date: new Date(attributes.createdAt).toISOString(),
  description: attributes.rawText ?? attributes.description,
  amount: attributes.amount.valueInBaseUnits / 100,
  currency: attributes.amount.currencyCode,
  categoryId: mapUpCategory(
    relationships.category.data?.id ?? attributes.transactionType,
  ),
});

/** The accounts that a key can read, or null if the source refuses the key. */
export const getAccounts = async (source: Source, key: string) => {
  const response = await fetch(`${source.url}/accounts`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!response.ok) return null;
  return ((await response.json()) as UpPage<UpAccount>).data;
};

/** Transactions from the bank itself, since the start of the month two months ago. */
export const getTransactionsFromFeed = async (
  { source: sourceId, accountId, key }: IntegrationKey,
  userId: number,
): Promise<Transaction[]> => {
  const source = sources.find((s) => s.id === sourceId);
  if (!source) throw new Error(`Unknown source: ${sourceId}`);

  const params = new URLSearchParams({
    "page[size]": "100",
    "filter[since]": dayjs().subtract(2, "months").startOf("month").format(),
  });
  let url: string | null =
    `${source.url}/accounts/${accountId}/transactions?${params}`;

  const transactions: UpTransaction[] = [];
  while (url) {
    const response: Response = await fetch(url, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!response.ok) {
      throw new Error(
        `Failed to fetch transactions from ${source.name}: ${response.status}`,
      );
    }
    const page = (await response.json()) as UpPage<UpTransaction>;
    transactions.push(...page.data);
    url = page.links?.next ?? null;
  }

  return transactions.map((t, id) => mapUpTransaction(t, id, userId));
};

/** The stored key for a source, or null if there is none. */
export const getIntegrationKey = async (
  sourceId: string,
): Promise<IntegrationKey | null> => {
  const response = await apiFetch(`/IntegrationKeys?source=${sourceId}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to fetch the integration key: ${response.status}`);
  }
  return (await response.json()) as IntegrationKey;
};
