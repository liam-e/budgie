// What the API sends and accepts. The C# side is in Budgie.API/Models.

export type PeriodType = "weekly" | "monthly" | "quarterly" | "annual";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string | null;
  integrationKeySource: string | null;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface NewUser extends Credentials {
  firstName: string;
  lastName?: string;
  confirmPassword: string;
}

export interface Category {
  id: string;
  parentId: string | null;
  name: string;
  transactionTypeId: "credit" | "expense" | "transfer" | "none";
  transactionTypeName: string;
}

export interface NewTransaction {
  date: string;
  description: string;
  amount: number;
  currency: string;
  categoryId: string;
}

export interface Transaction extends NewTransaction {
  id: number;
  userId: number;
  /** The bank's own id for it. Only if it comes from a connected bank. */
  bankId?: string;
  /** Between two of the connected accounts, so it's neither income nor spending. */
  isInternal?: boolean;
}

export interface NewBudgetLimit {
  categoryId: string;
  periodType: PeriodType;
  /** Negative for spending, positive for income. */
  amount: number;
}

export interface BudgetLimit extends NewBudgetLimit {
  id: number;
}

export interface IntegrationKey {
  source: string;
  key: string;
  accountIds: string[];
}
