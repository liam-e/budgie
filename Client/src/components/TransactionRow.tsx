import type { ReactNode } from "react";
import type { Transaction } from "@/types";
import { formatCurrency, formatDate, formatDescription } from "@/utils/format";
import CategoryIcon from "./CategoryIcon";

interface TransactionRowProps {
  transaction: Transaction;
  children?: ReactNode;
}

const TransactionRow = ({ transaction, children }: TransactionRowProps) => {
  const { date, description, categoryId, amount } = transaction;

  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <span className="w-14 shrink-0 text-sm">{formatDate(date)}</span>
      <CategoryIcon id={categoryId} />
      <span className="min-w-0 grow truncate">
        {formatDescription(description)}
      </span>
      {children}
      <span
        className={`shrink-0 font-bold tabular-nums ${amount > 0 ? "text-gain" : ""}`}
      >
        {amount > 0 && "+"}
        {formatCurrency(amount)}
      </span>
    </div>
  );
};

export default TransactionRow;
