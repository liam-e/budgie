import type { IntegrationKey, Transaction } from "@/types";
import { akahu } from "./akahu";
import { up } from "./up";

export interface BankAccount {
  id: string;
  name: string;
  balance: number;
}

export interface Bank {
  /** Must be one of the sources that ValidSourceAttribute allows in the API. */
  id: string;
  name: string;
  /** What to ask for. The key that's stored is these tokens, with a space between them. */
  tokens: string[];
  help: string;
  /** The accounts that a key can read, or null if the key is refused. */
  getAccounts: (key: string) => Promise<BankAccount[] | null>;
  /** Newest first. */
  getTransactions: (
    key: IntegrationKey,
    userId: number,
  ) => Promise<Transaction[]>;
}

export const banks = [akahu, up];
